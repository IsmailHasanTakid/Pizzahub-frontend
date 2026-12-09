"use client";

import { useEffect, useState } from "react";
import { authClient } from "@/lib/auth-client";
import UpgradeButton from "@/components/UpgradeButton";


type Subscription = { plan: "free" | "premium"; expiresAt: string | null };

export default function SubscriptionPage() {
    const [sub, setSub] = useState<Subscription | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const { data } = await authClient.token();
                if (!data?.token) throw new Error("Please sign in again");

                const res = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/api/subscription/me`,
                    { headers: { Authorization: `Bearer ${data.token}` } }
                );
                const result = await res.json();
                if (!res.ok) throw new Error(result.message || "Failed to load plan");

                setSub(result);
            } catch (e) {
                setError(e instanceof Error ? e.message : "Something went wrong");
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    if (loading) return <p>Loading...</p>;
    if (error) return <p>{error}</p>;

    return (
        <div>
            <h1>Subscription</h1>

            {sub?.plan === "premium" ? (
                <div>
                    <p>Current plan: Premium</p>
                    {sub.expiresAt && (
                        <p>Valid until: {new Date(sub.expiresAt).toLocaleDateString()}</p>
                    )}
                </div>
            ) : (
                <div>
                    <p>Current plan: Free (max 3 active menu items)</p>
                    <UpgradeButton />
                </div>
            )}
        </div>
    );
}