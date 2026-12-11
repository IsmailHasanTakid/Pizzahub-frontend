"use client";

import Link from "next/link";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
    ArrowUpRight,
    BadgeCheck,
    Check,
    Heart,
    Lock,
    MapPin,
    Route,
    Search,
    ShieldCheck,
    Sparkles,
    type LucideIcon,
} from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Parent container staggers its children
const grid: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.09 } },
};

// Each card fades in while sliding up
const card: Variants = {
    hidden: { opacity: 0, y: 32 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

type Benefit = {
    title: string;
    description: string;
    icon: LucideIcon;
};

// Small cards (every benefit matches a real feature of the platform)
const BENEFITS: Benefit[] = [
    {
        title: "Local Restaurants",
        description:
            "Order from real pizza shops in your area, each with its own profile and location.",
        icon: MapPin,
    },
    {
        title: "Live Order Tracking",
        description:
            "Follow your order from pending to accepted, and cancel while it is still pending.",
        icon: Route,
    },
    {
        title: "Smart Search & Filters",
        description:
            "Find the perfect pizza by name, category or location, and sort by price.",
        icon: Search,
    },
    {
        title: "Favorites & Reviews",
        description:
            "Save the pizzas you love and read honest ratings from other customers.",
        icon: Heart,
    },
];

export function WhyChoose() {
    const reduce = useReducedMotion();

    return (
        <section
            id="why-choose"
            className="relative scroll-mt-20 overflow-hidden bg-white py-14 sm:py-20"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-orange-100/70 blur-3xl" />
                <div className="absolute -right-24 bottom-10 h-80 w-80 rounded-full bg-red-100/60 blur-3xl" />

                {/* Dotted grid that fades out toward the edges */}
                <div
                    className="absolute inset-0 opacity-[0.5]"
                    style={{
                        backgroundImage: "radial-gradient(#f9731626 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                        maskImage:
                            "radial-gradient(ellipse at center, black 30%, transparent 78%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at center, black 30%, transparent 78%)",
                    }}
                />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
                {/* ───────── Heading (same style as the other sections) ───────── */}
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="mx-auto flex max-w-xl flex-col items-center text-center"
                >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-orange-600">
                        <Sparkles size={12} />
                        Why Us
                    </span>

                    <h2 className="mt-3 text-balance text-2xl font-black leading-[1.2] tracking-tight text-stone-900 sm:text-3xl lg:text-4xl">
                        Why Choose{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                            PizzaHub
                        </span>
                        ?
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-[15px]">
                        Everything you need to discover, order and enjoy great pizza.
                    </p>
                </motion.div>

                {/* ───────── Bento grid ───────── */}
                <motion.ul
                    variants={grid}
                    initial={reduce ? false : "hidden"}
                    whileInView="show"
                    viewport={{ once: true, margin: "-60px" }}
                    className="mt-8 grid grid-cols-1 gap-4 sm:mt-12 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3"
                >
                    {/* Featured card (spans two columns on desktop) */}
                    <motion.li variants={card} className="flex min-w-0 sm:col-span-2">
                        <article className="group relative flex w-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-orange-500 via-red-500 to-red-700 p-6 text-white shadow-[0_24px_60px_-20px_rgba(220,38,38,0.55)] sm:p-8">
                            {/* Decorations */}
                            <div className="pointer-events-none absolute -right-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
                            <BadgeCheck
                                aria-hidden="true"
                                strokeWidth={1.2}
                                className="pointer-events-none absolute -bottom-10 -right-8 h-52 w-52 -rotate-12 text-white/10 transition-transform duration-700 group-hover:-rotate-6 group-hover:scale-110"
                            />

                            <span className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 ring-1 ring-white/30 backdrop-blur">
                                <BadgeCheck size={28} />
                            </span>

                            <h3 className="relative mt-5 text-2xl font-black tracking-tight sm:text-3xl">
                                Admin-Reviewed Menus
                            </h3>

                            <p className="relative mt-2 max-w-md text-sm leading-6 text-white/85 sm:text-[15px] sm:leading-7">
                                Every menu item is checked by our admins before it appears
                                on the site, so what you browse is always approved and ready
                                to order.
                            </p>

                            {/* Mini checklist */}
                            <ul className="relative mt-6 flex flex-wrap gap-2">
                                {["Reviewed by admins", "Only approved items", "Hidden when inactive"].map(
                                    (label) => (
                                        <li
                                            key={label}
                                            className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5 text-[11px] font-bold ring-1 ring-white/25 backdrop-blur"
                                        >
                                            <Check size={12} strokeWidth={3} />
                                            {label}
                                        </li>
                                    )
                                )}
                            </ul>
                        </article>
                    </motion.li>

                    {/* Four small cards */}
                    {BENEFITS.map((benefit, index) => (
                        <motion.li
                            key={benefit.title}
                            variants={card}
                            className="flex min-w-0"
                        >
                            <BenefitCard benefit={benefit} index={index} />
                        </motion.li>
                    ))}

                    {/* Full-width banner card */}
                    <motion.li variants={card} className="flex min-w-0 sm:col-span-2 lg:col-span-3">
                        <article className="group relative flex w-full flex-col gap-5 overflow-hidden rounded-3xl bg-[#171311] p-6 text-white shadow-[0_24px_60px_-24px_rgba(0,0,0,0.6)] sm:p-8 md:flex-row md:items-center md:justify-between">
                            {/* Decorations */}
                            <div className="pointer-events-none absolute -left-10 top-0 h-48 w-48 rounded-full bg-orange-500/20 blur-3xl" />
                            <Lock
                                aria-hidden="true"
                                strokeWidth={1.2}
                                className="pointer-events-none absolute -right-6 -top-8 h-44 w-44 rotate-12 text-white/[0.05] transition-transform duration-700 group-hover:rotate-6 group-hover:scale-110"
                            />

                            <div className="relative flex items-start gap-4 sm:items-center sm:gap-5">
                                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 shadow-lg shadow-orange-500/30">
                                    <ShieldCheck size={26} />
                                </span>

                                <div className="min-w-0">
                                    <h3 className="text-xl font-black tracking-tight sm:text-2xl">
                                        Secure Accounts
                                    </h3>
                                    <p className="mt-1.5 max-w-xl text-sm leading-6 text-stone-400">
                                        Sign in with email or Google. Every role gets its own
                                        protected dashboard, and your account is verified on
                                        the server for every request.
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/sign-up"
                                className="group/btn relative inline-flex w-full shrink-0 items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-[0_10px_30px_-8px_rgba(234,88,12,0.6)] transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40 md:w-auto"
                            >
                                <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover/btn:left-[130%]" />
                                <span className="relative">Create a free account</span>
                                <ArrowUpRight
                                    size={17}
                                    className="relative transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5"
                                />
                            </Link>
                        </article>
                    </motion.li>
                </motion.ul>
            </div>
        </section>
    );
}

/* ═════════════════════════════════════════════════════════
   Small benefit card (all four stay the same height)
   ═════════════════════════════════════════════════════════ */
function BenefitCard({ benefit, index }: { benefit: Benefit; index: number }) {
    const Icon = benefit.icon;

    return (
        <article className="group relative flex w-full flex-col overflow-hidden rounded-3xl border border-orange-100 bg-gradient-to-br from-orange-50/80 via-white to-white p-6 shadow-[0_10px_30px_-16px_rgba(124,45,18,0.25)] transition-all duration-500 hover:-translate-y-1.5 hover:border-orange-200 hover:shadow-[0_30px_60px_-22px_rgba(124,45,18,0.35)] sm:p-7">
            {/* Watermark icon */}
            <Icon
                aria-hidden="true"
                strokeWidth={1.3}
                className="pointer-events-none absolute -bottom-6 -right-5 h-28 w-28 -rotate-12 text-orange-500 opacity-[0.07] transition-all duration-500 group-hover:-rotate-6 group-hover:scale-110 group-hover:opacity-[0.14]"
            />

            <div className="relative flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-300/50 transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110">
                    <Icon size={22} strokeWidth={2.2} />
                </span>

                <span
                    aria-hidden="true"
                    className="select-none text-xs font-black tracking-widest text-stone-300"
                >
                    {String(index + 2).padStart(2, "0")}
                </span>
            </div>

            <h3 className="relative mt-5 text-lg font-black tracking-tight text-stone-900">
                {benefit.title}
            </h3>

            {/* flex-1 keeps every card the same height */}
            <p className="relative mt-2 flex-1 text-sm leading-6 text-stone-500">
                {benefit.description}
            </p>

            {/* Bottom accent line that grows on hover */}
            <span className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r from-orange-500 to-red-600 transition-transform duration-500 group-hover:scale-x-100" />
        </article>
    );
}