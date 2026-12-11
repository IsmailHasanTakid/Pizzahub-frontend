"use client";

import { useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useScroll,
    useSpring,
    useTransform,
    type Variants,
} from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
    Flame,
    Leaf,
    ShieldCheck,
    Sparkles,
    Star,
    Truck,
    type LucideIcon,
} from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CATEGORIES = [
    "Classic Pizzas",
    "Vegetarian Pizzas",
    "Meat Lovers",
    "Specialty & Gourmet",
    "Sides & Appetizers",
    "Beverages & Desserts",
];

const container: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.13, delayChildren: 0.15 } },
};

const rise: Variants = {
    hidden: { opacity: 0, y: 26 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const lineUp: Variants = {
    hidden: { y: "112%" },
    show: { y: "0%", transition: { duration: 1, ease: EASE } },
};

// হেডলাইনের প্রতিটা লাইন নিচ থেকে উঠে আসে
function Line({ children, className = "" }: { children: React.ReactNode; className?: string }) {
    return (
        <span className="block overflow-hidden pb-[0.1em]">
            <motion.span variants={lineUp} className={`block ${className}`}>
                {children}
            </motion.span>
        </span>
    );
}

function FloatCard({
    icon: Icon,
    title,
    sub,
    tone,
    delay,
    className,
}: {
    icon: LucideIcon;
    title: string;
    sub: string;
    tone: string;
    delay: number;
    className: string;
}) {
    const reduce = useReducedMotion();

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1, y: reduce ? 0 : [0, -10, 0] }}
            transition={{
                opacity: { duration: 0.6, delay },
                scale: { duration: 0.6, delay, ease: EASE },
                y: { duration: 5.5, repeat: Infinity, ease: "easeInOut", delay },
            }}
            className={`absolute flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] p-3 pr-5 shadow-[0_20px_50px_-12px_rgba(0,0,0,0.6)] backdrop-blur-xl ${className}`}
        >
            <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>
                <Icon size={19} />
            </span>
            <span>
                <span className="block text-[13px] font-bold leading-tight text-white">{title}</span>
                <span className="mt-0.5 block text-[11px] leading-tight text-stone-400">{sub}</span>
            </span>
        </motion.div>
    );
}

export function Hero() {
    const reduce = useReducedMotion();
    const sectionRef = useRef<HTMLElement>(null);

    // মাউসের অবস্থান (-0.5 থেকে 0.5)
    const mx = useMotionValue(0);
    const my = useMotionValue(0);
    const sx = useSpring(mx, { stiffness: 60, damping: 16, mass: 0.6 });
    const sy = useSpring(my, { stiffness: 60, damping: 16, mass: 0.6 });

    const pizzaX = useTransform(sx, [-0.5, 0.5], [-22, 22]);
    const pizzaY = useTransform(sy, [-0.5, 0.5], [-16, 16]);
    const cardsX = useTransform(sx, [-0.5, 0.5], [16, -16]);
    const cardsY = useTransform(sy, [-0.5, 0.5], [12, -12]);

    // মাউস অনুসরণ করা আলো
    const spotX = useTransform(sx, [-0.5, 0.5], ["15%", "85%"]);
    const spotY = useTransform(sy, [-0.5, 0.5], ["20%", "80%"]);
    const spotlight = useMotionTemplate`radial-gradient(650px circle at ${spotX} ${spotY}, rgba(249,115,22,0.16), transparent 60%)`;

    // স্ক্রল করলে পিজ্জা ঘুরবে
    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ["start start", "end start"],
    });
    const spin = useTransform(scrollYProgress, [0, 1], [0, 50]);
    const lift = useTransform(scrollYProgress, [0, 1], [0, -40]);

    const handleMove = (e: React.PointerEvent<HTMLElement>) => {
        if (reduce || e.pointerType === "touch") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set((e.clientX - r.left) / r.width - 0.5);
        my.set((e.clientY - r.top) / r.height - 0.5);
    };

    const handleLeave = () => {
        mx.set(0);
        my.set(0);
    };

    return (
        <section
            ref={sectionRef}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            className="relative isolate flex flex-col overflow-hidden bg-[#110d0b] text-white lg:min-h-[calc(100svh-4rem)]"
        >
            {/* ───────── Background ───────── */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <motion.div style={{ background: spotlight }} className="absolute inset-0" />

                <motion.div
                    animate={reduce ? undefined : { x: [0, 60, 0], y: [0, 30, 0] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-red-700/25 blur-[130px]"
                />
                <motion.div
                    animate={reduce ? undefined : { x: [0, -50, 0], y: [0, -40, 0] }}
                    transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-40 bottom-0 h-[32rem] w-[32rem] rounded-full bg-orange-500/20 blur-[150px]"
                />

                {/* গ্রিড */}
                <div
                    className="absolute inset-0 opacity-[0.07]"
                    style={{
                        backgroundImage:
                            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
                        backgroundSize: "64px 64px",
                        maskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
                        WebkitMaskImage: "radial-gradient(ellipse at center, black 30%, transparent 75%)",
                    }}
                />

                {/* গ্রেইন */}
                <div
                    className="absolute inset-0 opacity-[0.04]"
                    style={{
                        backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E\")",
                    }}
                />
            </div>

            {/* ───────── Main ───────── */}
            <div className="mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_1fr] lg:gap-6 lg:px-10 lg:py-16">
                {/* LEFT */}
                <motion.div
                    variants={container}
                    initial="hidden"
                    animate="show"
                    className="relative z-10 max-w-2xl"
                >
                    {/* Eyebrow */}
                    <motion.div
                        variants={rise}
                        className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-orange-300/20 bg-orange-400/10 py-2 pl-3 pr-4 backdrop-blur"
                    >
                        <span className="relative flex h-2 w-2">
                            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-orange-400 opacity-75" />
                            <span className="relative inline-flex h-2 w-2 rounded-full bg-orange-400" />
                        </span>
                        <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-orange-200">
                            Fresh from local pizza shops
                        </span>
                    </motion.div>

                    {/* Headline */}
                    <h1 className="text-balance text-[2.9rem] font-black leading-[1.02] tracking-[-0.05em] sm:text-6xl lg:text-[4.6rem]">
                        <Line>Hot &amp; Fresh</Line>
                        <Line>
                            <span className="relative inline-block">
                                <span className="bg-gradient-to-r from-orange-300 via-orange-500 to-red-500 bg-clip-text text-transparent">
                                    Pizza
                                </span>
                                <motion.span
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ delay: 1.1, duration: 0.8, ease: EASE }}
                                    style={{ originX: 0 }}
                                    className="absolute -bottom-0.5 left-0 h-[0.07em] w-full rounded-full bg-gradient-to-r from-orange-500 to-red-600"
                                />
                            </span>
                        </Line>
                        <Line className="mt-2 text-[0.4em] font-semibold tracking-tight text-stone-300">
                            Delivered to Your Door
                        </Line>
                    </h1>

                    {/* Description */}
                    <motion.p
                        variants={rise}
                        className="mt-7 max-w-lg text-base leading-8 text-stone-400 sm:text-lg"
                    >
                        Discover local pizza shops, browse their menus and place an order in a
                        few taps. Fresh ingredients, bold flavors, served hot at your door.
                    </motion.p>

                    {/* CTA */}
                    <motion.div variants={rise} className="mt-9 flex flex-wrap items-center gap-4">
                        <Link
                            href="/menu"
                            className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 px-8 py-4 text-sm font-bold text-white shadow-[0_12px_40px_-8px_rgba(234,88,12,0.55)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_55px_-8px_rgba(234,88,12,0.7)] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                        >
                            <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                            <span className="relative">Explore Pizza Menu</span>
                            <ArrowUpRight
                                size={19}
                                className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                            />
                        </Link>

                        <Link
                            href="/#how-it-works"
                            className="group inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.03] px-6 py-4 text-sm font-semibold text-stone-200 backdrop-blur transition-all duration-300 hover:border-orange-400/50 hover:bg-white/[0.07]"
                        >
                            How it works
                            <ArrowRight size={17} className="transition-transform group-hover:translate-x-1" />
                        </Link>
                    </motion.div>

                    {/* Trust */}
                    <motion.ul
                        variants={rise}
                        className="mt-12 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-7"
                    >
                        {[
                            { icon: ShieldCheck, title: "Verified", sub: "Local vendors" },
                            { icon: Truck, title: "Trackable", sub: "Order status" },
                            { icon: Flame, title: "Made fresh", sub: "To order" },
                        ].map(({ icon: Icon, title, sub }) => (
                            <li key={title} className="flex items-center gap-3">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-400/10 text-orange-400 ring-1 ring-orange-300/15">
                                    <Icon size={18} />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-sm font-extrabold leading-tight">{title}</span>
                                    <span className="mt-0.5 block text-[11px] leading-tight text-stone-500">{sub}</span>
                                </span>
                            </li>
                        ))}
                    </motion.ul>
                </motion.div>

                {/* RIGHT */}
                <div className="relative mx-auto aspect-square w-full max-w-[560px] lg:ml-auto">
                    {/* Rings */}
                    <div className="absolute inset-0 rounded-full border border-orange-300/10" />
                    <div className="absolute inset-[9%] rounded-full border border-dashed border-orange-300/15" />
                    <div className="absolute inset-[22%] rounded-full bg-orange-500/20 blur-[90px]" />

                    {/* Orbit */}
                    <motion.div
                        aria-hidden="true"
                        animate={reduce ? undefined : { rotate: 360 }}
                        transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
                        className="absolute inset-[3%] hidden sm:block"
                    >
                        {[
                            { icon: Leaf, pos: "left-1/2 top-0 -translate-x-1/2 -translate-y-1/2", tone: "bg-emerald-500/90" },
                            { icon: Star, pos: "bottom-[14%] right-[3%]", tone: "bg-amber-500/90" },
                            { icon: Flame, pos: "bottom-[14%] left-[3%]", tone: "bg-red-500/90" },
                        ].map(({ icon: Icon, pos, tone }, i) => (
                            <motion.span
                                key={i}
                                animate={reduce ? undefined : { rotate: -360 }}
                                transition={{ duration: 42, repeat: Infinity, ease: "linear" }}
                                className={`absolute flex h-9 w-9 items-center justify-center rounded-full text-white shadow-lg ring-4 ring-[#110d0b] ${tone} ${pos}`}
                            >
                                <Icon size={16} />
                            </motion.span>
                        ))}
                    </motion.div>

                    {/* Pizza */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.65, rotate: -28 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ duration: 1.3, ease: EASE, delay: 0.25 }}
                        className="absolute inset-[7%]"
                    >
                        <motion.div style={{ x: pizzaX, y: pizzaY }} className="h-full w-full">
                            <motion.div
                                animate={reduce ? undefined : { y: [0, -14, 0] }}
                                transition={{ duration: 6.5, repeat: Infinity, ease: "easeInOut" }}
                                className="h-full w-full"
                            >
                                <motion.div style={{ rotate: spin, y: lift }} className="relative h-full w-full">
                                    <Image
                                        src="/images/pizza-hero.png"
                                        alt="Freshly baked pepperoni pizza"
                                        fill
                                        priority
                                        sizes="(max-width: 1024px) 90vw, 520px"
                                        className="object-contain drop-shadow-[0_35px_50px_rgba(0,0,0,0.6)]"
                                    />
                                </motion.div>
                            </motion.div>
                        </motion.div>
                    </motion.div>

                    {/* Floating cards */}
                    <motion.div
                        style={{ x: cardsX, y: cardsY }}
                        className="pointer-events-none absolute inset-0"
                    >
                        <FloatCard
                            icon={Flame}
                            title="Oven Fresh"
                            sub="Every single order"
                            tone="bg-orange-500/20 text-orange-300"
                            delay={0.9}
                            className="left-0 top-[14%] sm:-left-[4%]"
                        />
                        <FloatCard
                            icon={Truck}
                            title="Live order status"
                            sub="From kitchen to door"
                            tone="bg-sky-500/20 text-sky-300"
                            delay={1.15}
                            className="bottom-[12%] right-0 sm:-right-[4%]"
                        />
                        <FloatCard
                            icon={ShieldCheck}
                            title="Verified shops"
                            sub="Trusted local vendors"
                            tone="bg-emerald-500/20 text-emerald-300"
                            delay={1.4}
                            className="bottom-[2%] left-[6%] hidden sm:flex"
                        />
                    </motion.div>

                    {/* Badge */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.5, rotate: -30 }}
                        animate={{ opacity: 1, scale: 1, rotate: 12 }}
                        transition={{ delay: 1.6, duration: 0.8, ease: EASE }}
                        className="absolute right-[2%] top-[2%] hidden sm:block"
                    >
                        <div className="flex h-24 w-24 items-center justify-center rounded-full border border-orange-400/30 bg-orange-500/10 text-center backdrop-blur">
                            <span className="text-[10px] font-black uppercase leading-4 tracking-[0.18em] text-orange-300">
                                Taste
                                <br />
                                the
                                <br />
                                Difference
                            </span>
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ───────── Category marquee ───────── */}
            <div className="relative border-t border-white/10 bg-black/20 py-4 backdrop-blur-sm">
                <div
                    className="overflow-hidden"
                    style={{
                        maskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
                        WebkitMaskImage: "linear-gradient(to right, transparent, black 10%, black 90%, transparent)",
                    }}
                >
                    <motion.div
                        animate={reduce ? undefined : { x: ["0%", "-50%"] }}
                        transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
                        className="flex w-max items-center"
                    >
                        {[...CATEGORIES, ...CATEGORIES].map((c, i) => (
                            <span key={i} className="flex items-center">
                                <span className="px-6 text-xs font-bold uppercase tracking-[0.22em] text-stone-400">
                                    {c}
                                </span>
                                <Sparkles size={13} className="text-orange-500/70" />
                            </span>
                        ))}
                    </motion.div>
                </div>

                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />
            </div>
        </section>
    );
}