
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestAdminStatsPage() {
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    const testStats = async () => {
        try {
            setLoading(true);
            setResult(null);

            const tokenResponse = await authClient.token();

            const token = tokenResponse.data?.token;

            if (!token) {
                throw new Error("JWT token not found.");
            }

            const response = await fetch(
                "http://localhost:5000/api/admin/stats",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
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
        <div className="min-h-screen p-8">
            <h1 className="mb-5 text-2xl font-bold">
                Admin Statistics API Test
            </h1>

            <button
                onClick={testStats}
                disabled={loading}
                className="rounded-lg bg-orange-600 px-5 py-3 text-white"
            >
                {loading ? "Loading..." : "Get Admin Statistics"}
            </button>

            {result && (
                <pre className="mt-6 overflow-auto rounded-lg bg-gray-100 p-5 text-sm text-black">
                    {JSON.stringify(result, null, 2)}
                </pre>
            )}
        </div>
    );
}
