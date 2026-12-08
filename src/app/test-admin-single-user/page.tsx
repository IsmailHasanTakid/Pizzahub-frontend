
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

const USER_ID = "6b16e128216e1608af0c62c6";

export default function TestAdminSingleUser() {
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const testSingleUser = async () => {
        try {
            setLoading(true);
            setResult(null);

            const { data: tokenData, error } =
                await authClient.token();

            if (error || !tokenData?.token) {
                throw new Error("Failed to get authentication token.");
            }

            const response = await fetch(
                `http://localhost:5000/api/admin/users/${USER_ID}`,
                {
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
                <h1 className="mb-4 text-2xl font-bold">
                    Admin Single User Test
                </h1>

                <button
                    onClick={testSingleUser}
                    disabled={loading}
                    className="rounded-lg bg-orange-600 px-5 py-3 font-semibold text-white disabled:opacity-50"
                >
                    {loading ? "Loading..." : "Get Single User"}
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
