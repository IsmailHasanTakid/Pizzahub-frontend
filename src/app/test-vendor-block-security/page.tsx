
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestVendorBlockSecurity() {
    const [token, setToken] = useState("");
    const [result, setResult] = useState<any>(null);
    const [loading, setLoading] = useState(false);

    // Capture Vendor JWT
    const captureToken = async () => {
        try {
            const { data, error } = await authClient.token();

            if (error || !data?.token) {
                throw new Error("Failed to get JWT token.");
            }

            setToken(data.token);

            setResult({
                success: true,
                message: "JWT token captured successfully.",
            });
        } catch (error: any) {
            setResult({
                success: false,
                message: error.message,
            });
        }
    };

    // Test existing JWT
    const testProtectedAPI = async () => {
        try {
            setLoading(true);

            const response = await fetch(
                "http://localhost:5000/api/protected",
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
        <main className="min-h-screen bg-stone-100 p-8">
            <div className="mx-auto max-w-2xl rounded-xl bg-white p-6 shadow">
                <h1 className="mb-2 text-2xl font-bold">
                    Vendor Block Security Test
                </h1>

                <p className="mb-6 text-sm text-stone-500">
                    Test whether an existing JWT is rejected after blocking.
                </p>

                <div className="flex flex-wrap gap-3">
                    <button
                        onClick={captureToken}
                        className="rounded-lg bg-blue-600 px-5 py-3 text-white"
                    >
                        Capture Vendor Token
                    </button>

                    <button
                        onClick={testProtectedAPI}
                        disabled={!token || loading}
                        className="rounded-lg bg-orange-600 px-5 py-3 text-white disabled:opacity-50"
                    >
                        {loading ? "Testing..." : "Test Protected API"}
                    </button>
                </div>

                <p className="mt-4 text-sm text-stone-600">
                    Token captured: {token ? "Yes" : "No"}
                </p>

                {result && (
                    <pre className="mt-6 overflow-x-auto rounded-lg bg-stone-900 p-4 text-sm text-green-400">
                        {JSON.stringify(result, null, 2)}
                    </pre>
                )}
            </div>
        </main>
    );
}
