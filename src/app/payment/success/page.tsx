
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
    AlertCircle,
    ArrowRight,
    Check,
    CheckCircle2,
    Crown,
    Loader2,
    ShieldCheck,
    Sparkles,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";

const MENU_DRAFT_KEY = "pizzahub_pending_menu_item";

export default function PaymentSuccessPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id");

    const [status, setStatus] = useState<"checking" | "success" | "error">("checking");
    const [message, setMessage] = useState(
        "We're confirming your payment and activating your Premium benefits."
    );

    useEffect(() => {
        if (!sessionId) {
            setStatus("error");
            setMessage("We couldn't find your payment session.");
            return;
        }

        let active = true;
        let attempts = 0;
        let timeoutId: ReturnType<typeof setTimeout>;

        const verifyPayment = async () => {
            try {
                const tokenResult = await authClient.token();
                const token = tokenResult.data?.token;

                if (!token) {
                    throw new Error("Please sign in again to verify your payment.");
                }

                const apiUrl = process.env.NEXT_PUBLIC_API_URL;

                const response = await fetch(
                    `${apiUrl}/api/subscription/session/${sessionId}`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Unable to verify payment.");
                }

                if (!active) return;

                if (result.status === "paid") {
                    const subscriptionResponse = await fetch(
                        `${apiUrl}/api/subscription/me`,
                        { headers: { Authorization: `Bearer ${token}` } }
                    );

                    const subscriptionResult = await subscriptionResponse.json();

                    if (!active) return;

                    if (
                        subscriptionResponse.ok &&
                        subscriptionResult.plan === "premium"
                    ) {
                        setStatus("success");
                        setMessage(
                            "Your payment was successful. All Premium features are now unlocked!"
                        );
                        return;
                    }
                }

                attempts += 1;

                if (attempts >= 15) {
                    setStatus("error");
                    setMessage(
                        "Your payment is still being processed. Please check your subscription page shortly."
                    );
                    return;
                }

                timeoutId = setTimeout(verifyPayment, 2000);
            } catch (error) {
                if (!active) return;

                setStatus("error");
                setMessage(
                    error instanceof Error
                        ? error.message
                        : "Unable to verify your payment."
                );
            }
        };

        verifyPayment();

        return () => {
            active = false;
            clearTimeout(timeoutId);
        };
    }, [sessionId]);

    const handleContinue = () => {
        try {
            const draft = sessionStorage.getItem(MENU_DRAFT_KEY);
            const returnPath = draft ? JSON.parse(draft).returnPath : null;

            if (returnPath && returnPath.startsWith("/")) {
                router.push(returnPath);
            } else {
                router.push("/vendor/menu");
            }
        } catch {
            router.push("/vendor/menu");
        }
    };

    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f5faf6] px-4 py-12">
            {/* Background */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-green-200/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-32 h-96 w-96 rounded-full bg-emerald-200/30 blur-3xl" />

            <div className="relative w-full max-w-xl">
                {/* Brand */}
                <div className="mb-8 flex justify-center">
                    <div className="flex items-center gap-2.5">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-green-600 text-white shadow-lg shadow-green-600/20">
                            <Crown size={21} />
                        </div>
                        <span className="text-xl font-black tracking-tight text-stone-900">
                            PIZZA<span className="text-green-600">HUB</span>
                        </span>
                    </div>
                </div>

                {/* Main Card */}
                <div className="overflow-hidden rounded-[2rem] border border-green-100 bg-white shadow-[0_25px_80px_-25px_rgba(22,101,52,0.15)]">
                    {/* Header */}
                    <div className="relative overflow-hidden bg-gradient-to-br from-green-700 via-green-600 to-emerald-500 px-6 py-12 text-center text-white sm:px-12">
                        <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border border-white/10" />
                        <div className="pointer-events-none absolute -bottom-24 -left-12 h-64 w-64 rounded-full border border-white/10" />

                        {status === "checking" && (
                            <>
                                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/15">
                                    <Loader2 size={43} className="animate-spin text-white" />
                                </div>
                                <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-white/70">
                                    Payment Verification
                                </p>
                                <h1 className="text-3xl font-black sm:text-4xl">
                                    Almost There!
                                </h1>
                                <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-white/80">
                                    Please wait while we confirm your payment.
                                </p>
                            </>
                        )}

                        {status === "success" && (
                            <>
                                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/15 shadow-xl">
                                    <CheckCircle2 size={55} strokeWidth={1.8} />
                                    <div className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-full bg-green-200 text-green-900 shadow-lg">
                                        <Sparkles size={19} />
                                    </div>
                                </div>

                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-2 text-xs font-bold uppercase tracking-wider">
                                    <Crown size={15} />
                                    Premium Membership
                                </div>

                                <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
                                    Congratulations!
                                </h1>
                                <p className="mt-3 text-sm font-medium text-white/85">
                                    Your PizzaHub Premium journey starts now.
                                </p>
                            </>
                        )}

                        {status === "error" && (
                            <>
                                <div className="relative mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full border border-white/30 bg-white/15">
                                    <AlertCircle size={50} />
                                </div>
                                <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-white/70">
                                    Verification Update
                                </p>
                                <h1 className="text-3xl font-black sm:text-4xl">
                                    Payment Pending
                                </h1>
                                <p className="mt-3 text-sm text-white/80">
                                    We couldn't confirm your Premium activation yet.
                                </p>
                            </>
                        )}
                    </div>

                    {/* Content */}
                    <div className="px-6 py-9 sm:px-12 sm:py-10">
                        <p className="mx-auto max-w-md text-center text-sm leading-7 text-stone-500">
                            {message}
                        </p>

                        {status === "success" && (
                            <>
                                <div className="mt-8 rounded-2xl border border-green-100 bg-green-50/80 p-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-100 text-green-700">
                                            <ShieldCheck size={23} />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-sm font-bold text-green-900">
                                                Premium Successfully Activated
                                            </p>
                                            <p className="mt-1 text-xs text-green-700">
                                                Your account is now upgraded.
                                            </p>
                                        </div>
                                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-green-600 text-white">
                                            <Check size={16} />
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-7">
                                    <p className="mb-4 text-xs font-bold uppercase tracking-wider text-stone-400">
                                        What's unlocked for you
                                    </p>
                                    <div className="space-y-3">
                                        {[
                                            "Unlimited menu item listings",
                                            "More opportunities to showcase your food",
                                            "Premium vendor membership",
                                        ].map((benefit) => (
                                            <div key={benefit} className="flex items-center gap-3 text-sm text-stone-700">
                                                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                                                    <Check size={13} strokeWidth={3} />
                                                </div>
                                                {benefit}
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <button
                                    onClick={handleContinue}
                                    className="group mt-9 flex w-full items-center justify-center gap-3 rounded-xl bg-green-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition-all duration-300 hover:-translate-y-0.5 hover:bg-green-700 hover:shadow-xl"
                                >
                                    Continue Adding Item
                                    <ArrowRight size={19} className="transition-transform duration-300 group-hover:translate-x-1" />
                                </button>

                                <p className="mt-4 text-center text-xs text-stone-400">
                                    Your previous form details are saved.
                                </p>
                            </>
                        )}

                        {status === "checking" && (
                            <div className="mt-8">
                                <div className="h-2 overflow-hidden rounded-full bg-stone-100">
                                    <div className="h-full w-1/2 animate-pulse rounded-full bg-green-500" />
                                </div>
                                <p className="mt-4 text-center text-xs text-stone-400">
                                    Securely verifying your transaction...
                                </p>
                            </div>
                        )}

                        {status === "error" && (
                            <>
                                <div className="mt-7 rounded-xl border border-amber-100 bg-amber-50 p-4 text-center">
                                    <p className="text-sm font-semibold text-amber-900">
                                        Don't worry!
                                    </p>
                                    <p className="mt-1 text-xs leading-5 text-amber-700">
                                        Your transaction may still be processing. Check your subscription status before trying another payment.
                                    </p>
                                </div>

                                <button
                                    onClick={() => router.push("/vendor/subscription")}
                                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-6 py-4 text-sm font-bold text-white transition hover:bg-stone-800"
                                >
                                    Go to Subscription
                                    <ArrowRight size={18} />
                                </button>
                            </>
                        )}
                    </div>
                </div>

                <p className="mt-7 text-center text-xs text-stone-400">
                    <ShieldCheck size={13} className="mr-1 inline-block" />
                    Secure payment experience powered by Stripe
                </p>
            </div>
        </main>
    );
}
