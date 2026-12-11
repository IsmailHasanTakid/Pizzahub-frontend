
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
    Loader2,
    MapPin,
    Star,
    BadgeCheck,
    ChevronLeft,
    ChevronRight,
    X,
    ShoppingBag,
    CalendarDays,
    Phone,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { apiFetch, getErrorMessage } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

// Get tomorrow's date in local timezone
const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);

    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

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

    // Menu States
    const [menuItem, setMenuItem] = useState<MenuItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(0);

    // Order Form States
    const [isOrderFormOpen, setIsOrderFormOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [deliveryDate, setDeliveryDate] = useState(getTomorrowDate());
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [phone, setPhone] = useState("");
    const [message, setMessage] = useState("");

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
                    getErrorMessage(error, "Something went wrong.")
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

    // Submit Customer Order
    const handlePlaceOrder = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!menuItem || isSubmitting) return;

        setIsSubmitting(true);

        try {
            const result = await apiFetch("/api/orders", {
                method: "POST",
                body: {
                    items: [
                        {
                            menuItemId: menuItem._id,
                            quantity: 1,
                        },
                    ],
                    deliveryDate,
                    deliveryAddress: deliveryAddress.trim(),
                    phone: phone.trim(),
                    message: message.trim(),
                },
            });

            toast.success(
                result.message || "Your order has been placed successfully!"
            );

            setIsOrderFormOpen(false);

            // Navigate to Customer Orders
            router.push("/customer/orders");

        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to place your order.")
            );

        } finally {
            setIsSubmitting(false);
        }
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
                                onClick={() => setIsOrderFormOpen(true)}
                                className="mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600"
                            >
                                <ShoppingBag size={20} />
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

            {/* ================================= */}
            {/* ORDER FORM MODAL */}
            {/* ================================= */}

            {isOrderFormOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4 backdrop-blur-sm">

                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="order-form-title"
                        className="my-auto w-full max-w-xl rounded-2xl bg-white shadow-2xl dark:bg-gray-900"
                    >

                        {/* Modal Header */}
                        <div className="flex items-center justify-between border-b border-gray-200 p-5 dark:border-gray-800">
                            <div>
                                <h2
                                    id="order-form-title"
                                    className="text-xl font-bold text-gray-900 dark:text-white"
                                >
                                    Complete Your Order
                                </h2>

                                <p className="mt-1 text-sm text-gray-500">
                                    Enter your delivery information.
                                </p>
                            </div>

                            <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() => setIsOrderFormOpen(false)}
                                aria-label="Close order form"
                                className="rounded-full p-2 text-gray-500 transition hover:bg-gray-100 hover:text-gray-900 disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-white"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Order Form */}
                        <form
                            onSubmit={handlePlaceOrder}
                            className="space-y-5 p-5"
                        >

                            {/* Order Summary */}
                            <div className="rounded-xl border border-orange-200 bg-orange-50 p-4 dark:border-orange-500/20 dark:bg-orange-500/10">
                                <div className="flex items-center justify-between gap-3">
                                    <div>
                                        <p className="font-bold text-gray-900 dark:text-white">
                                            {menuItem.itemName}
                                        </p>

                                        <p className="mt-1 text-sm text-gray-500">
                                            Quantity: 1
                                        </p>
                                    </div>

                                    <p className="text-lg font-bold text-orange-600 dark:text-orange-400">
                                        {new Intl.NumberFormat("en-US", {
                                            style: "currency",
                                            currency: "USD",
                                        }).format(menuItem.price)}
                                    </p>
                                </div>

                                <div className="mt-3 flex justify-between border-t border-orange-200 pt-3 text-sm font-bold dark:border-orange-500/20">
                                    <span className="text-gray-700 dark:text-gray-300">
                                        Total Amount
                                    </span>

                                    <span className="text-orange-600 dark:text-orange-400">
                                        {new Intl.NumberFormat("en-US", {
                                            style: "currency",
                                            currency: "USD",
                                        }).format(menuItem.price)}
                                    </span>
                                </div>
                            </div>

                            {/* Delivery Date */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                                    <CalendarDays size={17} className="text-orange-500" />
                                    Delivery Date
                                </label>

                                <input
                                    type="date"
                                    required
                                    min={getTomorrowDate()}
                                    value={deliveryDate}
                                    onChange={(e) => setDeliveryDate(e.target.value)}
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>

                            {/* Delivery Address */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                                    <MapPin size={17} className="text-orange-500" />
                                    Delivery Address
                                </label>

                                <textarea
                                    required
                                    minLength={5}
                                    maxLength={300}
                                    rows={3}
                                    value={deliveryAddress}
                                    onChange={(e) => setDeliveryAddress(e.target.value)}
                                    placeholder="Enter your complete delivery address..."
                                    className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>

                            {/* Phone Number */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                                    <Phone size={17} className="text-orange-500" />
                                    Phone Number
                                </label>

                                <input
                                    type="tel"
                                    required
                                    minLength={7}
                                    maxLength={20}
                                    pattern="[0-9+() -]{7,20}"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="Enter your phone number"
                                    className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>

                            {/* Additional Message */}
                            <div>
                                <label className="mb-2 block text-sm font-semibold text-gray-800 dark:text-gray-200">
                                    Special Instructions
                                    <span className="ml-2 font-normal text-gray-400">
                                        (Optional)
                                    </span>
                                </label>

                                <textarea
                                    rows={2}
                                    maxLength={500}
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    placeholder="Any special delivery instructions?"
                                    className="w-full resize-none rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                                />
                            </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-4 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? (
                                    <>
                                        <Loader2 size={20} className="animate-spin" />
                                        Placing Order...
                                    </>
                                ) : (
                                    <>
                                        <ShoppingBag size={20} />
                                        Place Order
                                    </>
                                )}
                            </button>

                            <p className="text-center text-xs text-gray-500">
                                No online payment is required for this demo order.
                            </p>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
