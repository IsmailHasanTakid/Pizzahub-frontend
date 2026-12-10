
"use client";

import { useEffect, useState } from "react";
import { authClient, useSession } from "@/lib/auth-client";
import UpgradeButton from "@/components/UpgradeButton";
import { useRouter } from "next/navigation";

import {
    Check,
    Crown,
    Zap,
    CalendarDays,
    ShieldCheck,
    RefreshCw,
    Loader2,
    ArrowUpRight,
    Sparkles,
    Pizza,
    TrendingUp,
    BadgeCheck,
    Rocket,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type Subscription = {
    plan: "free" | "premium";
    expiresAt: string | null;
};

const premiumFeatures = [
    "Unlimited menu items",
    "Premium vendor badge",
    "Featured placement on homepage",
    "Complete order management",
    "All Free plan features",
];

const freeFeatures = [
    "Maximum 3 active menu items",
    "Basic vendor dashboard",
    "Customer order management",
    "Manage your menu items",
];

export default function SubscriptionPage() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    const [sub, setSub] = useState<Subscription | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadSubscription = async () => {
        try {
            setLoading(true);
            setError("");

            const { data, error: tokenError } = await authClient.token();

            if (tokenError || !data?.token) {
                throw new Error("Please sign in again.");
            }

            const res = await fetch(
                `${API_URL}/api/subscription/me`,
                {
                    headers: {
                        Authorization: `Bearer ${data.token}`,
                    },
                }
            );

            const result = await res.json();

            if (!res.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to load subscription."
                );
            }

            setSub(result);

        } catch (e) {
            setError(
                e instanceof Error
                    ? e.message
                    : "Something went wrong."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isPending) return;

        if (!session?.user) {
            setLoading(false);
            router.replace("/sign-in");
            return;
        }

        loadSubscription();
    }, [session?.user?.id, isPending]);

    const isPremium = sub?.plan === "premium";

    const formattedExpiry = sub?.expiresAt
        ? new Date(sub.expiresAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : null;

    return (
        <div className="w-full min-w-0 space-y-6 pb-6 sm:space-y-7 sm:pb-10">

            {/* Page Heading */}
            <section className="relative min-w-0 overflow-hidden rounded-2xl bg-[#201713] p-5 text-white shadow-xl shadow-orange-950/5 sm:rounded-3xl sm:p-8 lg:p-10">

                <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-orange-500/20 blur-[90px]" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-red-500/10 blur-[90px]" />

                <div className="relative flex min-w-0 flex-col justify-between gap-6 md:flex-row md:items-end md:gap-7">

                    <div className="min-w-0 max-w-2xl">
                        <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-2 text-[9px] font-extrabold uppercase tracking-[1.5px] text-orange-300 sm:px-3.5 sm:text-[10px] sm:tracking-[1.8px]">
                            <Crown size={14} className="shrink-0" />
                            Vendor Membership
                        </div>

                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                            Grow Your Business
                            <span className="mt-1 block bg-gradient-to-r from-orange-300 via-orange-400 to-amber-300 bg-clip-text text-transparent">
                                Without Limits.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-xl text-sm leading-6 text-stone-400 sm:leading-7">
                            Choose a membership plan that fits your business
                            and unlock more opportunities with PizzaHub.
                        </p>
                    </div>

                    <button
                        onClick={loadSubscription}
                        disabled={loading}
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:border-orange-400/40 hover:bg-orange-500/15 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto md:self-auto"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh Plan
                    </button>
                </div>

                <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-[11px] font-medium text-stone-400 sm:mt-9 sm:gap-x-6 sm:text-xs">
                    <span className="flex items-center gap-2">
                        <ShieldCheck size={15} className="shrink-0 text-emerald-400" />
                        Secure Payments
                    </span>

                    <span className="flex items-center gap-2">
                        <BadgeCheck size={15} className="shrink-0 text-orange-400" />
                        Verified Membership
                    </span>

                    <span className="flex items-center gap-2">
                        <Rocket size={15} className="shrink-0 text-amber-400" />
                        Business Growth
                    </span>
                </div>
            </section>

            {/* Loading */}
            {loading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white px-5 text-center shadow-sm sm:min-h-[350px] sm:rounded-3xl">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
                        <Loader2
                            size={32}
                            className="animate-spin text-orange-500"
                        />
                    </div>

                    <p className="mt-5 text-sm font-bold text-stone-700">
                        Loading subscription...
                    </p>

                    <p className="mt-1 max-w-sm text-xs leading-5 text-stone-400">
                        Please wait while we retrieve your membership details.
                    </p>
                </div>
            ) : error ? (

                /* Error */
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-5 text-center shadow-sm sm:min-h-[300px] sm:rounded-3xl sm:p-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                        <RefreshCw size={27} />
                    </div>

                    <h3 className="mt-5 text-lg font-black text-stone-800 sm:text-xl">
                        Unable to Load Subscription
                    </h3>

                    <p className="mt-2 max-w-md break-words text-sm leading-6 text-red-500">
                        {error}
                    </p>

                    <button
                        onClick={loadSubscription}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            ) : (
                <>
                    {/* Current Subscription */}
                    <section className="relative min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:rounded-3xl">

                        <div className={`h-1.5 w-full ${isPremium
                            ? "bg-gradient-to-r from-amber-400 via-orange-500 to-yellow-400"
                            : "bg-gradient-to-r from-orange-300 to-red-500"
                            }`} />

                        <div className="flex min-w-0 flex-col justify-between gap-5 p-4 sm:gap-6 sm:p-8 lg:flex-row lg:items-center">

                            <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-xl sm:h-16 sm:w-16 sm:rounded-2xl ${isPremium
                                    ? "bg-gradient-to-br from-amber-100 to-orange-100 text-orange-600"
                                    : "bg-gradient-to-br from-orange-50 to-red-50 text-orange-600"
                                    }`}>
                                    {isPremium ? (
                                        <Crown size={28} className="sm:h-[31px] sm:w-[31px]" />
                                    ) : (
                                        <Pizza size={28} className="sm:h-[31px] sm:w-[31px]" />
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-stone-400 sm:text-[11px] sm:tracking-[1.5px]">
                                        Your Current Plan
                                    </p>

                                    <h2 className="mt-1 break-words text-2xl font-black capitalize tracking-tight text-stone-900 sm:text-3xl">
                                        {sub?.plan || "Free"} Plan
                                    </h2>

                                    <div className="mt-2 flex items-center gap-2">
                                        <span className={`h-2 w-2 shrink-0 rounded-full ${isPremium ? "bg-emerald-500" : "bg-orange-500"
                                            }`} />

                                        <span className="text-xs font-bold text-stone-500">
                                            {isPremium
                                                ? "Premium Active"
                                                : "Free Membership"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {isPremium && formattedExpiry ? (
                                <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-amber-100 bg-gradient-to-r from-amber-50 to-orange-50 p-4 sm:min-w-[230px]">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                                        <CalendarDays size={23} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                                            Valid Until
                                        </p>

                                        <p className="mt-1 break-words text-sm font-black text-stone-800">
                                            {formattedExpiry}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-orange-100 bg-orange-50/70 px-5 py-4 sm:px-6">
                                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-orange-500">
                                        Current Membership
                                    </p>

                                    <p className="mt-1 text-lg font-black text-stone-800">
                                        Free Plan
                                    </p>
                                </div>
                            )}
                        </div>
                    </section>

                    {/* Plan Section Heading */}
                    <section className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div className="min-w-0">
                            <div className="mb-2 flex items-center gap-2">
                                <span className="h-1 w-7 rounded-full bg-orange-500" />
                                <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-orange-600">
                                    Membership Options
                                </p>
                            </div>

                            <h2 className="text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
                                Choose Your Plan
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-stone-500">
                                Find the right plan to grow your pizza business.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-semibold text-stone-400">
                            <ShieldCheck size={16} className="shrink-0 text-emerald-500" />
                            Secure Stripe Checkout
                        </div>
                    </section>

                    {/* Plan Cards */}
                    <section className="grid min-w-0 grid-cols-1 gap-4 sm:gap-5 xl:grid-cols-2">

                        {/* Free Plan */}
                        <div className="group flex min-w-0 flex-col rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-stone-300 hover:shadow-xl sm:rounded-3xl sm:p-8">

                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="inline-flex rounded-full bg-stone-100 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-stone-500">
                                        Starter
                                    </span>

                                    <h3 className="mt-4 text-2xl font-black text-stone-900">
                                        Free Plan
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-stone-500">
                                        Everything you need to get started.
                                    </p>
                                </div>

                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-stone-600 transition group-hover:bg-orange-50 group-hover:text-orange-500 sm:h-14 sm:w-14 sm:rounded-2xl">
                                    <Pizza size={27} />
                                </div>
                            </div>

                            <div className="my-6 border-b border-stone-100 pb-6 sm:my-7 sm:pb-7">
                                <span className="text-4xl font-black tracking-tight text-stone-900">
                                    Free
                                </span>

                                <p className="mt-2 text-xs font-medium text-stone-400">
                                    Start selling on PizzaHub
                                </p>
                            </div>

                            <div className="mb-7 flex-1 sm:mb-8">
                                <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[1.5px] text-stone-400">
                                    What's Included
                                </p>

                                <div className="space-y-4">
                                    {freeFeatures.map((feature) => (
                                        <div
                                            key={feature}
                                            className="flex items-start gap-3"
                                        >
                                            <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                                <Check size={14} strokeWidth={3} />
                                            </div>

                                            <span className="text-sm leading-6 font-medium text-stone-600">
                                                {feature}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold ${!isPremium
                                ? "border border-orange-200 bg-orange-50 text-orange-700"
                                : "bg-stone-100 text-stone-500"
                                }`}>
                                {!isPremium ? (
                                    <>
                                        <Check size={17} />
                                        Your Current Plan
                                    </>
                                ) : (
                                    "Free Plan"
                                )}
                            </div>
                        </div>

                        {/* Premium Plan */}
                        <div
                            id="premium-plan"
                            className="relative flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#3d2b21] bg-[#211b18] p-5 text-white shadow-xl shadow-orange-950/10 sm:rounded-3xl sm:p-8"
                        >

                            {/* Background Effects */}
                            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/20 blur-[80px]" />
                            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-amber-500/10 blur-[80px]" />

                            <div className="relative flex flex-1 flex-col">

                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-orange-300">
                                            <Sparkles size={13} />
                                            Recommended
                                        </span>

                                        <h3 className="mt-4 text-2xl font-black">
                                            Premium Plan
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-stone-400">
                                            Take your pizza business to the next level.
                                        </p>
                                    </div>

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-lg shadow-orange-950/50 sm:h-14 sm:w-14 sm:rounded-2xl">
                                        <Crown size={28} />
                                    </div>
                                </div>

                                <div className="my-6 border-b border-white/10 pb-6 sm:my-7 sm:pb-7">
                                    <span className="text-4xl font-black tracking-tight">
                                        Premium
                                    </span>

                                    <p className="mt-2 text-xs font-medium text-stone-400">
                                        Secure payment through Stripe Checkout
                                    </p>
                                </div>

                                <div className="mb-7 flex-1 sm:mb-8">
                                    <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[1.5px] text-stone-500">
                                        Premium Benefits
                                    </p>

                                    <div className="space-y-4">
                                        {premiumFeatures.map((feature) => (
                                            <div
                                                key={feature}
                                                className="flex items-start gap-3"
                                            >
                                                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                                                    <Check size={14} strokeWidth={3} />
                                                </div>

                                                <span className="text-sm leading-6 font-medium text-stone-200">
                                                    {feature}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {isPremium ? (
                                    <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 py-3.5 text-sm font-extrabold text-emerald-400">
                                        <ShieldCheck size={19} />
                                        Premium Activated
                                    </div>
                                ) : (
                                    <div className="w-full [&_button]:w-full">
                                        <UpgradeButton />
                                    </div>
                                )}
                            </div>
                        </div>
                    </section>

                    {/* Benefits Banner */}
                    <section className="relative min-w-0 overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-5 sm:rounded-3xl sm:p-8">

                        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-orange-200/40 blur-3xl" />

                        <div className="relative flex min-w-0 flex-col gap-5 md:flex-row md:items-center">

                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200">
                                <TrendingUp size={27} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="mb-1 flex items-center gap-2">
                                    <Zap size={14} className="text-orange-500" />
                                    <p className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-orange-600">
                                        Unlock Your Potential
                                    </p>
                                </div>

                                <h3 className="text-xl font-black text-stone-900">
                                    Grow Without Limits
                                </h3>

                                <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
                                    Premium vendors can publish unlimited
                                    menu items, receive a Premium badge,
                                    and get featured placement on the
                                    PizzaHub homepage. Premium access is
                                    activated only after successful payment
                                    verification.
                                </p>
                            </div>

                            {!isPremium && (
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        document.getElementById("premium-plan")?.scrollIntoView({
                                            behavior: "smooth",
                                            block: "center",
                                        });
                                    }}
                                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600 md:w-auto"
                                >
                                    Explore Premium
                                    <ArrowUpRight size={17} />
                                </a>
                            )}
                        </div>
                    </section>
                </>
            )}
        </div>
    );
}
