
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

            // Step 1: Get customer JWT token
            const { data: tokenData, error } = await authClient.token();

            if (error || !tokenData?.token) {
                setResult("Failed to get JWT token. Please login first.");
                return;
            }

            // Step 2: Get single order details
            const response = await fetch(
                "http://localhost:5000/api/orders/6b17c55576a87f1740c70a11",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${tokenData.token}`,
                    },
                }
            );

            const data = await response.json();

            // Step 3: Show API response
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
                Customer Order Details Test
            </h1>

            <button
                onClick={testOrder}
                disabled={loading}
                className="rounded-lg bg-orange-600 px-6 py-3 text-white disabled:opacity-50"
            >
                {loading ? "Loading..." : "Get Order Details"}
            </button>

            {result && (
                <pre className="w-full max-w-2xl overflow-auto rounded-lg bg-gray-100 p-5 text-sm text-black">
                    {result}
                </pre>
            )}
        </main>
    );
}
