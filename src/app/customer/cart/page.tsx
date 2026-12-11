
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import { toast } from "react-toastify";

import type { CartItem } from "@/lib/types";
import {
    getCart,
    updateCartQuantity,
    removeFromCart,
} from "@/lib/cart";

export default function CartPage() {
    const [cart, setCart] = useState<CartItem[]>([]);

    useEffect(() => {
        const syncCart = () => {
            setCart(getCart());
        };

        syncCart();

        window.addEventListener("cart-updated", syncCart);
        window.addEventListener("storage", syncCart);

        return () => {
            window.removeEventListener("cart-updated", syncCart);
            window.removeEventListener("storage", syncCart);
        };
    }, []);

    const handleQuantity = (id: string, quantity: number) => {
        const updatedCart = updateCartQuantity(id, quantity);
        setCart(updatedCart);
    };

    const handleRemove = (id: string) => {
        const updatedCart = removeFromCart(id);
        setCart(updatedCart);
        toast.success("Item removed from cart.");
    };

    const total = cart.reduce(
        (sum, item) => sum + item.price * item.quantity,
        0
    );

    return (
        <main className="min-h-screen bg-gray-50 px-4 py-10">
            <div className="mx-auto max-w-5xl">
                <h1 className="mb-2 text-3xl font-bold text-gray-900">
                    Shopping Cart
                </h1>

                <p className="mb-8 text-gray-500">
                    Review your selected pizzas before checkout.
                </p>

                {cart.length === 0 ? (
                    <div className="rounded-2xl bg-white p-10 text-center shadow-sm">
                        <ShoppingBag
                            size={48}
                            className="mx-auto mb-4 text-gray-400"
                        />

                        <h2 className="text-xl font-semibold text-gray-800">
                            Your cart is empty
                        </h2>

                        <p className="mt-2 text-gray-500">
                            Add some delicious pizzas to get started.
                        </p>

                        <Link
                            href="/menu"
                            className="mt-6 inline-block rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white hover:bg-orange-600"
                        >
                            Explore Menu
                        </Link>
                    </div>
                ) : (
                    <div className="grid gap-6 lg:grid-cols-3">
                        <div className="space-y-4 lg:col-span-2">
                            {cart.map((item) => (
                                <div
                                    key={item.menuItemId}
                                    className="flex flex-col gap-4 rounded-2xl bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                                >
                                    <img
                                        src={item.image || "/placeholder.png"}
                                        alt={item.itemName}
                                        className="h-24 w-full rounded-xl object-cover sm:w-28"
                                    />

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-semibold text-gray-900">
                                            {item.itemName}
                                        </h3>

                                        <p className="mt-1 text-sm text-gray-500">
                                            {item.vendorName}
                                        </p>

                                        <p className="mt-2 font-semibold text-orange-600">
                                            ${item.price.toFixed(2)}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleQuantity(
                                                    item.menuItemId,
                                                    item.quantity - 1
                                                )
                                            }
                                            className="rounded-lg border p-2"
                                        >
                                            <Minus size={16} />
                                        </button>

                                        <span className="min-w-5 text-center font-semibold">
                                            {item.quantity}
                                        </span>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleQuantity(
                                                    item.menuItemId,
                                                    item.quantity + 1
                                                )
                                            }
                                            className="rounded-lg border p-2"
                                        >
                                            <Plus size={16} />
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleRemove(item.menuItemId)
                                            }
                                            className="ml-2 rounded-lg p-2 text-red-500 hover:bg-red-50"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="h-fit rounded-2xl bg-white p-6 shadow-sm">
                            <h2 className="text-xl font-bold text-gray-900">
                                Order Summary
                            </h2>

                            <div className="mt-5 flex justify-between text-gray-600">
                                <span>Subtotal</span>
                                <span>${total.toFixed(2)}</span>
                            </div>

                            <div className="mt-3 flex justify-between text-gray-600">
                                <span>Delivery Fee</span>
                                <span>Calculated at checkout</span>
                            </div>

                            <div className="my-5 border-t" />

                            <div className="flex justify-between text-lg font-bold">
                                <span>Total</span>
                                <span className="text-orange-600">
                                    ${total.toFixed(2)}
                                </span>
                            </div>

                            <Link
                                href="/checkout"
                                className="mt-6 block rounded-xl bg-orange-500 px-5 py-3 text-center font-semibold text-white hover:bg-orange-600"
                            >
                                Proceed to Checkout
                            </Link>

                            <Link
                                href="/menu"
                                className="mt-4 block text-center text-sm font-medium text-gray-500 hover:text-orange-600"
                            >
                                Continue Shopping
                            </Link>
                        </div>
                    </div>
                )}
            </div>
        </main>
    );
}
