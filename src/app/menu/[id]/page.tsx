
"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
    Loader2,
    MapPin,
    Star,
    BadgeCheck,
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Menu Item Interface
interface MenuItem {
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

export default function MenuDetailsPage() {
    const params = useParams();
    const router = useRouter();

    const { data: session, isPending } = useSession();

    const id = typeof params.id === "string" ? params.id : "";

    // States
    const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);

    // Authentication Redirect
    useEffect(() => {
        if (!isPending && !session) {
            router.replace("/sign-in");
        }
    }, [isPending, session, router]);

    // Fetch Menu Item
    useEffect(() => {
        if (isPending || !session || !id) return;

        const controller = new AbortController();

        const fetchMenuItem = async () => {
            try {
                setLoading(true);

                const response = await fetch(
                    `${API_URL}/api/public/menu/${id}`,
                    { signal: controller.signal }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Failed to load menu item."
                    );
                }

                setMenuItem(result.data);
                setSelectedImage(0);

            } catch (error) {
                if (error instanceof Error && error.name === "AbortError") {
                    return;
                }

                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong."
                );

                setMenuItem(null);

            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchMenuItem();

        return () => {
            controller.abort();
        };
    }, [id, isPending, session]);

    // Image Navigation
    const nextImage = () => {
        if (!menuItem?.images?.length) return;

        setSelectedImage((prev) =>
            (prev + 1) % menuItem.images.length
        );
    };

    const previousImage = () => {
        if (!menuItem?.images?.length) return;

        setSelectedImage((prev) =>
            (prev - 1 + menuItem.images.length) %
            menuItem.images.length
        );
    };

    // Authentication Loading
    if (isPending) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
        );
    }

    // Redirecting Unauthenticated Users
    if (!session) {
        return null;
    }

    // Menu Loading
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-orange-500" />
            </div>
        );
    }

    // Menu Not Found
    if (!menuItem) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-4 text-center">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Menu Item Not Found
                </h2>

                <p className="text-gray-500">
                    This menu item may have been removed or is unavailable.
                </p>

                <button
                    onClick={() => router.push("/browse-menu")}
                    className="rounded-lg bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600"
                >
                    Browse Menu
                </button>
            </div>
        );
    }

    // User Role & Permission
    const userRole = session.user.role;
    const isCustomer = userRole === "customer";

    const isOwnItem =
        String(session.user.id) === String(menuItem.vendorId);

    const canOrder = isCustomer && !isOwnItem;

    const images = menuItem.images || [];

    return (
        <div className="min-h-screen bg-gray-50 py-10 dark:bg-gray-950">
            <div className="mx-auto max-w-7xl px-4">

                {/* Back Button */}
                <button
                    onClick={() => router.back()}
                    className="mb-8 text-sm font-semibold text-gray-600 transition hover:text-orange-500 dark:text-gray-300"
                >
                    ← Back
                </button>

                <div className="grid gap-10 lg:grid-cols-2">

                    {/* Image Gallery */}
                    <div>
                        <div className="relative overflow-hidden rounded-2xl bg-gray-200 dark:bg-gray-800">

                            {images.length > 0 ? (
                                <>
                                    <img
                                        src={images[selectedImage]}
                                        alt={menuItem.itemName}
                                        className="h-[350px] w-full object-cover sm:h-[480px]"
                                    />

                                    {images.length > 1 && (
                                        <>
                                            <button
                                                onClick={previousImage}
                                                aria-label="Previous image"
                                                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow transition hover:bg-white"
                                            >
                                                <ChevronLeft size={22} />
                                            </button>

                                            <button
                                                onClick={nextImage}
                                                aria-label="Next image"
                                                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-white/90 p-2 shadow transition hover:bg-white"
                                            >
                                                <ChevronRight size={22} />
                                            </button>
                                        </>
                                    )}
                                </>
                            ) : (
                                <div className="flex h-[350px] items-center justify-center text-gray-500 sm:h-[480px]">
                                    No image available
                                </div>
                            )}
                        </div>

                        {/* Image Thumbnails */}
                        {images.length > 1 && (
                            <div className="mt-4 flex gap-3 overflow-x-auto pb-2">
                                {images.map((image, index) => (
                                    <button
                                        key={`${image}-${index}`}
                                        onClick={() => setSelectedImage(index)}
                                        aria-label={`View image ${index + 1}`}
                                        className={`shrink-0 overflow-hidden rounded-lg border-2 transition ${selectedImage === index
                                            ? "border-orange-500"
                                            : "border-transparent"
                                            }`}
                                    >
                                        <img
                                            src={image}
                                            alt={`${menuItem.itemName} ${index + 1}`}
                                            className="h-20 w-24 object-cover"
                                        />
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Menu Information */}
                    <div>

                        {/* Category */}
                        <span className="inline-block rounded-full bg-orange-100 px-4 py-1.5 text-sm font-semibold text-orange-600 dark:bg-orange-500/10 dark:text-orange-400">
                            {menuItem.category}
                        </span>

                        {/* Item Name */}
                        <h1 className="mt-5 text-3xl font-bold text-gray-900 dark:text-white sm:text-4xl">
                            {menuItem.itemName}
                        </h1>

                        {/* Rating */}
                        <div className="mt-4 flex items-center gap-2">
                            <Star
                                size={19}
                                className="fill-yellow-400 text-yellow-400"
                            />

                            <span className="font-semibold text-gray-800 dark:text-gray-200">
                                {menuItem.rating.average.toFixed(1)}
                            </span>

                            <span className="text-sm text-gray-500">
                                ({menuItem.rating.count} reviews)
                            </span>
                        </div>

                        {/* Price */}
                        <p className="mt-6 text-3xl font-bold text-orange-500">
                            {new Intl.NumberFormat("en-US", {
                                style: "currency",
                                currency: "USD",
                            }).format(menuItem.price)}
                        </p>

                        {/* Description */}
                        <div className="mt-7">
                            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                                Description
                            </h2>

                            <p className="mt-2 leading-7 text-gray-600 dark:text-gray-400">
                                {menuItem.description}
                            </p>
                        </div>

                        {/* Location */}
                        <div className="mt-6 flex items-center gap-2 text-gray-600 dark:text-gray-400">
                            <MapPin
                                size={19}
                                className="text-orange-500"
                            />

                            <span>{menuItem.location}</span>
                        </div>

                        {/* Vendor Information */}
                        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">

                            <h2 className="mb-4 font-bold text-gray-900 dark:text-white">
                                Vendor Information
                            </h2>

                            <div className="flex items-center gap-4">

                                {menuItem.vendor.image ? (
                                    <img
                                        src={menuItem.vendor.image}
                                        alt={menuItem.vendor.name}
                                        className="h-14 w-14 rounded-full object-cover"
                                    />
                                ) : (
                                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                                        {menuItem.vendor.name.charAt(0)}
                                    </div>
                                )}

                                <div>
                                    <div className="flex items-center gap-2">
                                        <p className="font-semibold text-gray-900 dark:text-white">
                                            {menuItem.vendor.businessName ||
                                                menuItem.vendor.name}
                                        </p>

                                        {menuItem.vendor.isPremium && (
                                            <BadgeCheck
                                                size={18}
                                                className="text-blue-500"
                                            />
                                        )}
                                    </div>

                                    <p className="mt-1 text-sm text-gray-500">
                                        {menuItem.vendor.name}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Order Button */}
                        {canOrder && (
                            <button
                                onClick={() => {
                                    toast.info("Order form is coming next.");
                                }}
                                className="mt-8 w-full rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600"
                            >
                                Order Now
                            </button>
                        )}

                        {/* Own Item Warning */}
                        {isOwnItem && (
                            <p className="mt-6 rounded-lg bg-yellow-100 p-4 text-sm text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-400">
                                You cannot order your own menu item.
                            </p>
                        )}

                        {/* Other Role Warning */}
                        {!isCustomer && !isOwnItem && (
                            <p className="mt-6 rounded-lg bg-gray-100 p-4 text-sm text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                                Only customers can place orders.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
