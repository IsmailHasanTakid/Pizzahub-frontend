
"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

export default function TestJwtPage() {
    const [result, setResult] = useState("");
    const [loading, setLoading] = useState(false);

    const testJWT = async () => {
        try {
            setLoading(true);
            setResult("");

            // Check current session
            const session = await authClient.getSession();

            console.log("Current Session:", session.data);

            if (!session.data?.user) {
                setResult("Please login first. No active session found.");
                return;
            }

            // Get JWT token
            const { data, error } = await authClient.token();

            if (error || !data?.token) {
                setResult("Failed to get JWT token.");
                return;
            }

            // Show token in browser console
            console.log("JWT Token:", data.token);

            // Test backend protected API
            const response = await fetch(
                "http://localhost:5000/api/protected",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${data.token}`,
                    },
                }
            );

            const responseData = await response.json();

            setResult(JSON.stringify(responseData, null, 2));

        } catch (error) {
            console.error("JWT Test Error:", error);
            setResult("Request failed. Check your Backend server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-6">
            <h1 className="text-2xl font-bold">
                JWT Verification Test
            </h1>

            <button
                onClick={testJWT}
                disabled={loading}
                className="rounded-lg bg-orange-600 px-6 py-3 font-semibold text-white disabled:opacity-50"
            >
                {loading ? "Testing..." : "Test JWT"}
            </button>

            {result && (
                <pre className="w-full max-w-2xl overflow-auto rounded-lg bg-gray-100 p-4 text-sm text-gray-900">
                    {result}
                </pre>
            )}
        </div>
    );
}
