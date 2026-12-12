"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import {
    ChevronLeft,
    ChevronRight,
    Crown,
    Heart,
    Loader2,
    MapPin,
    Search,
    ShoppingBag,
    ShoppingCart,
    SlidersHorizontal,
    Star,
    Store,
    X,
} from "lucide-react";
import { toast } from "react-toastify";

import { addToCart, getCart } from "@/lib/cart";
import type { CartItem } from "@/lib/types";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";
import { useSession } from "@/lib/auth-client";

interface PublicMenuItem {
    _id: string;
    vendorId: string;
    itemName: string;
    description: string;
    category: string;
    price: number;
    location: string;
    images: string[];
    vendor: {
        name: string;
        businessName: string;
        image: string;
        isPremium: boolean;
    };
    rating: {
        average: number;
        count: number;
    };
}

interface MenuResponse {
    data: PublicMenuItem[];
    pagination: {
        totalItems: number;
        currentPage: number;
        totalPages: number;
        pageSize: number;
    };
}

interface FavoriteItem {
    _id: string;
    menuItemId: string;
}

interface FavoritesResponse {
    data: FavoriteItem[];
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const PAGE_SIZE = 12;

const SORT_OPTIONS = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "price_asc", label: "Price: Low to High" },
    { value: "price_desc", label: "Price: High to Low" },
];

// Builds a compact page list like: 1 ... 4 5 6 ... 12
function getPageNumbers(current: number, total: number): (number | "...")[] {
    if (total <= 5) {
        return Array.from({ length: total }, (_, i) => i + 1);
    }

    const pages: (number | "...")[] = [1];
    const start = Math.max(2, current - 1);
    const end = Math.min(total - 1, current + 1);

    if (start > 2) pages.push("...");
    for (let i = start; i <= end; i++) pages.push(i);
    if (end < total - 1) pages.push("...");

    pages.push(total);
    return pages;
}

const inputBase =
    "w-full rounded-2xl border border-orange-100 bg-white text-sm font-medium text-stone-800 outline-none transition-all duration-200 placeholder:text-stone-400 hover:border-orange-200 focus:border-orange-400 focus:ring-4 focus:ring-orange-500/10";

// useSearchParams needs a Suspense boundary
export default function PublicMenuPage() {
    return (
        <Suspense
            fallback={
                <div className="flex min-h-screen items-center justify-center bg-[#FFF8EE]">
                    <Loader2 className="h-9 w-9 animate-spin text-orange-500" />
                </div>
            }
        >
            <PublicMenuContent />
        </Suspense>
    );
}

function PublicMenuContent() {
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const reduce = useReducedMotion();

    const { data: session, isPending: sessionPending } = useSession();
    const user = session?.user as { role?: string } | undefined;
    const isLoggedIn = Boolean(user);
    const role = user?.role;

    // URL is the single source of truth for the category filter
    const category = searchParams.get("category") || "All";

    const [menuItems, setMenuItems] = useState<PublicMenuItem[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

    // Raw input values (updated on every keystroke)
    const [searchInput, setSearchInput] = useState("");
    const [locationInput, setLocationInput] = useState("");

    // Debounced values (used for the API request)
    const [search, setSearch] = useState("");
    const [location, setLocation] = useState("");
    const [sort, setSort] = useState("newest");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [loading, setLoading] = useState(true);
    const [favoriteLoadingId, setFavoriteLoadingId] = useState<string | null>(null);
    const [filtersOpen, setFiltersOpen] = useState(false);

    // Used to ignore responses from outdated requests
    const requestId = useRef(0);
    const resultsRef = useRef<HTMLElement>(null);

    const advancedFilterCount = (location ? 1 : 0) + (sort !== "newest" ? 1 : 0);
    const hasFilters =
        category !== "All" || Boolean(search) || Boolean(location) || sort !== "newest";

    // Change the category by updating the URL
    const changeCategory = (value: string) => {
        router.replace(
            value === "All"
                ? pathname
                : `${pathname}?category=${encodeURIComponent(value)}`,
            { scroll: false }
        );
    };

    // Debounce search and location (300ms) and go back to page 1
    useEffect(() => {
        const timer = setTimeout(() => {
            setSearch(searchInput.trim());
            setLocation(locationInput.trim());
            setPage(1);
        }, 300);

        return () => clearTimeout(timer);
    }, [searchInput, locationInput]);

    // Go back to page 1 whenever the category changes
    useEffect(() => {
        setPage(1);
    }, [category]);

    // Lock page scroll and support Escape while the mobile filter sheet is open
    useEffect(() => {
        if (!filtersOpen) return;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";

        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key === "Escape") setFiltersOpen(false);
        };

        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [filtersOpen]);

    // Fetch public menu items
    const fetchMenuItems = useCallback(async () => {
        const current = ++requestId.current;

        try {
            setLoading(true);

            const params = new URLSearchParams({
                page: String(page),
                limit: String(PAGE_SIZE),
                search,
                category,
                location,
                sort,
            });

            const response = await fetch(
                `${API_URL}/api/public/menu?${params.toString()}`
            );

            const result = await response.json();

            // Ignore responses from outdated requests
            if (current !== requestId.current) return;

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to load menu items.");
            }

            const data = result as MenuResponse;

            setMenuItems(data.data || []);
            setTotalItems(data.pagination?.totalItems || 0);
            setTotalPages(Math.max(1, data.pagination?.totalPages || 1));
        } catch (error) {
            if (current !== requestId.current) return;
            toast.error(getErrorMessage(error, "Failed to load menu items."));
        } finally {
            if (current === requestId.current) setLoading(false);
        }
    }, [page, search, category, location, sort]);

    // Fetch categories
    const fetchCategories = useCallback(async () => {
        try {
            const response = await fetch(`${API_URL}/api/public/menu/categories`);
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to load categories.");
            }

            setCategories(result.data || []);
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to load categories."));
        }
    }, []);

    // Fetch the customer's favorites (only for logged-in customers)
    const fetchMyFavorites = useCallback(async () => {
        try {
            const response = await apiFetch<FavoritesResponse>("/api/favorites/my");

            setFavoriteIds(
                (response.data || []).map((favorite) => String(favorite.menuItemId))
            );
        } catch {
            // Favorites are optional for browsing the public menu
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    useEffect(() => {
        if (!sessionPending && role === "customer") {
            fetchMyFavorites();
        } else if (!sessionPending) {
            setFavoriteIds([]);
        }
    }, [sessionPending, role, fetchMyFavorites]);

    useEffect(() => {
        fetchMenuItems();
    }, [fetchMenuItems]);

    // Search form submit (applies the search immediately)
    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setSearch(searchInput.trim());
        setLocation(locationInput.trim());
        setPage(1);
    };

    // Clear all filters
    const clearFilters = () => {
        setSearchInput("");
        setSearch("");
        setLocationInput("");
        setLocation("");
        setSort("newest");
        setPage(1);
        changeCategory("All");
    };

    // Change page and scroll back to the top of the results
    const goToPage = (next: number) => {
        setPage(next);
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    // Guard for actions that only logged-in customers can do
    const requireCustomer = (): boolean => {
        if (!isLoggedIn) {
            toast.info("Please sign in to continue.");
            router.push("/sign-in");
            return false;
        }

        if (role !== "customer") {
            toast.error("Only customer accounts can use this feature.");
            return false;
        }

        return true;
    };

    // Add or remove favorite
    const handleFavorite = async (menuItemId: string) => {
        if (!requireCustomer()) return;

        try {
            setFavoriteLoadingId(menuItemId);

            const isFavorite = favoriteIds.includes(menuItemId);

            if (isFavorite) {
                await apiFetch(`/api/favorites/${menuItemId}`, { method: "DELETE" });

                setFavoriteIds((previous) =>
                    previous.filter((id) => id !== menuItemId)
                );

                toast.success("Removed from favorites.");
            } else {
                await apiFetch(`/api/favorites/${menuItemId}`, { method: "POST" });

                setFavoriteIds((previous) => [...previous, menuItemId]);

                toast.success("Added to favorites.");
            }
        } catch (error) {
            toast.error(getErrorMessage(error, "Unable to update favorites."));
        } finally {
            setFavoriteLoadingId(null);
        }
    };

    // Add an item to the cart
    const handleAddToCart = (item: PublicMenuItem) => {
        if (!requireCustomer()) return;

        const currentCart = getCart();

        // Prevent adding items from different vendors
        if (
            currentCart.length > 0 &&
            currentCart[0].vendorId !== item.vendorId
        ) {
            toast.error("Please order from one vendor at a time.");
            return;
        }

        const cartItem: CartItem = {
            menuItemId: item._id,
            itemName: item.itemName,
            price: item.price,
            quantity: 1,
            image: item.images?.[0] || "",
            vendorId: item.vendorId,
            vendorName: item.vendor?.businessName || item.vendor?.name || "",
        };

        addToCart(cartItem);
        toast.success("Added to cart!");
    };

    return (
        // overflow-x-clip (not overflow-hidden) so the sticky toolbar keeps working
        <main className="relative min-h-screen overflow-x-clip bg-[#FFF8EE] text-stone-900 selection:bg-orange-500 selection:text-white">
            {/* Ambient background */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-[520px] overflow-hidden">
                <div className="absolute -left-24 -top-24 h-80 w-80 rounded-full bg-orange-300/30 blur-3xl" />
                <div className="absolute -right-24 top-10 h-96 w-96 rounded-full bg-red-300/20 blur-3xl" />
                <div
                    className="absolute inset-0 opacity-[0.35]"
                    style={{
                        backgroundImage:
                            "radial-gradient(#f9731633 1px, transparent 1px)",
                        backgroundSize: "22px 22px",
                        maskImage:
                            "linear-gradient(to bottom, black 30%, transparent 100%)",
                        WebkitMaskImage:
                            "linear-gradient(to bottom, black 30%, transparent 100%)",
                    }}
                />
            </div>

            {/* ───────── Page header ───────── */}
            <header className="relative mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-8 sm:pb-10 sm:pt-14">
                <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
                    <div className="max-w-2xl">
                        <span className="inline-flex items-center gap-2 rounded-full border border-orange-200/70 bg-white/80 px-3.5 py-1.5 shadow-sm backdrop-blur">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-500" />
                            </span>
                            <span className="text-[10px] font-black uppercase tracking-[0.22em] text-orange-600">
                                Fresh from local shops
                            </span>
                        </span>

                        <h1 className="mt-4 text-4xl font-black tracking-[-0.04em] text-stone-900 sm:text-5xl lg:text-6xl">
                            Browse the{" "}
                            <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                                Menu
                            </span>
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-7 text-stone-500 sm:text-base">
                            Discover handcrafted pizzas, sides and drinks from local
                            restaurants, and order your next favorite in a few taps.
                        </p>
                    </div>

                    {role === "customer" && (
                        <Link
                            href="/customer/favorites"
                            className="group inline-flex w-fit items-center gap-3 rounded-full border border-orange-100 bg-white px-5 py-3 text-sm font-bold text-stone-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-300 hover:text-orange-600 hover:shadow-md"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-50 text-orange-500 transition-colors duration-300 group-hover:bg-orange-500 group-hover:text-white">
                                <Heart className="h-3.5 w-3.5" />
                            </span>
                            My Favorites
                            <ChevronRight className="h-4 w-4 text-stone-400 transition-transform group-hover:translate-x-1 group-hover:text-orange-500" />
                        </Link>
                    )}
                </div>
            </header>

            {/* ───────── Sticky toolbar (top-16 = navbar height) ───────── */}
            <div className="sticky top-16 z-30 border-y border-orange-100/80 bg-[#FFF8EE]/85 backdrop-blur-xl">
                <div className="mx-auto max-w-7xl px-4 py-3 sm:px-8">
                    <div className="flex items-center gap-2.5">
                        {/* Search */}
                        <form onSubmit={handleSearch} className="relative min-w-0 flex-1">
                            <Search className="pointer-events-none absolute left-4 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-stone-400" />

                            <input
                                type="text"
                                inputMode="search"
                                enterKeyHint="search"
                                value={searchInput}
                                onChange={(event) => setSearchInput(event.target.value)}
                                maxLength={100}
                                placeholder="Search pizzas, sides, drinks..."
                                aria-label="Search menu items"
                                className={`${inputBase} py-3 pl-11 pr-10 shadow-sm`}
                            />

                            {searchInput && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSearchInput("");
                                        setSearch("");
                                    }}
                                    aria-label="Clear search"
                                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-stone-400 transition hover:bg-orange-50 hover:text-orange-600"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </form>

                        {/* Desktop: location and sort inline */}
                        <div className="relative hidden w-56 lg:block">
                            <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                            <input
                                type="text"
                                autoComplete="off"
                                value={locationInput}
                                onChange={(event) => setLocationInput(event.target.value)}
                                maxLength={100}
                                placeholder="Any location"
                                aria-label="Filter by location"
                                className={`${inputBase} py-3 pl-10 pr-4 shadow-sm`}

                            />
                        </div>

                        <select
                            value={sort}
                            onChange={(event) => {
                                setSort(event.target.value);
                                setPage(1);
                            }}
                            aria-label="Sort menu items"
                            className={`${inputBase} hidden w-52 cursor-pointer px-4 py-3 font-semibold shadow-sm lg:block`}
                        >
                            {SORT_OPTIONS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>

                        {/* Mobile and tablet: filter button */}
                        <button
                            type="button"
                            onClick={() => setFiltersOpen(true)}
                            aria-label="Open filters"
                            className="relative flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-2xl border border-orange-100 bg-white text-stone-700 shadow-sm transition hover:border-orange-300 hover:text-orange-600 lg:hidden"
                        >
                            <SlidersHorizontal className="h-[18px] w-[18px]" />

                            {advancedFilterCount > 0 && (
                                <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-[10px] font-black text-white ring-2 ring-[#FFF8EE]">
                                    {advancedFilterCount}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Category chips (horizontal scroll on small screens) */}
                    <div
                        role="group"
                        aria-label="Categories"
                        className="-mx-4 mt-3 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
                    >
                        {["All", ...categories].map((item) => {
                            const active = category === item;

                            return (
                                <button
                                    key={item}
                                    type="button"
                                    aria-pressed={active}
                                    onClick={() => changeCategory(item)}
                                    className={`shrink-0 snap-start whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition-all duration-200 ${active
                                        ? "bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md shadow-orange-300/50"
                                        : "border border-orange-100 bg-white text-stone-600 hover:border-orange-300 hover:text-orange-600"
                                        }`}
                                >
                                    {item === "All" ? "All Categories" : item}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* ───────── Results ───────── */}
            <section
                ref={resultsRef}
                className="relative mx-auto max-w-7xl scroll-mt-44 px-4 pb-20 pt-6 sm:px-8 sm:pt-8"
            >
                {/* Result summary and active filters */}
                <div className="mb-6 flex flex-wrap items-center gap-x-3 gap-y-2">
                    <p className="text-sm text-stone-500">
                        <span className="font-black text-stone-900">{totalItems}</span>{" "}
                        {totalItems === 1 ? "item" : "items"} found
                    </p>

                    {hasFilters && (
                        <>
                            <span className="hidden h-4 w-px bg-orange-200 sm:block" />

                            {category !== "All" && (
                                <FilterChip label={category} onRemove={() => changeCategory("All")} />
                            )}

                            {search && (
                                <FilterChip
                                    label={`“${search}”`}
                                    onRemove={() => {
                                        setSearchInput("");
                                        setSearch("");
                                    }}
                                />
                            )}

                            {location && (
                                <FilterChip
                                    label={location}
                                    onRemove={() => {
                                        setLocationInput("");
                                        setLocation("");
                                    }}
                                />
                            )}

                            {sort !== "newest" && (
                                <FilterChip
                                    label={SORT_OPTIONS.find((o) => o.value === sort)?.label ?? sort}
                                    onRemove={() => setSort("newest")}
                                />
                            )}

                            <button
                                type="button"
                                onClick={clearFilters}
                                className="text-xs font-bold text-orange-600 underline-offset-4 hover:underline"
                            >
                                Clear all
                            </button>
                        </>
                    )}
                </div>

                {/* Grid */}
                {loading ? (
                    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                        {Array.from({ length: 8 }).map((_, i) => (
                            <li
                                key={i}
                                className="animate-pulse overflow-hidden rounded-2xl border border-orange-100 bg-white p-2 sm:rounded-3xl sm:p-2.5"
                            >
                                <div className="aspect-[4/3] rounded-xl bg-orange-100/60 sm:rounded-2xl" />
                                <div className="space-y-3 px-1.5 pb-2 pt-4 sm:px-2">
                                    <div className="h-3 w-1/2 rounded bg-stone-200" />
                                    <div className="h-4 w-4/5 rounded bg-stone-200" />
                                    <div className="h-3 w-2/3 rounded bg-stone-100" />
                                    <div className="h-10 rounded-xl bg-stone-100" />
                                </div>
                            </li>
                        ))}
                    </ul>
                ) : menuItems.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-orange-200 bg-white/80 px-6 py-20 text-center sm:py-24">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-50 to-red-50 ring-1 ring-orange-100">
                            <ShoppingBag className="h-9 w-9 text-orange-500" />
                        </div>

                        <h2 className="mt-6 text-2xl font-black tracking-tight text-stone-900">
                            {hasFilters ? "No pizzas match your search" : "The menu is empty for now"}
                        </h2>

                        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-stone-500">
                            {hasFilters
                                ? "Try a different keyword, category or location to discover more."
                                : "Restaurants are still publishing their menus. Please check back soon."}
                        </p>

                        {hasFilters && (
                            <button
                                type="button"
                                onClick={clearFilters}
                                className="mt-8 rounded-full bg-gradient-to-r from-orange-500 to-red-600 px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-300/50 transition-all duration-300 hover:-translate-y-0.5"
                            >
                                Explore All Pizzas
                            </button>
                        )}
                    </div>
                ) : (
                    <ul className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
                        {menuItems.map((item, index) => {
                            const isFavorite = favoriteIds.includes(item._id);
                            const vendorName = item.vendor?.businessName || item.vendor?.name;

                            // Logged-out users are sent to Sign In instead of the details page
                            const detailsHref =
                                sessionPending || isLoggedIn
                                    ? `/menu/${item._id}`
                                    : "/sign-in";

                            return (
                                <motion.li
                                    key={item._id}
                                    initial={reduce ? false : { opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{
                                        duration: 0.5,
                                        delay: Math.min(index, 8) * 0.04,
                                        ease: [0.22, 1, 0.36, 1],
                                    }}
                                    className="flex min-w-0"
                                >
                                    <article className="group relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl border border-orange-100/80 bg-white p-2 shadow-[0_6px_24px_-12px_rgba(124,45,18,0.15)] transition-all duration-500 hover:-translate-y-1.5 hover:border-orange-200 hover:shadow-[0_28px_60px_-18px_rgba(124,45,18,0.28)] sm:rounded-3xl sm:p-2.5">
                                        {/* Image */}
                                        <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-orange-50 sm:rounded-2xl">
                                            {item.images?.[0] ? (
                                                // eslint-disable-next-line @next/next/no-img-element
                                                <img
                                                    src={item.images[0]}
                                                    alt={item.itemName}
                                                    loading="lazy"
                                                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-50 to-red-50">
                                                    <ShoppingBag className="h-10 w-10 text-orange-200" />
                                                </div>
                                            )}

                                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/20" />

                                            {/* Category */}
                                            <span className="absolute left-2 top-2 max-w-[58%] truncate rounded-full bg-white/90 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-stone-900 shadow-sm backdrop-blur sm:left-3 sm:top-3 sm:px-3 sm:py-1.5 sm:text-[10px]">
                                                {item.category}
                                            </span>

                                            {/* Favorite */}
                                            <button
                                                type="button"
                                                onClick={() => handleFavorite(item._id)}
                                                disabled={favoriteLoadingId === item._id}
                                                aria-label={
                                                    isFavorite
                                                        ? `Remove ${item.itemName} from favorites`
                                                        : `Add ${item.itemName} to favorites`
                                                }
                                                aria-pressed={isFavorite}
                                                className={`absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-full border backdrop-blur transition-all duration-300 hover:scale-110 disabled:opacity-60 sm:right-3 sm:top-3 sm:h-10 sm:w-10 ${isFavorite
                                                    ? "border-red-200 bg-white text-red-500 shadow-lg shadow-red-500/30"
                                                    : "border-white/40 bg-white/90 text-stone-700 hover:bg-white hover:text-red-500"
                                                    }`}
                                            >
                                                {favoriteLoadingId === item._id ? (
                                                    <Loader2 className="h-4 w-4 animate-spin text-red-500" />
                                                ) : (
                                                    <Heart
                                                        className={`h-[17px] w-[17px] ${isFavorite ? "fill-red-500 text-red-500" : ""
                                                            }`}
                                                    />
                                                )}
                                            </button>

                                            {/* Rating */}
                                            <div className="absolute bottom-2 left-2 flex items-center gap-1 rounded-full bg-black/70 px-2.5 py-1 text-white backdrop-blur sm:bottom-3 sm:left-3 sm:gap-1.5 sm:px-3 sm:py-1.5">
                                                <Star className="h-3 w-3 fill-amber-400 text-amber-400 sm:h-3.5 sm:w-3.5" />
                                                <span className="text-[11px] font-extrabold sm:text-xs">
                                                    {item.rating?.count
                                                        ? item.rating.average.toFixed(1)
                                                        : "New"}
                                                </span>
                                                {item.rating?.count > 0 && (
                                                    <span className="text-[10px] text-white/60">
                                                        ({item.rating.count})
                                                    </span>
                                                )}
                                            </div>

                                            {/* Premium badge */}
                                            {item.vendor?.isPremium && (
                                                <span
                                                    title="Premium vendor"
                                                    className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-2 py-1 text-[10px] font-black uppercase tracking-wide text-white shadow-lg sm:bottom-3 sm:right-3 sm:px-2.5"
                                                >
                                                    <Crown className="h-3 w-3" />
                                                    <span className="hidden sm:inline">Premium</span>
                                                </span>
                                            )}
                                        </div>

                                        {/* Details */}
                                        <div className="flex min-w-0 flex-1 flex-col px-1.5 pb-1.5 pt-3 sm:px-2 sm:pt-4">
                                            {/* Vendor */}
                                            <p className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-stone-500 sm:text-xs">
                                                {item.vendor?.image ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={item.vendor.image}
                                                        alt=""
                                                        className="h-4 w-4 shrink-0 rounded-full object-cover ring-1 ring-orange-100 sm:h-5 sm:w-5"
                                                    />
                                                ) : (
                                                    <Store className="h-3.5 w-3.5 shrink-0 text-orange-400" />
                                                )}
                                                <span className="truncate">{vendorName}</span>
                                            </p>

                                            {/* Fixed min-height keeps every card the same height */}
                                            <h3 className="mt-1.5 line-clamp-2 min-h-[2.6rem] text-sm font-black leading-snug tracking-tight text-stone-900 transition-colors duration-300 group-hover:text-orange-600 sm:min-h-[3rem] sm:text-[17px]">
                                                {item.itemName}
                                            </h3>

                                            <p className="mt-1.5 flex min-w-0 items-center gap-1 text-[11px] text-stone-500 sm:text-xs">
                                                <MapPin className="h-3.5 w-3.5 shrink-0 text-orange-500" />
                                                <span className="truncate">{item.location}</span>
                                            </p>

                                            {/* Price and quick add (pinned to the card bottom) */}
                                            <div className="mt-auto pt-3 sm:pt-4">
                                                <div className="flex items-center justify-between gap-2 border-t border-orange-100 pt-3">
                                                    <div className="min-w-0">
                                                        <p className="text-[9px] font-black uppercase tracking-[0.18em] text-stone-400">
                                                            Price
                                                        </p>
                                                        <p className="truncate text-lg font-black leading-tight tracking-tight text-stone-900 sm:text-[22px]">
                                                            {formatPrice(item.price)}
                                                        </p>
                                                    </div>

                                                    <button
                                                        type="button"
                                                        onClick={() => handleAddToCart(item)}
                                                        aria-label={`Add ${item.itemName} to cart`}
                                                        className="flex h-10 w-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-300/50 transition-all duration-300 hover:scale-105 hover:shadow-orange-400/60 active:scale-95 sm:w-auto sm:px-4"
                                                    >
                                                        <ShoppingCart className="h-4 w-4" />
                                                        <span className="hidden text-xs font-extrabold sm:inline">
                                                            Add
                                                        </span>
                                                    </button>
                                                </div>

                                                <Link
                                                    href={detailsHref}
                                                    className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl border border-orange-200 bg-orange-50/60 py-2.5 text-xs font-extrabold text-orange-700 transition-all duration-300 hover:border-transparent hover:bg-stone-900 hover:text-white sm:py-3"
                                                >
                                                    View Details
                                                    <ChevronRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5" />
                                                </Link>
                                            </div>
                                        </div>
                                    </article>
                                </motion.li>
                            );
                        })}
                    </ul>
                )}

                {/* Pagination */}
                {!loading && menuItems.length > 0 && totalPages > 1 && (
                    <nav
                        aria-label="Pagination"
                        className="mt-12 flex items-center justify-between gap-3 rounded-2xl border border-orange-100 bg-white/90 p-2.5 shadow-sm backdrop-blur sm:mt-16 sm:justify-center sm:gap-2 sm:rounded-full sm:p-2"
                    >
                        <button
                            type="button"
                            onClick={() => goToPage(page - 1)}
                            disabled={page <= 1}
                            className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-stone-700 transition hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            <span className="hidden sm:inline">Previous</span>
                            <span className="sm:hidden">Prev</span>
                        </button>

                        {/* Mobile: compact label */}
                        <p className="text-xs font-medium text-stone-500 sm:hidden">
                            Page <span className="font-black text-stone-900">{page}</span> of{" "}
                            <span className="font-black text-stone-900">{totalPages}</span>
                        </p>

                        {/* Tablet and up: page numbers */}
                        <ul className="hidden items-center gap-1 sm:flex">
                            {getPageNumbers(page, totalPages).map((entry, i) =>
                                entry === "..." ? (
                                    <li key={`gap-${i}`} className="px-1.5 text-stone-400" aria-hidden="true">
                                        …
                                    </li>
                                ) : (
                                    <li key={entry}>
                                        <button
                                            type="button"
                                            onClick={() => goToPage(entry)}
                                            aria-current={entry === page ? "page" : undefined}
                                            className={`flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-xs font-black transition ${entry === page
                                                ? "bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-md shadow-orange-300/50"
                                                : "text-stone-600 hover:bg-orange-50 hover:text-orange-600"
                                                }`}
                                        >
                                            {entry}
                                        </button>
                                    </li>
                                )
                            )}
                        </ul>

                        <button
                            type="button"
                            onClick={() => goToPage(page + 1)}
                            disabled={page >= totalPages}
                            className="flex items-center gap-1.5 rounded-full px-4 py-2.5 text-xs font-bold text-stone-700 transition hover:bg-orange-50 hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </nav>
                )}
            </section>

            {/* ───────── Mobile filter sheet ───────── */}
            {filtersOpen && (
                <div
                    role="dialog"
                    aria-modal="true"
                    aria-label="Filters"
                    className="fixed inset-0 z-[70] lg:hidden"
                >
                    <div
                        className="absolute inset-0 bg-stone-950/55 backdrop-blur-sm"
                        onClick={() => setFiltersOpen(false)}
                    />

                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
                        className="absolute inset-x-0 bottom-0 max-h-[88dvh] overflow-y-auto rounded-t-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl"
                    >
                        {/* Drag handle (decorative) */}
                        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-stone-200" />

                        <div className="flex items-center justify-between">
                            <h2 className="text-lg font-black tracking-tight text-stone-900">
                                Filters
                            </h2>
                            <button
                                type="button"
                                onClick={() => setFiltersOpen(false)}
                                aria-label="Close filters"
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-600 transition hover:bg-orange-50 hover:text-orange-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>

                        {/* Sort */}
                        <p className="mb-2.5 mt-6 text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                            Sort by
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            {SORT_OPTIONS.map((option) => {
                                const active = sort === option.value;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() => {
                                            setSort(option.value);
                                            setPage(1);
                                        }}
                                        className={`rounded-xl border px-3 py-3 text-xs font-bold transition ${active
                                            ? "border-transparent bg-gradient-to-r from-orange-500 to-red-600 text-white shadow-md shadow-orange-300/50"
                                            : "border-orange-100 bg-white text-stone-600 hover:border-orange-300"
                                            }`}
                                    >
                                        {option.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Location */}
                        <label
                            htmlFor="location-mobile"
                            className="mb-2.5 mt-6 block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400"
                        >
                            Location
                        </label>
                        <div className="relative">
                            <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
                            <input
                                id="location-mobile"
                                type="text"
                                value={locationInput}
                                onChange={(event) => setLocationInput(event.target.value)}
                                maxLength={100}
                                placeholder="Enter an area or city"
                                className={`${inputBase} py-3.5 pl-11 pr-4`}
                            />
                        </div>

                        {/* Actions */}
                        <div className="mt-7 grid grid-cols-[1fr_1.6fr] gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    clearFilters();
                                    setFiltersOpen(false);
                                }}
                                className="rounded-xl border border-stone-200 py-3.5 text-sm font-bold text-stone-600 transition hover:bg-stone-50"
                            >
                                Reset
                            </button>

                            <button
                                type="button"
                                onClick={() => {
                                    setSearch(searchInput.trim());
                                    setLocation(locationInput.trim());
                                    setPage(1);
                                    setFiltersOpen(false);
                                }}
                                className="rounded-xl bg-gradient-to-r from-orange-500 to-red-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-300/50 transition active:scale-[0.98]"
                            >
                                Show {loading ? "" : `${totalItems} `}results
                            </button>
                        </div>
                    </motion.div>
                </div>
            )}
        </main>
    );
}

// Small removable chip used in the active filter row
function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
    return (
        <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-orange-200 bg-white py-1 pl-3 pr-1.5 text-xs font-bold text-stone-700">
            <span className="truncate">{label}</span>
            <button
                type="button"
                onClick={onRemove}
                aria-label={`Remove filter ${label}`}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 transition hover:bg-orange-500 hover:text-white"
            >
                <X className="h-3 w-3" />
            </button>
        </span>
    );
}