"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
    ArrowUpRight,
    BarChart3,
    Check,
    Crown,
    Store,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Matches the real plan rules of the platform
const FREE_FEATURES = [
    "Up to 3 active menu items",
    "Vendor dashboard",
    "Order management",
];

const PREMIUM_FEATURES = [
    "Unlimited active menu items",
    "Premium vendor badge",
    "Featured homepage placement",
    "Everything in Free",
];

export function VendorCTA() {
    const reduce = useReducedMotion();
    const { data: session, isPending } = useSession();

    const role = (session?.user as { role?: string } | undefined)?.role;

    // Customers and admins have no use for a vendor pitch
    if (!isPending && (role === "customer" || role === "admin")) return null;

    const isVendor = role === "vendor";

    const href = isVendor ? "/vendor/subscription" : "/sign-up";
    const label = isVendor ? "Manage Subscription" : "Become a Vendor";

    return (
        <section
            id="vendors"
            className="relative scroll-mt-20 overflow-hidden bg-white py-14 sm:py-20"
        >
            <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 32 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.8, ease: EASE }}
                    className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-orange-500 via-red-500 to-red-700 p-6 text-white shadow-[0_30px_80px_-30px_rgba(220,38,38,0.6)] sm:rounded-[36px] sm:p-10 lg:p-14"
                >
                    {/* Background decoration */}
                    <div className="pointer-events-none absolute inset-0 -z-10">
                        <motion.div
                            animate={reduce ? undefined : { x: [0, 40, 0], y: [0, 24, 0] }}
                            transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/15 blur-3xl"
                        />
                        <div className="absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-black/20 blur-3xl" />

                        {/* Dotted pattern */}
                        <div
                            className="absolute inset-0 opacity-[0.18]"
                            style={{
                                backgroundImage:
                                    "radial-gradient(#fff 1px, transparent 1px)",
                                backgroundSize: "22px 22px",
                                maskImage:
                                    "linear-gradient(to bottom right, black 0%, transparent 65%)",
                                WebkitMaskImage:
                                    "linear-gradient(to bottom right, black 0%, transparent 65%)",
                            }}
                        />

                        <Store
                            aria-hidden="true"
                            strokeWidth={1.1}
                            className="absolute -bottom-12 left-[40%] hidden h-64 w-64 -rotate-12 text-white/[0.06] lg:block"
                        />
                    </div>

                    <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_1fr] lg:gap-14">
                        {/* Left: pitch */}
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] ring-1 ring-white/25 backdrop-blur">
                                <Store size={12} />
                                For Restaurants
                            </span>

                            <h2 className="mt-3 text-balance text-2xl font-black leading-[1.2] tracking-tight sm:text-3xl lg:text-4xl">
                                Own a pizza shop? Grow it with PizzaHub.
                            </h2>

                            <p className="mt-3 max-w-md text-sm leading-7 text-white/85 sm:text-[15px]">
                                Publish your menu, receive orders from nearby customers and
                                manage everything from one simple dashboard.
                            </p>

                            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                                <Link
                                    href={href}
                                    className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-white px-7 py-3.5 text-sm font-bold text-red-700 shadow-xl shadow-black/15 transition-all duration-300 hover:-translate-y-1 focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
                                >
                                    <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-orange-200/60 transition-all duration-700 group-hover:left-[130%]" />
                                    <span className="relative">{label}</span>
                                    <ArrowUpRight
                                        size={17}
                                        className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                    />
                                </Link>

                                <Link
                                    href="/#how-it-works"
                                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-3.5 text-sm font-semibold backdrop-blur transition-all duration-300 hover:bg-white/20"
                                >
                                    <BarChart3 size={16} />
                                    See how it works
                                </Link>
                            </div>
                        </div>

                        {/* Right: plan comparison */}
                        <div className="grid gap-3 sm:grid-cols-2 sm:gap-4">
                            <PlanCard
                                name="Free"
                                tagline="Get started"
                                features={FREE_FEATURES}
                            />
                            <PlanCard
                                name="Premium"
                                tagline="Grow faster"
                                features={PREMIUM_FEATURES}
                                highlight
                            />
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
}

function PlanCard({
    name,
    tagline,
    features,
    highlight = false,
}: {
    name: string;
    tagline: string;
    features: string[];
    highlight?: boolean;
}) {
    return (
        <article
            className={`relative flex flex-col rounded-2xl p-5 backdrop-blur transition-transform duration-500 hover:-translate-y-1 ${highlight
                ? "bg-white text-stone-900 shadow-2xl shadow-black/20 ring-1 ring-white"
                : "bg-white/10 text-white ring-1 ring-white/25"
                }`}
        >
            {highlight && (
                <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-white shadow-lg">
                    <Crown size={11} />
                    Best value
                </span>
            )}

            <p
                className={`text-[10px] font-black uppercase tracking-[0.2em] ${highlight ? "text-orange-600" : "text-white/70"
                    }`}
            >
                {tagline}
            </p>

            <h3 className="mt-1 text-xl font-black tracking-tight">{name}</h3>

            {/* flex-1 keeps both plan cards the same height */}
            <ul className="mt-4 flex-1 space-y-2.5">
                {features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2.5 text-[13px] leading-5">
                        <span
                            className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full ${highlight
                                ? "bg-gradient-to-br from-orange-500 to-red-600 text-white"
                                : "bg-white/20 text-white"
                                }`}
                        >
                            <Check size={10} strokeWidth={3.5} />
                        </span>
                        <span className={highlight ? "text-stone-600" : "text-white/90"}>
                            {feature}
                        </span>
                    </li>
                ))}
            </ul>
        </article>
    );
}