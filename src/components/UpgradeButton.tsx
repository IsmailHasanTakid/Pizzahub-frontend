"use client";

import { useState } from "react";
import { toast } from "sonner";
import { authClient } from "@/lib/auth-client";

export default function UpgradeButton() {
    const [loading, setLoading] = useState(false);

    const handleUpgrade = async () => {
        try {
            setLoading(true);

            const { data } = await authClient.token();
            if (!data?.token) throw new Error("Please sign in again");

            const res = await fetch(
                `${process.env.NEXT_PUBLIC_API_URL}/api/subscription/checkout`,
                {
                    method: "POST",
                    headers: { Authorization: `Bearer ${data.token}` },
                }
            );

            const result = await res.json();
            if (!res.ok) throw new Error(result.message || "Checkout failed");

            window.location.href = result.url;
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Something went wrong");
            setLoading(false);
        }
    };

    return (
        <button onClick={handleUpgrade} disabled={loading}>
            {loading ? "Redirecting..." : "Upgrade to Premium"}
        </button>
    );
}