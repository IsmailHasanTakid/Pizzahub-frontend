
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
        <div className="w-full min-w-0 space-y-6 pb-8 sm:space-y-8 sm:pb-10">

            {/* Page Heading */}
            <section className="relative isolate min-w-0 overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-5 text-white shadow-xl shadow-indigo-950/10 sm:p-8 lg:p-10">

                <div className="pointer-events-none absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-blue-500/20 blur-[90px]" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 -z-10 h-64 w-64 rounded-full bg-cyan-400/10 blur-[90px]" />

                <div className="relative flex min-w-0 flex-col justify-between gap-6 md:flex-row md:items-end md:gap-7">

                    <div className="min-w-0 max-w-2xl">
                        <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-2 text-[9px] font-extrabold uppercase tracking-[1.5px] text-cyan-200 sm:px-3.5 sm:text-[10px] sm:tracking-[1.8px]">
                            <Crown size={14} className="shrink-0" />
                            Vendor Membership
                        </div>

                        <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Grow Your Business
                            <span className="mt-1 block bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-300 bg-clip-text text-transparent">
                                Without Limits.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:leading-7">
                            Choose a membership plan that fits your business
                            and unlock more opportunities with PizzaHub.
                        </p>
                    </div>

                    <button
                        onClick={loadSubscription}
                        disabled={loading}
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 self-start rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-md transition hover:border-cyan-300/40 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto md:self-auto"
                    >
                        <RefreshCw
                            size={16}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh Plan
                    </button>
                </div>

                <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-[11px] font-medium text-slate-400 sm:mt-9 sm:gap-x-6 sm:text-xs">
                    <span className="flex items-center gap-2">
                        <ShieldCheck size={15} className="shrink-0 text-emerald-400" />
                        Secure Payments
                    </span>

                    <span className="flex items-center gap-2">
                        <BadgeCheck size={15} className="shrink-0 text-cyan-400" />
                        Verified Membership
                    </span>

                    <span className="flex items-center gap-2">
                        <Rocket size={15} className="shrink-0 text-blue-400" />
                        Business Growth
                    </span>
                </div>

                <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-400" />
            </section>

            {/* Loading */}
            {loading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white px-5 text-center shadow-sm sm:min-h-[350px]">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                        <Loader2
                            size={32}
                            className="animate-spin text-indigo-500"
                        />
                    </div>

                    <p className="mt-5 text-sm font-bold text-slate-700">
                        Loading subscription...
                    </p>

                    <p className="mt-1 max-w-sm text-xs leading-5 text-slate-400">
                        Please wait while we retrieve your membership details.
                    </p>
                </div>
            ) : error ? (

                /* Error */
                <div className="flex min-h-[280px] flex-col items-center justify-center rounded-3xl border border-red-100 bg-white p-5 text-center shadow-sm sm:min-h-[300px] sm:p-6">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                        <RefreshCw size={27} />
                    </div>

                    <h3 className="mt-5 text-lg font-black text-slate-800 sm:text-xl">
                        Unable to Load Subscription
                    </h3>

                    <p className="mt-2 max-w-md break-words text-sm leading-6 text-red-500">
                        {error}
                    </p>

                    <button
                        onClick={loadSubscription}
                        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            ) : (
                <>
                    {/* Current Subscription */}
                    <section className="relative min-w-0 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">

                        <div className={`h-1.5 w-full ${isPremium
                            ? "bg-gradient-to-r from-amber-400 via-indigo-500 to-cyan-400"
                            : "bg-gradient-to-r from-blue-400 to-indigo-500"
                            }`} />

                        <div className="flex min-w-0 flex-col justify-between gap-5 p-4 sm:gap-6 sm:p-7 lg:flex-row lg:items-center lg:p-8">

                            <div className="flex min-w-0 items-center gap-3 sm:gap-5">
                                <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl sm:h-16 sm:w-16 ${isPremium
                                    ? "bg-gradient-to-br from-amber-100 to-indigo-100 text-indigo-600"
                                    : "bg-gradient-to-br from-blue-50 to-indigo-100 text-indigo-600"
                                    }`}>
                                    {isPremium ? (
                                        <Crown size={28} className="sm:h-[31px] sm:w-[31px]" />
                                    ) : (
                                        <Pizza size={28} className="sm:h-[31px] sm:w-[31px]" />
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[10px] font-extrabold uppercase tracking-[1.2px] text-slate-400 sm:text-[11px] sm:tracking-[1.5px]">
                                        Your Current Plan
                                    </p>

                                    <h2 className="mt-1 break-words text-2xl font-black capitalize tracking-tight text-slate-900 sm:text-3xl">
                                        {sub?.plan || "Free"} Plan
                                    </h2>

                                    <div className="mt-2 flex items-center gap-2">
                                        <span className={`h-2 w-2 shrink-0 rounded-full ${isPremium ? "bg-emerald-500" : "bg-indigo-500"
                                            }`} />

                                        <span className="text-xs font-bold text-slate-500">
                                            {isPremium
                                                ? "Premium Active"
                                                : "Free Membership"}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {isPremium && formattedExpiry ? (
                                <div className="flex min-w-0 items-center gap-4 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 to-blue-50 p-4 sm:min-w-[230px]">
                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                                        <CalendarDays size={23} />
                                    </div>

                                    <div className="min-w-0">
                                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                                            Valid Until
                                        </p>

                                        <p className="mt-1 break-words text-sm font-black text-slate-800">
                                            {formattedExpiry}
                                        </p>
                                    </div>
                                </div>
                            ) : (
                                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 px-5 py-4 sm:px-6">
                                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-500">
                                        Current Membership
                                    </p>

                                    <p className="mt-1 text-lg font-black text-slate-800">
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
                                <span className="h-1 w-7 rounded-full bg-indigo-500" />
                                <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-indigo-600">
                                    Membership Options
                                </p>
                            </div>

                            <h2 className="text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
                                Choose Your Plan
                            </h2>

                            <p className="mt-2 text-sm leading-6 text-slate-500">
                                Find the right plan to grow your pizza business.
                            </p>
                        </div>

                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
                            <ShieldCheck size={16} className="shrink-0 text-emerald-500" />
                            Secure Stripe Checkout
                        </div>
                    </section>

                    {/* Plan Cards */}
                    <section className="grid min-w-0 grid-cols-1 items-stretch gap-5 lg:grid-cols-2 lg:gap-6">

                        {/* Free Plan */}
                        <div className="group flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/5 sm:p-7 lg:p-8">

                            <div className="flex items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <span className="inline-flex rounded-full border border-slate-200 bg-slate-100 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                                        Starter
                                    </span>

                                    <h3 className="mt-4 text-2xl font-black text-slate-900">
                                        Free Plan
                                    </h3>

                                    <p className="mt-2 text-sm leading-6 text-slate-500">
                                        Everything you need to get started.
                                    </p>
                                </div>

                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-100 text-slate-600 transition group-hover:bg-indigo-50 group-hover:text-indigo-600 sm:h-14 sm:w-14">
                                    <Pizza size={27} />
                                </div>
                            </div>

                            <div className="my-6 border-b border-slate-100 pb-6 sm:my-7 sm:pb-7">
                                <span className="text-4xl font-black tracking-tight text-slate-900">
                                    Free
                                </span>

                                <p className="mt-2 text-xs font-medium text-slate-400">
                                    Start selling on PizzaHub
                                </p>
                            </div>

                            <div className="mb-7 flex-1 sm:mb-8">
                                <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[1.5px] text-slate-400">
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

                                            <span className="text-sm font-medium leading-6 text-slate-600">
                                                {feature}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-extrabold ${!isPremium
                                ? "border border-indigo-200 bg-indigo-50 text-indigo-700"
                                : "bg-slate-100 text-slate-500"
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
                            className="group relative flex min-w-0 flex-col overflow-hidden rounded-3xl border border-indigo-900/80 bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 p-5 text-white shadow-xl shadow-indigo-950/15 sm:p-7 lg:p-8"
                        >

                            {/* Background Effects */}
                            <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-[80px]" />
                            <div className="pointer-events-none absolute -bottom-24 -left-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-[80px]" />

                            <div className="relative flex flex-1 flex-col">

                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-wider text-cyan-200">
                                            <Sparkles size={13} />
                                            Recommended
                                        </span>

                                        <h3 className="mt-4 text-2xl font-black">
                                            Premium Plan
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-slate-300">
                                            Take your pizza business to the next level.
                                        </p>
                                    </div>

                                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-indigo-950/50 sm:h-14 sm:w-14">
                                        <Crown size={28} />
                                    </div>
                                </div>

                                <div className="my-6 border-b border-white/10 pb-6 sm:my-7 sm:pb-7">
                                    <span className="text-4xl font-black tracking-tight">
                                        Premium
                                    </span>

                                    <p className="mt-2 text-xs font-medium text-slate-400">
                                        Secure payment through Stripe Checkout
                                    </p>
                                </div>

                                <div className="mb-7 flex-1 sm:mb-8">
                                    <p className="mb-5 text-[10px] font-extrabold uppercase tracking-[1.5px] text-slate-400">
                                        Premium Benefits
                                    </p>

                                    <div className="space-y-4">
                                        {premiumFeatures.map((feature) => (
                                            <div
                                                key={feature}
                                                className="flex items-start gap-3"
                                            >
                                                <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
                                                    <Check size={14} strokeWidth={3} />
                                                </div>

                                                <span className="text-sm font-medium leading-6 text-slate-200">
                                                    {feature}
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {isPremium ? (
                                    <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 py-3.5 text-sm font-extrabold text-emerald-300">
                                        <ShieldCheck size={19} />
                                        Premium Activated
                                    </div>
                                ) : (
                                    <div className="w-full [&_button]:w-full">
                                        <UpgradeButton />
                                    </div>
                                )}
                            </div>

                            <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-400" />
                        </div>
                    </section>

                    {/* Benefits Banner */}
                    <section className="relative min-w-0 overflow-hidden rounded-3xl border border-indigo-100 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-5 sm:p-7 lg:p-8">

                        <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-indigo-200/40 blur-3xl" />

                        <div className="relative flex min-w-0 flex-col gap-5 md:flex-row md:items-center">

                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-200">
                                <TrendingUp size={27} />
                            </div>

                            <div className="min-w-0 flex-1">
                                <div className="mb-1 flex items-center gap-2">
                                    <Zap size={14} className="text-indigo-500" />
                                    <p className="text-[10px] font-extrabold uppercase tracking-[1.5px] text-indigo-600">
                                        Unlock Your Potential
                                    </p>
                                </div>

                                <h3 className="text-xl font-black text-slate-900">
                                    Grow Without Limits
                                </h3>

                                <p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600">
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
                                    className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 md:w-auto"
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
