
"use client";

import { authClient, signIn } from "@/lib/auth-client";
import { useSession } from "@/lib/auth-client";
export default function TestAuthPage() {
    const { data: session, isPending } = useSession();
    const handleSignIn = async () => {
        const { data, error } = await signIn.email({
            email: "test@example.com",
            password: "Test123456!",
        });

        if (error) {
            console.error("Login failed:", error.message);
            return;
        }

        console.log("Login successful:", data);
    };
    // Test Backend JWT Verification
    const handleBackendTest = async () => {
        try {
            // Generate JWT Token
            const { data, error } = await authClient.token();

            if (error || !data?.token) {
                console.error("JWT Generation Failed:", error);
                return;
            }

            // Send JWT to Express Backend
            const response = await fetch(
                "http://localhost:5000/api/protected",
                {
                    method: "GET",
                    headers: {
                        Authorization: `Bearer ${data.token}`,
                    },
                }
            );

            const result = await response.json();

            console.log("Backend Response:", result);

        } catch (error) {
            console.error("Backend Connection Failed:", error);
        }
    };
    const handleGetToken = async () => {
        const { data, error } = await authClient.token();

        if (error) {
            console.error("JWT Error:", error.message);
            return;
        }

        if (data?.token) {
            console.log("JWT Token Generated Successfully!");
            console.log("Token exists:", Boolean(data.token));
        }
    };
    return (
        <main className="p-10">
            <button
                onClick={handleSignIn}
                className="rounded-lg bg-orange-500 px-6 py-3 text-white"
            >
                Test Signup
            </button>
            <div className="mt-5">
                {isPending ? (
                    <p>Loading session...</p>
                ) : (
                    <pre>{JSON.stringify(session, null, 2)}</pre>
                )}
            </div>
            <button
                onClick={handleGetToken}
                className="mt-4 rounded-lg bg-blue-600 px-6 py-3 text-white"
            >
                Test JWT Token
            </button>
            <button
                onClick={handleBackendTest}
                className="mt-4 rounded-lg bg-green-600 px-6 py-3 text-white"
            >
                Test Backend Authentication
            </button>
            <button
                onClick={() =>
                    signIn.social({
                        provider: "google",
                        callbackURL: "/",
                    })
                }
                className="mt-4 rounded-lg bg-red-500 px-6 py-3 text-white"
            >
                Continue with Google
            </button>
        </main>
    );
}
