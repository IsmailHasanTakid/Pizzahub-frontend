
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient, signOut, useSession } from "@/lib/auth-client";
import UpgradeButton from "@/components/UpgradeButton";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

import {
    LayoutDashboard,
    Pizza,
    ShoppingBag,
    Star,
    CreditCard,
    Settings,
    LogOut,
    Check,
    Crown,
    Zap,
    CalendarDays,
    ShieldCheck,
    RefreshCw,
    Loader2,
    ArrowUpRight,
    Store,
    Sparkles,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const menuItems = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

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

    const vendorName = session?.user?.name || "Pizza Vendor";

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

    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    const isPremium = sub?.plan === "premium";

    const formattedExpiry = sub?.expiresAt
        ? new Date(sub.expiresAt).toLocaleDateString("en-US", {
            year: "numeric",
            month: "long",
            day: "numeric",
        })
        : null;

    return (
        <div className="min-h-screen bg-[#faf9f6] text-stone-800">

            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">

                <div className="flex h-20 items-center gap-3 border-b border-stone-100 px-7">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                        <Pizza size={23} />
                    </div>

                    <div>
                        <h1 className="text-xl font-black tracking-tight">
                            Pizza<span className="text-orange-500">Hub</span>
                        </h1>
                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                            Vendor Portal
                        </p>
                    </div>
                </div>

                <div className="px-5 py-7">
                    <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                        Workspace
                    </p>

                    <nav className="space-y-1.5">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const active = item.href === "/vendor/subscription";

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active
                                        ? "bg-orange-500 text-white shadow-lg shadow-orange-200"
                                        : "text-stone-500 hover:bg-orange-50 hover:text-orange-600"
                                        }`}
                                >
                                    <Icon size={19} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-stone-100 p-5">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="lg:ml-64">

                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur-xl md:px-9">
                    <div>
                        <p className="text-xs font-medium text-stone-400">
                            Vendor Workspace
                        </p>
                        <h2 className="text-lg font-bold text-stone-800">
                            Subscription Plans
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-bold">
                                {vendorName}
                            </p>
                            <p className="text-xs text-stone-400">
                                Vendor Account
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                            {vendorName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="p-5 md:p-9">

                    {/* Page Heading */}
                    <section className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
                        <div>
                            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-50 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-orange-600">
                                <Crown size={14} />
                                Vendor Membership
                            </div>

                            <h1 className="text-2xl font-black tracking-tight text-stone-800 md:text-3xl">
                                Grow Your Business
                            </h1>

                            <p className="mt-2 max-w-xl text-sm leading-6 text-stone-500">
                                Choose a membership plan that fits your business
                                and unlock more opportunities with PizzaHub.
                            </p>
                        </div>

                        <button
                            onClick={loadSubscription}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-sm font-semibold text-stone-600 shadow-sm transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-50 md:self-auto"
                        >
                            <RefreshCw
                                size={16}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>
                    </section>

                    {/* Loading */}
                    {loading ? (
                        <div className="flex min-h-[350px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white">
                            <Loader2
                                size={34}
                                className="animate-spin text-orange-500"
                            />
                            <p className="mt-4 text-sm font-medium text-stone-500">
                                Loading subscription...
                            </p>
                        </div>
                    ) : error ? (
                        /* Error */
                        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-red-100 bg-white p-6 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
                                <RefreshCw size={25} />
                            </div>

                            <h3 className="mt-4 text-lg font-bold text-stone-800">
                                Unable to Load Subscription
                            </h3>

                            <p className="mt-2 text-sm text-red-500">
                                {error}
                            </p>

                            <button
                                onClick={loadSubscription}
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                <RefreshCw size={16} />
                                Try Again
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Current Plan */}
                            <section className="mb-9 overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-sm">

                                <div className={`h-2 ${isPremium
                                    ? "bg-gradient-to-r from-amber-400 via-orange-400 to-yellow-500"
                                    : "bg-gradient-to-r from-orange-300 to-orange-500"
                                    }`} />

                                <div className="flex flex-col justify-between gap-6 p-6 md:flex-row md:items-center md:p-8">

                                    <div className="flex items-center gap-5">
                                        <div className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl ${isPremium
                                            ? "bg-amber-100 text-amber-600"
                                            : "bg-orange-100 text-orange-600"
                                            }`}>
                                            {isPremium ? (
                                                <Crown size={31} />
                                            ) : (
                                                <Pizza size={31} />
                                            )}
                                        </div>

                                        <div>
                                            <p className="text-sm font-medium text-stone-400">
                                                Your Current Plan
                                            </p>

                                            <h2 className="mt-1 text-2xl font-black capitalize text-stone-800">
                                                {sub?.plan || "Free"} Plan
                                            </h2>

                                            <div className="mt-2 flex items-center gap-2">
                                                <span className={`h-2.5 w-2.5 rounded-full ${isPremium ? "bg-emerald-500" : "bg-orange-500"
                                                    }`} />

                                                <span className="text-sm font-semibold text-stone-500">
                                                    {isPremium
                                                        ? "Premium Active"
                                                        : "Free Membership"}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {isPremium && formattedExpiry && (
                                        <div className="flex items-center gap-3 rounded-2xl border border-amber-100 bg-amber-50 px-5 py-4">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                                                <CalendarDays size={22} />
                                            </div>

                                            <div>
                                                <p className="text-xs font-medium text-stone-500">
                                                    Valid Until
                                                </p>
                                                <p className="mt-1 font-bold text-stone-800">
                                                    {formattedExpiry}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {!isPremium && (
                                        <div className="rounded-xl bg-orange-50 px-5 py-4">
                                            <p className="text-xs font-semibold text-orange-600">
                                                CURRENT MEMBERSHIP
                                            </p>
                                            <p className="mt-1 text-lg font-black text-stone-800">
                                                Free Plan
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* Plan Section Heading */}
                            <section className="mb-7">
                                <div className="text-center">
                                    <h2 className="text-2xl font-black text-stone-800">
                                        Choose Your Plan
                                    </h2>
                                    <p className="mt-2 text-sm text-stone-500">
                                        Upgrade your business with more features.
                                    </p>
                                </div>
                            </section>

                            {/* Plan Cards */}
                            <section className="mb-9 grid grid-cols-1 gap-6 xl:grid-cols-2">

                                {/* Free Plan */}
                                <div className="flex flex-col rounded-3xl border border-stone-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-lg">

                                    <div className="mb-6 flex items-start justify-between">
                                        <div>
                                            <span className="inline-flex rounded-full bg-stone-100 px-3 py-1 text-xs font-bold uppercase tracking-wider text-stone-500">
                                                Starter
                                            </span>

                                            <h3 className="mt-4 text-2xl font-black text-stone-800">
                                                Free Plan
                                            </h3>

                                            <p className="mt-2 text-sm text-stone-500">
                                                Everything you need to get started.
                                            </p>
                                        </div>

                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-600">
                                            <Pizza size={25} />
                                        </div>
                                    </div>

                                    <div className="mb-7">
                                        <span className="text-4xl font-black text-stone-800">
                                            Free
                                        </span>
                                        <p className="mt-1 text-xs text-stone-400">
                                            Start selling on PizzaHub
                                        </p>
                                    </div>

                                    <div className="mb-8 flex-1 space-y-4">
                                        {freeFeatures.map((feature) => (
                                            <div
                                                key={feature}
                                                className="flex items-center gap-3"
                                            >
                                                <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                                                    <Check size={13} />
                                                </div>

                                                <span className="text-sm text-stone-600">
                                                    {feature}
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className={`flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold ${!isPremium
                                        ? "bg-orange-100 text-orange-700"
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
                                <div className="relative flex flex-col overflow-hidden rounded-3xl border border-stone-800 bg-[#211b18] p-7 text-white shadow-xl">

                                    <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-orange-500/20 blur-3xl" />
                                    <div className="pointer-events-none absolute -bottom-24 -left-20 h-56 w-56 rounded-full bg-amber-500/10 blur-3xl" />

                                    <div className="relative flex flex-1 flex-col">

                                        <div className="mb-6 flex items-start justify-between">
                                            <div>
                                                <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/30 bg-orange-500/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-orange-300">
                                                    <Sparkles size={13} />
                                                    Recommended
                                                </span>

                                                <h3 className="mt-4 text-2xl font-black">
                                                    Premium Plan
                                                </h3>

                                                <p className="mt-2 text-sm text-stone-400">
                                                    Take your pizza business to the next level.
                                                </p>
                                            </div>

                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-950/40">
                                                <Crown size={26} />
                                            </div>
                                        </div>

                                        <div className="mb-7">
                                            <span className="text-4xl font-black">
                                                Premium
                                            </span>

                                            <p className="mt-2 text-xs text-stone-400">
                                                Secure payment through Stripe Checkout
                                            </p>
                                        </div>

                                        <div className="mb-8 flex-1 space-y-4">
                                            {premiumFeatures.map((feature) => (
                                                <div
                                                    key={feature}
                                                    className="flex items-center gap-3"
                                                >
                                                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                                                        <Check size={13} />
                                                    </div>

                                                    <span className="text-sm text-stone-200">
                                                        {feature}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>

                                        {isPremium ? (
                                            <div className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/15 py-3.5 text-sm font-bold text-emerald-400">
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
                            <section className="overflow-hidden rounded-3xl border border-orange-200 bg-gradient-to-r from-orange-50 to-amber-50 p-6 md:p-8">

                                <div className="flex flex-col gap-5 md:flex-row md:items-center">

                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-orange-500 text-white shadow-lg shadow-orange-200">
                                        <Zap size={27} />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="text-lg font-black text-stone-800">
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
                                        <Link
                                            href="/vendor/subscription"
                                            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                                        >
                                            Explore Premium
                                            <ArrowUpRight size={17} />
                                        </Link>
                                    )}
                                </div>
                            </section>
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
