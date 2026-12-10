
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { addToCart, getCart } from "@/lib/cart";

import type { CartItem } from "@/lib/types";
import {
    Heart,
    Search,
    MapPin,
    Star,
    ShoppingBag,
    Loader2,
    ChevronLeft,
    ChevronRight,
    ShoppingCart,
    SlidersHorizontal,
    X,
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";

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

interface CategoriesResponse {
    data: string[];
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

export default function PublicMenuPage() {
    const [menuItems, setMenuItems] = useState<PublicMenuItem[]>([]);
    const [categories, setCategories] = useState<string[]>([]);
    const [favoriteIds, setFavoriteIds] = useState<string[]>([]);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [location, setLocation] = useState("");
    const [sort, setSort] = useState("newest");

    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalItems, setTotalItems] = useState(0);

    const [loading, setLoading] = useState(true);
    const [favoriteLoadingId, setFavoriteLoadingId] = useState<string | null>(null);

    // Fetch public menu items
    const fetchMenuItems = useCallback(async () => {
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

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to load menu items."
                );
            }

            const data = result as MenuResponse;

            setMenuItems(data.data || []);
            setTotalItems(data.pagination?.totalItems || 0);
            setTotalPages(Math.max(1, data.pagination?.totalPages || 1));
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to load menu items.")
            );
        } finally {
            setLoading(false);
        }
    }, [page, search, category, location, sort]);

    // Fetch categories
    const fetchCategories = useCallback(async () => {
        try {
            const response = await fetch(
                `${API_URL}/api/public/menu/categories`
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to load categories."
                );
            }

            setCategories(result.data || []);
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to load categories.")
            );
        }
    }, []);

    // Fetch customer's existing favorites.
    // Public menu should still work when the customer is not logged in.
    const fetchMyFavorites = useCallback(async () => {
        try {
            const response = await apiFetch<FavoritesResponse>(
                "/api/favorites/my"
            );

            setFavoriteIds(
                (response.data || []).map((favorite) =>
                    String(favorite.menuItemId)
                )
            );
        } catch {
            // Authentication is optional for browsing the public menu.
        }
    }, []);

    useEffect(() => {
        fetchCategories();
        fetchMyFavorites();
    }, [fetchCategories, fetchMyFavorites]);

    useEffect(() => {
        fetchMenuItems();
    }, [fetchMenuItems]);

    // Search form
    const handleSearch = (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setPage(1);
        fetchMenuItems();
    };

    // Clear all filters
    const clearFilters = () => {
        setSearch("");
        setCategory("All");
        setLocation("");
        setSort("newest");
        setPage(1);
    };

    // Add or remove favorite
    const handleFavorite = async (menuItemId: string) => {
        try {
            setFavoriteLoadingId(menuItemId);

            const isFavorite = favoriteIds.includes(menuItemId);

            if (isFavorite) {
                await apiFetch(`/api/favorites/${menuItemId}`, {
                    method: "DELETE",
                });

                setFavoriteIds((previous) =>
                    previous.filter((id) => id !== menuItemId)
                );

                toast.success("Removed from favorites.");
            } else {
                await apiFetch(`/api/favorites/${menuItemId}`, {
                    method: "POST",
                });

                setFavoriteIds((previous) => [
                    ...previous,
                    menuItemId,
                ]);

                toast.success("Added to favorites.");
            }
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Unable to update favorites.")
            );
        } finally {
            setFavoriteLoadingId(null);
        }
    };


    const handleAddToCart = (item: PublicMenuItem) => {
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
        <main className="min-h-screen bg-[#faf9f7]">
            {/* Hero */}
            <section className="relative overflow-hidden bg-[#171717] px-4 py-16 text-white sm:px-8 sm:py-20">
                <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-rose-500/20 blur-3xl" />
                <div className="absolute -bottom-32 left-1/4 h-72 w-72 rounded-full bg-orange-400/10 blur-3xl" />

                <div className="relative mx-auto max-w-7xl">
                    <span className="text-sm font-semibold uppercase tracking-[0.2em] text-rose-400">
                        Discover Your Taste
                    </span>

                    <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
                        Explore Our{" "}
                        <span className="text-rose-400">Menu</span>
                    </h1>

                    <p className="mt-4 max-w-xl text-sm leading-7 text-gray-300 sm:text-base">
                        Discover delicious pizzas from local vendors.
                        Find your favorite flavors and order something
                        special today.
                    </p>
                </div>
            </section>

            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8">
                {/* Search and Filters */}
                <section className="rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3 lg:flex-row"
                    >
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400" />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search pizzas by name..."
                                className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-12 pr-4 text-sm text-gray-800 outline-none transition focus:border-rose-400 focus:bg-white"
                            />
                        </div>

                        <button
                            type="submit"
                            className="rounded-xl bg-rose-500 px-7 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
                        >
                            Search
                        </button>
                    </form>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                        <select
                            value={category}
                            onChange={(event) => {
                                setCategory(event.target.value);
                                setPage(1);
                            }}
                            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-rose-400"
                        >
                            <option value="All">All Categories</option>

                            {categories.map((item) => (
                                <option key={item} value={item}>
                                    {item}
                                </option>
                            ))}
                        </select>

                        <div className="relative">
                            <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                            <input
                                type="text"
                                value={location}
                                onChange={(event) => {
                                    setLocation(event.target.value);
                                    setPage(1);
                                }}
                                placeholder="Filter by location..."
                                className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-11 pr-4 text-sm outline-none focus:border-rose-400"
                            />
                        </div>

                        <select
                            value={sort}
                            onChange={(event) => {
                                setSort(event.target.value);
                                setPage(1);
                            }}
                            className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-700 outline-none focus:border-rose-400"
                        >
                            <option value="newest">Newest First</option>
                            <option value="oldest">Oldest First</option>
                            <option value="price_asc">Price: Low to High</option>
                            <option value="price_desc">Price: High to Low</option>
                        </select>
                    </div>

                    <div className="mt-4 flex justify-end">
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="inline-flex items-center gap-2 text-sm font-medium text-gray-500 transition hover:text-rose-600"
                        >
                            <X className="h-4 w-4" />
                            Clear Filters
                        </button>
                    </div>
                </section>

                {/* Menu Heading */}
                <div className="mb-6 mt-10 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                            Our Pizzas
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                            {totalItems} delicious items available
                        </p>
                    </div>

                    <Link
                        href="/customer/favorites"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-rose-600 hover:text-rose-700"
                    >
                        <Heart className="h-4 w-4" />
                        My Favorites
                    </Link>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="flex min-h-72 items-center justify-center">
                        <div className="flex flex-col items-center gap-3">
                            <Loader2 className="h-9 w-9 animate-spin text-rose-500" />
                            <p className="text-sm text-gray-500">
                                Finding delicious pizzas...
                            </p>
                        </div>
                    </div>
                ) : menuItems.length === 0 ? (
                    /* Empty State */
                    <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
                        <ShoppingBag className="mx-auto h-12 w-12 text-gray-300" />

                        <h3 className="mt-4 text-xl font-bold text-gray-900">
                            No Pizzas Found
                        </h3>

                        <p className="mt-2 text-sm text-gray-500">
                            Try changing your search or filters.
                        </p>

                        <button
                            onClick={clearFilters}
                            className="mt-5 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white hover:bg-rose-600"
                        >
                            Clear Filters
                        </button>
                    </div>
                ) : (
                    /* Menu Grid */
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {menuItems.map((item) => {
                            const isFavorite = favoriteIds.includes(item._id);

                            return (
                                <article
                                    key={item._id}
                                    className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    {/* Image */}
                                    <div className="relative h-56 overflow-hidden bg-gray-100">
                                        {item.images?.[0] ? (
                                            <img
                                                src={item.images[0]}
                                                alt={item.itemName}
                                                className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center">
                                                <ShoppingBag className="h-12 w-12 text-gray-300" />
                                            </div>
                                        )}

                                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-700 shadow">
                                            {item.category}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleFavorite(item._id)
                                            }
                                            disabled={
                                                favoriteLoadingId === item._id
                                            }
                                            aria-label={
                                                isFavorite
                                                    ? "Remove from favorites"
                                                    : "Add to favorites"
                                            }
                                            className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-md transition hover:scale-110 disabled:opacity-60"
                                        >
                                            {favoriteLoadingId === item._id ? (
                                                <Loader2 className="h-5 w-5 animate-spin text-rose-500" />
                                            ) : (
                                                <Heart
                                                    className={`h-5 w-5 transition ${isFavorite
                                                        ? "fill-rose-500 text-rose-500"
                                                        : "text-gray-500 hover:text-rose-500"
                                                        }`}
                                                />
                                            )}
                                        </button>
                                    </div>

                                    {/* Details */}
                                    <div className="space-y-4 p-5">
                                        <div>
                                            <h3 className="line-clamp-1 text-lg font-bold text-gray-900">
                                                {item.itemName}
                                            </h3>

                                            <p className="mt-1 line-clamp-2 min-h-10 text-sm leading-5 text-gray-500">
                                                {item.description}
                                            </p>
                                        </div>

                                        {/* Rating */}
                                        <div className="flex items-center gap-2">
                                            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />

                                            <span className="text-sm font-semibold text-gray-800">
                                                {item.rating?.average?.toFixed(1) || "0.0"}
                                            </span>

                                            <span className="text-xs text-gray-400">
                                                ({item.rating?.count || 0} reviews)
                                            </span>
                                        </div>

                                        {/* Vendor */}
                                        <div className="flex items-center gap-2">
                                            {item.vendor?.image ? (
                                                <img
                                                    src={item.vendor.image}
                                                    alt={item.vendor.name}
                                                    className="h-8 w-8 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-rose-50 text-xs font-bold text-rose-500">
                                                    {item.vendor?.name?.charAt(0) || "P"}
                                                </div>
                                            )}

                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-semibold text-gray-700">
                                                    {item.vendor?.businessName ||
                                                        item.vendor?.name ||
                                                        "PizzaHub Vendor"}
                                                </p>

                                                <p className="flex items-center gap-1 truncate text-xs text-gray-400">
                                                    <MapPin className="h-3 w-3 shrink-0" />
                                                    {item.location}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Price */}
                                        <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                            <span className="text-xl font-bold text-rose-600">
                                                {formatPrice(item.price)}
                                            </span>

                                            <span className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600">
                                                Available
                                            </span>
                                        </div>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => handleAddToCart(item)}
                                        className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-600"
                                    >
                                        <ShoppingCart size={18} />
                                        Add to Cart
                                    </button>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {!loading && menuItems.length > 0 && totalPages > 1 && (
                    <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
                        <button
                            onClick={() => setPage((previous) => previous - 1)}
                            disabled={page <= 1}
                            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </button>

                        <span className="text-sm font-medium text-gray-600">
                            Page {page} of {totalPages}
                        </span>

                        <button
                            onClick={() => setPage((previous) => previous + 1)}
                            disabled={page >= totalPages}
                            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </button>
                    </div>
                )}
            </div>
        </main>
    );
}
