"use client";

import { useRef } from "react";
import Link from "next/link";
import {
    motion,
    useInView,
    useReducedMotion,
    useScroll,
    useSpring,
    type Variants,
} from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
    CalendarDays,
    Check,
    Clock,
    MapPin,
    PackageCheck,
    Pizza,
    Route,
    Search,
    ShoppingBag,
    Star,
    type LucideIcon,
} from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Step = {
    title: string;
    description: string;
    icon: LucideIcon;
    chips: string[]; // Small tags that mirror real platform features
};

// Every step matches a real feature of the platform
const STEPS: Step[] = [
    {
        title: "Browse the Menu",
        description:
            "Explore local pizza shops and search by name, category or location. Premium restaurants are featured first.",
        icon: Search,
        chips: ["Search", "Categories", "Location"],
    },
    {
        title: "Place Your Order",
        description:
            "Choose a delivery date, add your address and leave a note for the kitchen. Takes less than a minute.",
        icon: ShoppingBag,
        chips: ["Delivery date", "Address", "Notes"],
    },
    {
        title: "Track the Status",
        description:
            "Follow your order from pending to accepted. Changed your mind? Cancel while it is still pending.",
        icon: Route,
        chips: ["Pending", "Accepted", "Cancel"],
    },
    {
        title: "Enjoy & Review",
        description:
            "Dig into a hot, fresh pizza, then share a rating to help other customers choose.",
        icon: PackageCheck,
        chips: ["Fresh", "Ratings"],
    },
];

const stagger: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
};

const rise: Variants = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function HowItWorks() {
    const reduce = useReducedMotion();
    const listRef = useRef<HTMLOListElement>(null);

    // The glowing line fills up as the list scrolls through the viewport
    const { scrollYProgress } = useScroll({
        target: listRef,
        offset: ["start 65%", "end 60%"],
    });
    const fill = useSpring(scrollYProgress, {
        stiffness: 90,
        damping: 22,
        mass: 0.4,
    });

    return (
        <section
            id="how-it-works"
            className="relative isolate scroll-mt-20 overflow-hidden bg-[#110d0b] py-16 text-white sm:py-24"
        >
            {/* ───────── Background ───────── */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <motion.div
                    animate={reduce ? undefined : { x: [0, 50, 0], y: [0, 30, 0] }}
                    transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -left-40 top-10 h-[26rem] w-[26rem] rounded-full bg-red-700/25 blur-[130px]"
                />
                <motion.div
                    animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -40, 0] }}
                    transition={{ duration: 24, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-40 bottom-0 h-[30rem] w-[30rem] rounded-full bg-orange-500/20 blur-[140px]"
                />

                {/* Grid that fades out toward the edges */}
                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage:
                            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
                        backgroundSize: "64px 64px",
                        maskImage:
                            "radial-gradient(ellipse at center, black 25%, transparent 75%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at center, black 25%, transparent 75%)",
                    }}
                />

                <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
            </div>

            <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-8 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16 lg:px-10">
                {/* ───────── Left: sticky heading ───────── */}
                <motion.div
                    variants={stagger}
                    initial={reduce ? false : "hidden"}
                    whileInView="show"
                    viewport={{ once: true, margin: "-80px" }}
                    className="self-start lg:sticky lg:top-28"
                >
                    <motion.span
                        variants={rise}
                        className="inline-flex items-center gap-1.5 rounded-full border border-orange-400/25 bg-orange-400/10 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-orange-300"
                    >
                        <Pizza size={12} />
                        Simple Steps
                    </motion.span>

                    <motion.h2
                        variants={rise}
                        className="mt-3 text-balance text-2xl font-black leading-[1.2] tracking-tight text-white sm:text-3xl lg:text-4xl"
                    >
                        How{" "}
                        <span className="bg-gradient-to-r from-orange-400 to-red-500 bg-clip-text text-transparent">
                            PizzaHub
                        </span>{" "}
                        Works
                    </motion.h2>

                    <motion.p
                        variants={rise}
                        className="mt-3 max-w-md text-sm leading-7 text-stone-400 sm:text-[15px]"
                    >
                        From the first craving to the last slice, ordering takes just four
                        easy steps.
                    </motion.p>

                    <motion.div variants={rise} className="mt-7 flex flex-col gap-3 sm:flex-row lg:flex-col xl:flex-row">
                        <Link
                            href="/menu"
                            className="group relative inline-flex items-center justify-center gap-2.5 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 px-7 py-4 text-sm font-bold text-white shadow-[0_12px_36px_-10px_rgba(234,88,12,0.6)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_46px_-10px_rgba(234,88,12,0.75)] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                        >
                            <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                            <span className="relative">Start Ordering</span>
                            <ArrowUpRight
                                size={18}
                                className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                            />
                        </Link>

                        <Link
                            href="/sign-up"
                            className="group inline-flex items-center justify-center gap-2 rounded-2xl border border-white/15 bg-white/[0.03] px-6 py-4 text-sm font-semibold text-stone-200 backdrop-blur transition-all duration-300 hover:border-orange-400/50 hover:bg-white/[0.07]"
                        >
                            Own a pizza shop?
                            <ArrowRight
                                size={16}
                                className="transition-transform duration-300 group-hover:translate-x-1"
                            />
                        </Link>
                    </motion.div>
                </motion.div>

                {/* ───────── Right: timeline ───────── */}
                <div className="relative">
                    {/* Track line, centered under the step nodes */}
                    <div
                        aria-hidden="true"
                        className="absolute bottom-5 left-5 top-5 w-px -translate-x-1/2 bg-white/10 sm:left-7"
                    >
                        {/* Glowing fill that grows while scrolling */}
                        <motion.div
                            style={{ scaleY: reduce ? 1 : fill, originY: 0 }}
                            className="h-full w-full bg-gradient-to-b from-orange-400 via-orange-500 to-red-600 shadow-[0_0_14px_rgba(249,115,22,0.8)]"
                        />
                    </div>

                    <ol ref={listRef} className="space-y-6 sm:space-y-8">
                        {STEPS.map((step, index) => (
                            <StepItem
                                key={step.title}
                                step={step}
                                index={index}
                                reduce={Boolean(reduce)}
                            />
                        ))}
                    </ol>
                </div>
            </div>
        </section>
    );
}

/* ═════════════════════════════════════════════════════════
   Single timeline step: the node lights up when it reaches
   the middle of the screen
   ═════════════════════════════════════════════════════════ */
function StepItem({
    step,
    index,
    reduce,
}: {
    step: Step;
    index: number;
    reduce: boolean;
}) {
    const ref = useRef<HTMLLIElement>(null);
    const Icon = step.icon;

    // Active while the step sits in the middle band of the screen
    const active = useInView(ref, { margin: "-42% 0px -42% 0px" });

    return (
        <motion.li
            ref={ref}
            initial={reduce ? false : { opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.8, ease: EASE }}
            className="relative pl-14 sm:pl-20"
        >
            {/* Node */}
            <span
                className={`absolute left-0 top-0 z-10 flex h-10 w-10 items-center justify-center rounded-xl border transition-all duration-500 sm:h-14 sm:w-14 sm:rounded-2xl ${active
                    ? "border-transparent bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-[0_0_30px_rgba(249,115,22,0.55)]"
                    : "border-white/15 bg-[#1c1613] text-stone-400"
                    }`}
            >
                <Icon className="h-[18px] w-[18px] sm:h-6 sm:w-6" strokeWidth={2.1} />
            </span>

            {/* Card */}
            <div
                className={`group relative overflow-hidden rounded-3xl border p-5 backdrop-blur transition-all duration-500 sm:p-7 ${active
                    ? "border-orange-400/40 bg-white/[0.07] shadow-[0_30px_70px_-30px_rgba(249,115,22,0.45)]"
                    : "border-white/10 bg-white/[0.035] hover:border-white/20"
                    }`}
            >
                {/* Big faded number */}
                <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-1 -top-4 select-none text-[6.5rem] font-black leading-none transition-colors duration-500 sm:text-[8rem] ${active ? "text-orange-400/15" : "text-white/[0.04]"
                        }`}
                >
                    {String(index + 1).padStart(2, "0")}
                </span>

                <p
                    className={`relative text-[10px] font-black uppercase tracking-[0.22em] transition-colors duration-500 ${active ? "text-orange-300" : "text-stone-500"
                        }`}
                >
                    Step {index + 1}
                </p>

                <h3 className="relative mt-1.5 text-xl font-black tracking-tight text-white sm:text-2xl">
                    {step.title}
                </h3>

                <p className="relative mt-2 max-w-lg text-sm leading-6 text-stone-400 sm:text-[15px] sm:leading-7">
                    {step.description}
                </p>

                {/* Mini UI illustration */}
                <div
                    aria-hidden="true"
                    className="relative mt-5 rounded-2xl border border-white/10 bg-black/30 p-3.5 sm:p-4"
                >
                    <StepPreview index={index} active={active} />
                </div>

                {/* Chips */}
                <div className="relative mt-4 flex flex-wrap gap-1.5">
                    {step.chips.map((chip) => (
                        <span
                            key={chip}
                            className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-stone-300"
                        >
                            {chip}
                        </span>
                    ))}
                </div>

                {/* Bottom accent line */}
                <span
                    className={`absolute inset-x-0 bottom-0 h-0.5 origin-left bg-gradient-to-r from-orange-500 to-red-600 transition-transform duration-700 ${active ? "scale-x-100" : "scale-x-0"
                        }`}
                />
            </div>
        </motion.li>
    );
}

/* ─────────────── Decorative mini previews (no fake data) ─────────────── */
function StepPreview({ index, active }: { index: number; active: boolean }) {
    // Step 1: search bar and category pills
    if (index === 0) {
        return (
            <div className="space-y-3">
                <div className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5">
                    <Search className="h-4 w-4 text-orange-400" />
                    <span className="text-xs font-medium text-stone-400">
                        Search pizzas, sides, drinks...
                    </span>
                    {active && (
                        <motion.span
                            animate={{ opacity: [1, 0, 1] }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="h-4 w-px bg-orange-400"
                        />
                    )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                    {["Classic", "Vegetarian", "Meat Lovers"].map((label, i) => (
                        <span
                            key={label}
                            className={`rounded-full px-3 py-1 text-[10px] font-bold ${i === 0
                                ? "bg-gradient-to-r from-orange-500 to-red-600 text-white"
                                : "border border-white/10 text-stone-400"
                                }`}
                        >
                            {label}
                        </span>
                    ))}
                </div>
            </div>
        );
    }

    // Step 2: order form skeleton
    if (index === 1) {
        return (
            <div className="space-y-2">
                {[
                    { icon: CalendarDays, label: "Delivery date" },
                    { icon: MapPin, label: "Delivery address" },
                ].map(({ icon: RowIcon, label }) => (
                    <div
                        key={label}
                        className="flex items-center gap-2.5 rounded-xl border border-white/10 bg-white/[0.05] px-3.5 py-2.5"
                    >
                        <RowIcon className="h-4 w-4 text-orange-400" />
                        <span className="text-xs font-medium text-stone-400">{label}</span>
                    </div>
                ))}

                <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-4 py-2.5">
                    <span className="text-xs font-bold text-white">Place order</span>
                    <ArrowRight className="h-4 w-4 text-white" />
                </div>
            </div>
        );
    }

    // Step 3: status progress
    if (index === 2) {
        return (
            <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 px-3 py-1.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/30">
                    <Clock className="h-3.5 w-3.5" />
                    Pending
                </span>

                <span className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-white/10">
                    {active && (
                        <motion.span
                            initial={{ x: "-100%" }}
                            animate={{ x: "100%" }}
                            transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                            className="absolute inset-0 bg-gradient-to-r from-transparent via-orange-400 to-transparent"
                        />
                    )}
                </span>

                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-3 py-1.5 text-[11px] font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                    <Check className="h-3.5 w-3.5" />
                    Accepted
                </span>
            </div>
        );
    }

    // Step 4: rating stars
    return (
        <div className="flex items-center justify-between gap-3">
            <div className="flex gap-1">
                {[0, 1, 2, 3, 4].map((i) => (
                    <motion.span
                        key={i}
                        animate={active ? { scale: [1, 1.25, 1] } : { scale: 1 }}
                        transition={{ duration: 0.5, delay: active ? i * 0.1 : 0 }}
                    >
                        <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                    </motion.span>
                ))}
            </div>

            <span className="rounded-full bg-white/[0.06] px-3 py-1.5 text-[11px] font-bold text-stone-300">
                Leave a review
            </span>
        </div>
    );
}