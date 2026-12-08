
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const VENDOR_ID = "6b16e128216e1608af0c62c6";

export default function TestAdminBlock() {
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const updateUserStatus = async (action: "block" | "unblock") => {
        try {
            setLoading(true);
            setResult(null);

            // Get Admin JWT token
            const { data: tokenData, error } =
                await authClient.token();

            if (error || !tokenData?.token) {
                throw new Error("Failed to get authentication token.");
            }

            // Call Block / Unblock API
            const response = await fetch(
                `http://localhost:5000/api/admin/users/${VENDOR_ID}/${action}`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${tokenData.token}`,
                    },
                }
            );

            const data = await response.json();

            setResult({
                status: response.status,
                ...data,
            });

        } catch (error: any) {
            setResult({
                success: false,
                message: error.message,
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen bg-stone-100 p-8">
            <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow">
                <h1 className="mb-2 text-2xl font-bold">
                    Admin Block / Unblock Test
                </h1>

                <p className="mb-6 text-sm text-stone-500">
                    Target: vendor@gmail.com
                </p>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={() => updateUserStatus("block")}
                        disabled={loading}
                        className="rounded-lg bg-red-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                        {loading ? "Processing..." : "Block Vendor"}
                    </button>

                    <button
                        onClick={() => updateUserStatus("unblock")}
                        disabled={loading}
                        className="rounded-lg bg-green-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                    >
                        {loading ? "Processing..." : "Unblock Vendor"}
                    </button>
                </div>

                {result && (
                    <pre className="mt-6 overflow-x-auto rounded-lg bg-stone-900 p-4 text-sm text-green-400">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                )}
            </div>
        </main>
    );
}
