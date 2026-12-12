"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
    Heart,
    ShoppingBag,
    Trash2,
    MapPin,
    Store,
    RefreshCw,
    Loader2,
    ArrowRight,
    Sparkles,
    BookmarkCheck,
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatPrice } from "@/lib/format";

interface FavoriteItem {
    _id: string;
    menuItemId: string;
    createdAt: string;
    menuItem: {
        _id: string;
        itemName: string;
        description: string;
        category: string;
        price: number;
        location: string;
        images: string[];
        vendorId: string;
    };
}

interface FavoritesResponse {
    data: FavoriteItem[];
}

export default function CustomerFavoritesPage() {
    const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [removingId, setRemovingId] = useState<string | null>(null);

    // Fetch customer favorites
    const fetchFavorites = useCallback(async () => {
        try {
            setLoading(true);

            const response = await apiFetch<FavoritesResponse>(
                "/api/favorites/my"
            );

            setFavorites(response.data || []);
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to load favorites.")
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFavorites();
    }, [fetchFavorites]);

    // Remove favorite
    const handleRemoveFavorite = async (menuItemId: string) => {
        try {
            setRemovingId(menuItemId);

            await apiFetch(`/api/favorites/${menuItemId}`, {
                method: "DELETE",
            });

            setFavorites((previous) =>
                previous.filter(
                    (favorite) => favorite.menuItemId !== menuItemId
                )
            );

            toast.success("Removed from favorites.");
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to remove favorite.")
            );
        } finally {
            setRemovingId(null);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F6FC]">
                <div className="flex flex-col items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                    </div>

                    <div className="text-center">
                        <p className="text-sm font-bold text-slate-800">
                            Loading your favorites
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                            Preparing your saved pizzas...
                        </p>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen min-w-0 bg-[#F5F6FC] text-slate-800">
            <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

                {/* Page Header */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>


                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
                                <Heart className="h-6 w-6 fill-current" />
                            </div>

                            <div className="min-w-0">
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                                    My Favorites
                                </h1>

                                <p className="mt-1 text-sm text-slate-500">
                                    All the pizzas you love, in one place.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={fetchFavorites}
                        disabled={loading}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-700 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50 sm:w-auto"
                    >
                        <RefreshCw className="h-4 w-4" />
                        Refresh Favorites
                    </button>
                </div>

                {/* Favorite Summary */}
                <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#172554] via-[#312E81] to-[#4C1D95] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8">
                    <div className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2 text-indigo-200">
                                <BookmarkCheck className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-[0.18em]">
                                    Your Saved Collection
                                </span>
                            </div>

                            <div className="mt-4 flex items-end gap-3">
                                <p className="text-5xl font-extrabold tracking-tight sm:text-6xl">
                                    {favorites.length}
                                </p>

                                <p className="pb-2 text-sm font-medium text-indigo-200">
                                    {favorites.length === 1
                                        ? "Pizza saved"
                                        : "Pizzas saved"}
                                </p>
                            </div>

                            <p className="mt-3 max-w-md text-sm leading-6 text-indigo-100/80">
                                Keep your favorite flavors close and find
                                them whenever you are ready to order.
                            </p>
                        </div>

                        <div className="flex h-20 w-20 shrink-0 items-center justify-center self-start rounded-3xl border border-white/15 bg-white/10 shadow-inner backdrop-blur-md sm:h-24 sm:w-24 sm:self-center">
                            <Heart className="h-10 w-10 fill-white text-white sm:h-12 sm:w-12" />
                        </div>
                    </div>
                </div>

                {/* Section Heading */}
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                            Saved Pizzas
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Your personally selected favorites.
                        </p>
                    </div>

                    {favorites.length > 0 && (
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            {favorites.length}{" "}
                            {favorites.length === 1 ? "Item" : "Items"}
                        </span>
                    )}
                </div>

                {/* Empty State */}
                {favorites.length === 0 ? (
                    <div className="overflow-hidden rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-100">
                            <Heart className="h-9 w-9 text-indigo-500" />
                        </div>

                        <h2 className="mt-6 text-xl font-extrabold text-slate-900 sm:text-2xl">
                            No Favorites Yet
                        </h2>

                        <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-slate-500">
                            You haven't saved any pizzas yet. Explore our
                            menu and discover something delicious to add
                            to your personal collection.
                        </p>

                        <Link
                            href="/menu"
                            className="mt-7 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-200"
                        >
                            <ShoppingBag className="h-4 w-4" />
                            Explore Menu
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                    </div>
                ) : (
                    /* Favorites Grid */
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                        {favorites.map((favorite) => {
                            const item = favorite.menuItem;

                            return (
                                <div
                                    key={favorite._id}
                                    className="group overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/10"
                                >
                                    {/* Image */}
                                    <div className="relative h-56 overflow-hidden bg-slate-100 sm:h-60">
                                        {item.images?.[0] ? (
                                            <img
                                                src={item.images[0]}
                                                alt={item.itemName}
                                                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center bg-gradient-to-br from-slate-100 to-indigo-50">
                                                <ShoppingBag className="h-14 w-14 text-slate-300" />
                                            </div>
                                        )}

                                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 via-transparent to-slate-950/10 opacity-70 transition group-hover:opacity-90" />

                                        <span className="absolute left-4 top-4 max-w-[70%] truncate rounded-full border border-white/30 bg-white/95 px-3.5 py-1.5 text-xs font-bold text-slate-700 shadow-lg backdrop-blur-md">
                                            {item.category}
                                        </span>

                                        <button
                                            onClick={() =>
                                                handleRemoveFavorite(item._id)
                                            }
                                            disabled={removingId === item._id}
                                            title="Remove from favorites"
                                            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/95 text-rose-500 shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-rose-50 disabled:opacity-50"
                                        >
                                            {removingId === item._id ? (
                                                <Loader2 className="h-5 w-5 animate-spin" />
                                            ) : (
                                                <Heart className="h-5 w-5 fill-current" />
                                            )}
                                        </button>

                                        <div className="absolute bottom-4 left-4">
                                            <span className="rounded-lg bg-slate-950/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-md">
                                                Saved Pizza
                                            </span>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div className="space-y-4 p-5 sm:p-6">
                                        <div>
                                            <h2 className="line-clamp-1 text-lg font-extrabold tracking-tight text-slate-900 transition group-hover:text-indigo-700">
                                                {item.itemName}
                                            </h2>

                                            <p className="mt-2 line-clamp-2 min-h-12 text-sm leading-6 text-slate-500">
                                                {item.description}
                                            </p>
                                        </div>

                                        <div className="flex min-w-0 items-center gap-2 rounded-xl bg-slate-50 px-3 py-2.5 text-sm text-slate-500">
                                            <MapPin className="h-4 w-4 shrink-0 text-indigo-500" />

                                            <span className="truncate">
                                                {item.location}
                                            </span>
                                        </div>

                                        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-4">
                                            <div className="min-w-0">
                                                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-400">
                                                    Price
                                                </p>

                                                <p className="mt-1 text-2xl font-extrabold tracking-tight text-indigo-700">
                                                    {formatPrice(item.price)}
                                                </p>
                                            </div>

                                            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-2 text-[11px] font-bold text-indigo-700">
                                                <Store className="h-3.5 w-3.5" />
                                                Saved
                                            </span>
                                        </div>

                                        <button
                                            onClick={() =>
                                                handleRemoveFavorite(item._id)
                                            }
                                            disabled={removingId === item._id}
                                            className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50/60 px-4 py-3 text-sm font-bold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            {removingId === item._id ? (
                                                <Loader2 className="h-4 w-4 animate-spin" />
                                            ) : (
                                                <Trash2 className="h-4 w-4" />
                                            )}

                                            {removingId === item._id
                                                ? "Removing..."
                                                : "Remove Favorite"}
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}