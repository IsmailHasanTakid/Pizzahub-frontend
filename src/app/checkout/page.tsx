
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";

import type { Address, CartItem } from "@/lib/types";
import { apiFetch } from "@/lib/api";
import { getCart, clearCart } from "@/lib/cart";

export default function CheckoutPage() {
    const router = useRouter();

    const [placingOrder, setPlacingOrder] = useState(false);
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [cart, setCart] = useState<CartItem[]>([]);
    const [selectedAddress, setSelectedAddress] = useState("");

    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadCheckoutData = async () => {
            try {
                // Load cart items
                const cartItems = getCart();
                setCart(cartItems);

                // Load saved addresses
                const result = await apiFetch<{ data: Address[] }>(
                    "/api/addresses/my"
                );

                const savedAddresses = result.data || [];
                setAddresses(savedAddresses);

                // Select default address
                const defaultAddress = savedAddresses.find(
                    (address) => address.isDefault
                );

                if (defaultAddress) {
                    setSelectedAddress(defaultAddress._id);
                } else if (savedAddresses.length > 0) {
                    setSelectedAddress(savedAddresses[0]._id);
                }
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load checkout information."
                );
            } finally {
                setLoading(false);
            }
        };

        loadCheckoutData();
    }, []);


    const handlePlaceOrder = async () => {
        if (placingOrder) return;

        const address = addresses.find(
            (item) => item._id === selectedAddress
        );

        if (!address) {
            toast.error("Please select a delivery address.");
            return;
        }

        if (cart.length === 0) {
            toast.error("Your cart is empty.");
            return;
        }

        try {
            setPlacingOrder(true);

            const deliveryAddress = [
                address.address,
                address.area,
                address.city,
                address.postalCode,
            ]
                .filter(Boolean)
                .join(", ");

            await apiFetch("/api/orders", {
                method: "POST",
                body: {
                    items: cart.map((item) => ({
                        menuItemId: item.menuItemId,
                        quantity: item.quantity,
                    })),
                    deliveryAddress,
                    phone: address.phone,
                },
            });

            clearCart();
            setCart([]);

            toast.success("Order placed successfully!");

            router.push("/customer/orders");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to place order."
            );
        } finally {
            setPlacingOrder(false);
        }
    };


    if (loading) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <p className="text-gray-500">Loading checkout...</p>
            </div>
        );
    }

    if (cart.length === 0) {
        return (
            <div className="flex min-h-screen flex-col items-center justify-center">
                <h2 className="text-2xl font-bold">Your cart is empty</h2>

                <Link
                    href="/menu"
                    className="mt-5 rounded-xl bg-orange-500 px-6 py-3 text-white"
                >
                    Explore Menu
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-5xl">
                <h1 className="text-3xl font-bold text-gray-900">
                    Checkout
                </h1>

                <p className="mt-2 text-gray-500">
                    Select your delivery address.
                </p>


                <div className="mt-8 grid gap-8 lg:grid-cols-3">

                    {/* Delivery Address */}
                    <section className="space-y-4 lg:col-span-2">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xl font-bold text-gray-900">
                                Delivery Address
                            </h2>

                            <Link
                                href="/customer/addresses"
                                className="text-sm font-semibold text-orange-600 hover:text-orange-700"
                            >
                                Manage Addresses
                            </Link>
                        </div>

                        {addresses.length === 0 ? (
                            <div className="rounded-2xl border border-dashed bg-white p-8 text-center">
                                <h3 className="font-semibold text-gray-800">
                                    No saved address found
                                </h3>

                                <p className="mt-2 text-sm text-gray-500">
                                    Add a delivery address before placing your order.
                                </p>

                                <Link
                                    href="/customer/addresses"
                                    className="mt-5 inline-block rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                                >
                                    Add Address
                                </Link>
                            </div>
                        ) : (
                            addresses.map((address) => (
                                <button
                                    key={address._id}
                                    type="button"
                                    onClick={() => setSelectedAddress(address._id)}
                                    className={`w-full rounded-2xl border p-5 text-left transition ${selectedAddress === address._id
                                        ? "border-orange-500 bg-orange-50"
                                        : "border-gray-200 bg-white hover:border-orange-300"
                                        }`}
                                >
                                    <div className="flex items-start gap-3">
                                        <input
                                            type="radio"
                                            checked={selectedAddress === address._id}
                                            onChange={() => setSelectedAddress(address._id)}
                                            className="mt-1 accent-orange-500"
                                        />

                                        <div className="flex-1">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <h3 className="font-semibold text-gray-900">
                                                    {address.fullName}
                                                </h3>

                                                <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs text-gray-600">
                                                    {address.label}
                                                </span>

                                                {address.isDefault && (
                                                    <span className="rounded-full bg-green-100 px-2.5 py-1 text-xs font-medium text-green-700">
                                                        Default
                                                    </span>
                                                )}
                                            </div>

                                            <p className="mt-2 text-sm text-gray-600">
                                                {address.address}, {address.area}, {address.city}
                                                {address.postalCode
                                                    ? ` - ${address.postalCode}`
                                                    : ""}
                                            </p>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {address.phone}
                                            </p>
                                        </div>
                                    </div>
                                </button>
                            ))
                        )}
                    </section>

                    {/* Order Summary */}
                    <aside className="h-fit rounded-2xl bg-white p-6 shadow-sm">
                        <h2 className="text-xl font-bold text-gray-900">
                            Order Summary
                        </h2>

                        <div className="mt-5 space-y-4">
                            {cart.map((item) => (
                                <div
                                    key={item.menuItemId}
                                    className="flex justify-between gap-3 text-sm"
                                >
                                    <div>
                                        <p className="font-medium text-gray-800">
                                            {item.itemName}
                                        </p>

                                        <p className="text-gray-500">
                                            Qty: {item.quantity}
                                        </p>
                                    </div>

                                    <p className="font-semibold text-gray-800">
                                        ${(item.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="my-5 border-t" />

                        <div className="flex justify-between font-bold text-gray-900">
                            <span>Total</span>

                            <span className="text-orange-600">
                                ${cart.reduce(
                                    (sum, item) => sum + item.price * item.quantity,
                                    0
                                ).toFixed(2)}
                            </span>
                        </div>

                        <p className="mt-3 text-xs text-gray-500">
                            Final delivery charges will be calculated by the vendor.
                        </p>


                        <button
                            type="button"
                            onClick={handlePlaceOrder}
                            disabled={!selectedAddress || placingOrder}
                            className="mt-6 w-full rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {placingOrder ? "Placing Order..." : "Place Order"}
                        </button>

                    </aside>
                </div>

            </div>
        </main>
    );
}
