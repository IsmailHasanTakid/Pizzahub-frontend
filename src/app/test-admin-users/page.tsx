
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestAdminUsers() {
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const testAdminUsers = async () => {
        try {
            setLoading(true);
            setResult(null);

            // Get JWT token
            const { data: tokenData, error } =
                await authClient.token();

            if (error || !tokenData?.token) {
                throw new Error("Failed to get authentication token.");
            }

            // Call Admin API
            const response = await fetch(
                "http://localhost:5000/api/admin/users?page=1&limit=100",
                {
                    method: "GET",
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
            <div className="mx-auto max-w-3xl rounded-xl bg-white p-6 shadow">
                <h1 className="mb-4 text-2xl font-bold">
                    Admin Users API Test
                </h1>

                <button
                    onClick={testAdminUsers}
                    disabled={loading}
                    className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                >
                    {loading ? "Loading..." : "Get All Users"}
                </button>

                {result && (
                    <pre className="mt-6 overflow-x-auto rounded-lg bg-stone-900 p-4 text-sm text-green-400">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                )}
            </div>
        </main>
    );
}
