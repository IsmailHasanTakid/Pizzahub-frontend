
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
        <main className="relative min-h-screen overflow-hidden bg-[#f7f5f0] text-[#181715] selection:bg-rose-600 selection:text-white">
            {/* Ambient Editorial Glows */}
            <div className="pointer-events-none absolute -top-48 left-1/2 h-[520px] w-[960px] -translate-x-1/2 rounded-full bg-gradient-to-b from-rose-200/35 via-amber-100/25 to-transparent blur-3xl" />
            <div className="pointer-events-none absolute top-[38%] -right-40 h-[420px] w-[420px] rounded-full bg-rose-100/30 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 py-14 sm:px-8 sm:py-20">

                {/* Collection Intro */}
                <section id="pizza-collection" className="mb-12">
                    <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
                        <div className="max-w-2xl">
                            <div className="mb-5 inline-flex items-center gap-3 rounded-full border border-rose-200/70 bg-white/80 px-4 py-1.5 shadow-[0_2px_10px_rgba(225,29,72,0.06)] backdrop-blur-sm">
                                <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                                <span className="text-[10px] font-black uppercase tracking-[0.26em] text-rose-600">
                                    Made for your cravings
                                </span>
                            </div>

                            <h2 className="text-4xl font-black tracking-[-0.045em] text-[#181715] sm:text-6xl sm:leading-[1.03]">
                                The Pizza
                                <span className="font-serif font-medium italic text-rose-600">
                                    {" "}Collection.
                                </span>
                            </h2>

                            <p className="mt-5 max-w-lg text-[15px] leading-7 text-stone-500">
                                Explore handpicked flavors, discover something new,
                                and find the pizza that makes your day.
                            </p>
                        </div>

                        <Link
                            href="/customer/favorites"
                            className="group relative inline-flex w-fit items-center gap-3.5 overflow-hidden rounded-full border border-stone-200/90 bg-white/95 px-6 py-3.5 text-sm font-bold text-stone-800 shadow-[0_8px_25px_rgba(24,23,21,0.05)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-rose-300 hover:text-rose-600 hover:shadow-[0_14px_30px_rgba(225,29,72,0.12)]"
                        >
                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-rose-50 text-rose-500 transition-colors duration-300 group-hover:bg-rose-600 group-hover:text-white">
                                <Heart className="h-3.5 w-3.5 transition-transform duration-300 group-hover:scale-110" />
                            </span>
                            <span>My Favorites</span>
                            <span className="text-stone-400 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-rose-600">
                                →
                            </span>
                        </Link>
                    </div>

                    <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-y border-stone-200/80 py-4">
                        <p className="text-xs font-medium tracking-wide text-stone-500">
                            Showing{" "}
                            <span className="mx-0.5 inline-flex items-center rounded-md bg-stone-900 px-2 py-0.5 text-[11px] font-black text-white">
                                {totalItems}
                            </span>{" "}
                            delicious creations
                        </p>

                        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200/80 bg-emerald-50/80 px-3.5 py-1 text-[10px] font-extrabold uppercase tracking-[0.2em] text-emerald-700">
                            <span className="relative flex h-2 w-2">
                                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                            </span>
                            Freshly listed
                        </span>
                    </div>
                </section>

                {/* SEARCH & FILTERS */}
                <section className="relative mb-14 overflow-hidden rounded-[30px] border border-white/90 bg-white/90 p-6 shadow-[0_20px_60px_-15px_rgba(24,23,21,0.07)] ring-1 ring-stone-900/[0.04] backdrop-blur-xl sm:p-8">

                    <div className="mb-6 flex items-center justify-between border-b border-stone-100 pb-5">
                        <div>
                            <h3 className="text-base font-black tracking-tight text-stone-900">
                                Find your perfect pizza
                            </h3>
                            <p className="mt-1 text-xs text-stone-400">
                                Search, filter and discover.
                            </p>
                        </div>

                        <div className="hidden h-11 w-11 items-center justify-center rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-50 to-amber-50/60 text-rose-600 shadow-inner sm:flex">
                            <Search className="h-5 w-5" />
                        </div>
                    </div>

                    {/* Search Input */}
                    <form
                        onSubmit={handleSearch}
                        className="flex flex-col gap-3.5 md:flex-row"
                    >
                        <div className="group relative flex-1">
                            <Search className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-stone-400 transition-colors duration-200 group-focus-within:text-rose-600" />

                            <input
                                type="search"
                                value={search}
                                onChange={(event) => setSearch(event.target.value)}
                                placeholder="What are you craving today?"
                                className="w-full rounded-2xl border border-stone-200/90 bg-[#faf9f6] py-4 pl-12 pr-4 text-sm font-medium text-stone-800 outline-none transition-all duration-200 placeholder:text-stone-400 hover:border-stone-300 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-500/10"
                            />
                        </div>

                        <button
                            type="submit"
                            className="group relative inline-flex items-center justify-center overflow-hidden rounded-2xl bg-[#181715] px-9 py-4 text-sm font-bold tracking-wide text-white shadow-[0_10px_25px_-5px_rgba(24,23,21,0.3)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-rose-600 hover:shadow-[0_14px_30px_-5px_rgba(225,29,72,0.4)] active:translate-y-0"
                        >
                            Search Menu
                        </button>
                    </form>

                    {/* Category Selection */}
                    <div className="mt-7">
                        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                            <label className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                Choose a Category
                            </label>

                            <span className="text-[10px] font-semibold text-stone-400">
                                Select one category
                            </span>
                        </div>

                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                            {["All", ...categories].map((item, index) => {
                                const isSelected = category === item;

                                return (
                                    <button
                                        key={item}
                                        type="button"
                                        onClick={() => {
                                            setCategory(item);
                                            setPage(1);
                                        }}
                                        aria-pressed={isSelected}
                                        className={`group flex w-full items-center justify-between rounded-xl border px-4 py-3.5 text-left transition-all duration-200 ${isSelected
                                            ? "border-rose-300 bg-rose-50 text-rose-700 shadow-sm"
                                            : "border-stone-200 bg-[#faf9f6] text-stone-600 hover:border-rose-200 hover:bg-white"
                                            }`}
                                    >
                                        <span className="flex items-center gap-3">
                                            <span
                                                className={`flex h-5 w-5 items-center justify-center rounded-full border ${isSelected
                                                    ? "border-rose-500 bg-rose-500"
                                                    : "border-stone-300 bg-white"
                                                    }`}
                                            >
                                                {isSelected && (
                                                    <span className="h-2 w-2 rounded-full bg-white" />
                                                )}
                                            </span>

                                            <span className="text-sm font-bold">
                                                {item === "All"
                                                    ? "All Categories"
                                                    : item}
                                            </span>
                                        </span>

                                        <span
                                            className={`text-xs ${isSelected
                                                ? "font-black text-rose-500"
                                                : "text-stone-300"
                                                }`}
                                        >
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Location and Sorting */}
                    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-stone-100 pt-6 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                Location
                            </label>

                            <div className="group relative">
                                <MapPin className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400 transition-colors group-focus-within:text-rose-500" />

                                <input
                                    type="text"
                                    value={location}
                                    onChange={(event) => {
                                        setLocation(event.target.value);
                                        setPage(1);
                                    }}
                                    placeholder="Enter a location"
                                    className="w-full rounded-2xl border border-stone-200/90 bg-[#faf9f6] py-3.5 pl-11 pr-4 text-sm font-medium text-stone-700 outline-none transition-all placeholder:text-stone-400 focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-500/10"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-2 block text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                Sort By
                            </label>

                            <select
                                value={sort}
                                onChange={(event) => {
                                    setSort(event.target.value);
                                    setPage(1);
                                }}
                                className="w-full rounded-2xl border border-stone-200/90 bg-[#faf9f6] px-4 py-3.5 text-sm font-semibold text-stone-700 outline-none transition-all focus:border-rose-400 focus:bg-white focus:ring-4 focus:ring-rose-500/10"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                            </select>
                        </div>
                    </div>

                    {/* Reset Filters */}
                    <div className="mt-6 flex justify-end border-t border-stone-100 pt-4">
                        <button
                            type="button"
                            onClick={clearFilters}
                            className="group inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-bold text-stone-400 transition-all duration-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                            <X className="h-3.5 w-3.5 transition-transform duration-200 group-hover:rotate-90" />
                            Reset all filters
                        </button>
                    </div>
                </section>

                {/* MENU GRID */}
                {loading ? (
                    <div className="flex min-h-96 flex-col items-center justify-center rounded-[32px] border border-stone-200/70 bg-white/70 backdrop-blur-sm">
                        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-rose-100 bg-rose-50 shadow-sm">
                            <Loader2 className="h-8 w-8 animate-spin text-rose-600" />
                        </div>
                        <p className="mt-5 text-base font-black tracking-tight text-stone-900">
                            Preparing something delicious...
                        </p>
                        <p className="mt-1.5 text-xs text-stone-400">
                            Discovering the best pizzas for you.
                        </p>
                    </div>
                ) : menuItems.length === 0 ? (
                    <div className="rounded-[32px] border border-dashed border-stone-300 bg-white/90 px-6 py-24 text-center shadow-[0_12px_40px_rgba(0,0,0,0.03)]">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-rose-100 bg-gradient-to-br from-rose-50 to-amber-50">
                            <ShoppingBag className="h-9 w-9 text-rose-500" />
                        </div>

                        <h3 className="mt-6 text-2xl font-black tracking-tight text-stone-900">
                            Nothing on the menu yet.
                        </h3>

                        <p className="mx-auto mt-3 max-w-sm text-sm leading-7 text-stone-500">
                            We couldn't find any pizzas matching your search.
                            Try adjusting your filters to discover more.
                        </p>

                        <button
                            type="button"
                            onClick={clearFilters}
                            className="mt-8 rounded-full bg-[#181715] px-8 py-3.5 text-sm font-bold text-white shadow-lg shadow-stone-900/15 transition-all duration-300 hover:-translate-y-0.5 hover:bg-rose-600 hover:shadow-rose-600/25"
                        >
                            Explore All Pizzas
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {menuItems.map((item) => {
                            const isFavorite = favoriteIds.includes(item._id);

                            return (
                                <article
                                    key={item._id}
                                    className="group relative flex flex-col overflow-hidden rounded-[28px] border border-stone-200/80 bg-white p-2.5 shadow-[0_10px_30px_-10px_rgba(24,23,21,0.06)] transition-all duration-500 hover:-translate-y-2 hover:border-rose-200/80 hover:shadow-[0_28px_65px_-12px_rgba(24,23,21,0.14)]"
                                >
                                    {/* Image */}
                                    <div className="relative aspect-[1.12/1] overflow-hidden rounded-[21px] bg-[#ece9e2]">
                                        {item.images?.[0] ? (
                                            <img
                                                src={item.images[0]}
                                                alt={item.itemName}
                                                loading="lazy"
                                                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-stone-100 to-stone-200/70">
                                                <ShoppingBag className="h-12 w-12 text-stone-300" />
                                            </div>
                                        )}

                                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/15 opacity-80 transition-opacity duration-500 group-hover:opacity-90" />

                                        <span className="absolute left-3.5 top-3.5 rounded-full border border-white/40 bg-white/90 px-3.5 py-1.5 text-[10px] font-black uppercase tracking-[0.14em] text-stone-900 shadow-md backdrop-blur-md">
                                            {item.category}
                                        </span>

                                        {/* Favorite */}
                                        <button
                                            type="button"
                                            onClick={() => handleFavorite(item._id)}
                                            disabled={favoriteLoadingId === item._id}
                                            aria-label={
                                                isFavorite
                                                    ? "Remove from favorites"
                                                    : "Add to favorites"
                                            }
                                            className={`absolute right-3.5 top-3.5 flex h-10 w-10 items-center justify-center rounded-full border backdrop-blur-md transition-all duration-300 hover:scale-110 disabled:opacity-60 ${isFavorite
                                                ? "border-rose-200 bg-white text-rose-500 shadow-[0_8px_20px_rgba(225,29,72,0.28)]"
                                                : "border-white/40 bg-white/90 text-stone-700 shadow-md hover:bg-white hover:text-rose-500"
                                                }`}
                                        >
                                            {favoriteLoadingId === item._id ? (
                                                <Loader2 className="h-4 w-4 animate-spin text-rose-500" />
                                            ) : (
                                                <Heart
                                                    className={`h-[18px] w-[18px] transition-transform duration-300 ${isFavorite
                                                        ? "scale-105 fill-rose-500 text-rose-500"
                                                        : ""
                                                        }`}
                                                />
                                            )}
                                        </button>

                                        {/* Rating */}
                                        <div className="absolute bottom-3.5 left-3.5 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#141413]/80 px-3 py-1.5 text-white shadow-lg backdrop-blur-md">
                                            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                                            <span className="text-xs font-extrabold tracking-tight">
                                                {item.rating?.average?.toFixed(1) || "0.0"}
                                            </span>
                                            <span className="text-[10px] font-medium text-white/60">
                                                ({item.rating?.count || 0})
                                            </span>
                                        </div>
                                    </div>

                                    {/* Card Details */}
                                    <div className="flex flex-1 flex-col px-3.5 pb-3 pt-4">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-stone-400">
                                                {item.rating?.count || 0} reviews
                                            </p>

                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                                Available
                                            </span>
                                        </div>

                                        <div className="mt-2.5 min-h-[52px]">
                                            <h3 className="line-clamp-2 text-[18px] font-black leading-[1.3] tracking-[-0.02em] text-[#1c1b19] transition-colors duration-300 group-hover:text-rose-600">
                                                {item.itemName}
                                            </h3>
                                        </div>

                                        {/* Price */}
                                        <div className="mt-4 flex items-end justify-between rounded-2xl border border-stone-100 bg-[#faf9f6] px-3.5 py-3 transition-colors duration-300 group-hover:border-rose-100/80 group-hover:bg-rose-50/30">
                                            <div>
                                                <p className="text-[9px] font-black uppercase tracking-[0.2em] text-stone-400">
                                                    Price
                                                </p>
                                                <p className="mt-0.5 text-[22px] font-black leading-none tracking-tight text-[#181715]">
                                                    {formatPrice(item.price)}
                                                </p>
                                            </div>

                                            <span className="rounded-full bg-white px-2.5 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-rose-600 shadow-xs ring-1 ring-rose-100">
                                                Fresh taste
                                            </span>
                                        </div>

                                        {/* Actions */}
                                        <div className="mt-4 grid grid-cols-[0.82fr_1.18fr] gap-2.5 pt-1">
                                            <Link
                                                href={`/menu/${item._id}`}
                                                className="flex items-center justify-center rounded-xl border border-stone-200 bg-white px-2.5 py-3.5 text-xs font-extrabold text-stone-700 transition-all duration-300 hover:border-stone-900 hover:bg-stone-900 hover:text-white"
                                            >
                                                Details
                                            </Link>

                                            <button
                                                type="button"
                                                onClick={() => handleAddToCart(item)}
                                                className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-rose-500 px-3 py-3.5 text-xs font-extrabold text-white shadow-[0_10px_22px_-6px_rgba(225,29,72,0.45)] transition-all duration-300 hover:from-rose-700 hover:to-rose-600 hover:shadow-[0_14px_26px_-6px_rgba(225,29,72,0.55)] active:scale-[0.98]"
                                            >
                                                <ShoppingCart className="h-4 w-4 transition-transform duration-300 group-hover:-rotate-6" />
                                                Add to Cart
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* PAGINATION */}
                {!loading && menuItems.length > 0 && totalPages > 1 && (
                    <div className="mt-16 flex flex-col items-center justify-between gap-5 rounded-3xl border border-stone-200/80 bg-white/80 px-6 py-5 shadow-xs backdrop-blur-md sm:flex-row">
                        <p className="text-xs font-medium text-stone-500">
                            Page{" "}
                            <span className="font-black text-stone-900">{page}</span>{" "}
                            of{" "}
                            <span className="font-black text-stone-900">
                                {totalPages}
                            </span>
                        </p>

                        <div className="flex items-center gap-2.5">
                            <button
                                type="button"
                                onClick={() => setPage((previous) => previous - 1)}
                                disabled={page <= 1}
                                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-5 py-2.5 text-xs font-bold text-stone-700 transition-all duration-200 hover:border-rose-300 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft className="h-4 w-4" />
                                Previous
                            </button>

                            <span className="flex h-10 min-w-10 items-center justify-center rounded-full bg-[#181715] px-3.5 text-xs font-black text-white shadow-sm">
                                {page}
                            </span>

                            <button
                                type="button"
                                onClick={() => setPage((previous) => previous + 1)}
                                disabled={page >= totalPages}
                                className="flex items-center gap-2 rounded-full border border-stone-200 bg-white px-5 py-2.5 text-xs font-bold text-stone-700 transition-all duration-200 hover:border-rose-300 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                Next
                                <ChevronRight className="h-4 w-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );


}
