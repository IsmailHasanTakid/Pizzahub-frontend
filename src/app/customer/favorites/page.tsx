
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
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-9 w-9 animate-spin text-rose-500" />
                    <p className="text-sm font-medium text-gray-500">
                        Loading your favorites...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-w-0 space-y-7">
            {/* Page Header */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <Heart className="h-6 w-6 fill-rose-500 text-rose-500" />
                        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                            My Favorites
                        </h1>
                    </div>

                    <p className="text-sm text-gray-500">
                        Your favorite pizzas, all in one place.
                    </p>
                </div>

                <button
                    onClick={fetchFavorites}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                >
                    <RefreshCw className="h-4 w-4" />
                    Refresh
                </button>
            </div>

            {/* Favorite Count */}
            <div className="flex items-center justify-between rounded-2xl border border-rose-100 bg-rose-50/70 p-5">
                <div>
                    <p className="text-sm font-medium text-rose-700">
                        Saved Pizzas
                    </p>
                    <p className="mt-1 text-3xl font-bold text-gray-900">
                        {favorites.length}
                    </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-rose-500 shadow-sm">
                    <Heart className="h-6 w-6 fill-current" />
                </div>
            </div>

            {/* Empty State */}
            {favorites.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-rose-50">
                        <Heart className="h-8 w-8 text-rose-400" />
                    </div>

                    <h2 className="mt-5 text-xl font-bold text-gray-900">
                        No Favorites Yet
                    </h2>

                    <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-gray-500">
                        You haven't saved any pizzas yet. Explore our menu
                        and add your favorite pizzas here.
                    </p>

                    <Link
                        href="/menu"
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-rose-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-rose-600"
                    >
                        <ShoppingBag className="h-4 w-4" />
                        Explore Menu
                        <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            ) : (
                /* Favorites Grid */
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {favorites.map((favorite) => {
                        const item = favorite.menuItem;

                        return (
                            <div
                                key={favorite._id}
                                className="group overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                            >
                                {/* Image */}
                                <div className="relative h-52 overflow-hidden bg-gray-100">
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

                                    <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-gray-700 shadow-sm">
                                        {item.category}
                                    </span>

                                    <button
                                        onClick={() =>
                                            handleRemoveFavorite(item._id)
                                        }
                                        disabled={removingId === item._id}
                                        title="Remove from favorites"
                                        className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-white text-rose-500 shadow-md transition hover:bg-rose-50 disabled:opacity-50"
                                    >
                                        {removingId === item._id ? (
                                            <Loader2 className="h-5 w-5 animate-spin" />
                                        ) : (
                                            <Heart className="h-5 w-5 fill-current" />
                                        )}
                                    </button>
                                </div>

                                {/* Details */}
                                <div className="space-y-4 p-5">
                                    <div>
                                        <h2 className="line-clamp-1 text-lg font-bold text-gray-900">
                                            {item.itemName}
                                        </h2>

                                        <p className="mt-1 line-clamp-2 text-sm leading-6 text-gray-500">
                                            {item.description}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                        <MapPin className="h-4 w-4 shrink-0 text-rose-500" />
                                        <span className="truncate">
                                            {item.location}
                                        </span>
                                    </div>

                                    <div className="flex items-center justify-between border-t border-gray-100 pt-4">
                                        <span className="text-xl font-bold text-rose-600">
                                            {formatPrice(item.price)}
                                        </span>

                                        <span className="inline-flex items-center gap-1 text-xs font-medium text-gray-400">
                                            <Store className="h-3.5 w-3.5" />
                                            Saved Pizza
                                        </span>
                                    </div>

                                    <button
                                        onClick={() =>
                                            handleRemoveFavorite(item._id)
                                        }
                                        disabled={removingId === item._id}
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                        Remove Favorite
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
