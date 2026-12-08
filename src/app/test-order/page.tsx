
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestOrderPage() {
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);

    const testOrder = async () => {
        try {
            setLoading(true);
            setResult("");

            // Get the logged-in customer's JWT
            const { data: tokenData, error } = await authClient.token();
            console.log("JWT Token:", tokenData?.token);
            if (tokenData?.token) {
                const payload = JSON.parse(
                    atob(tokenData.token.split(".")[1])
                );

                console.log("User Role:", payload.role);
                console.log("User Email:", payload.email);
            }
            if (error || !tokenData?.token) {
                setResult("Failed to get JWT token. Please login first.");
                return;
            }

            // Send order request to backend
            const response = await fetch(
                "http://localhost:5000/api/orders",
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${tokenData.token}`,
                    },
                    body: JSON.stringify({
                        items: [
                            {
                                menuItemId: "6b17c34589d55147e90938ef",
                                quantity: 2,
                            },
                        ],
                        deliveryAddress: "House 12, Road 5, Dhaka",
                        phone: "01712345678",
                    }),
                }
            );

            const data = await response.json();

            setResult(JSON.stringify(data, null, 2));

        } catch (error) {
            console.error("Order Test Error:", error);
            setResult("Request failed. Check your backend server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
            <h1 className="text-2xl font-bold">
                Customer Order Test
            </h1>

            <button
                onClick={testOrder}
                disabled={loading}
                className="rounded-lg bg-orange-600 px-6 py-3 text-white"
            >
                {loading ? "Placing Order..." : "Place Test Order"}
            </button>

            {result && (
                <pre className="w-full max-w-2xl overflow-auto rounded-lg bg-gray-100 p-5 text-sm text-black">
                    {result}
                </pre>
            )}
        </main>
    );
}
