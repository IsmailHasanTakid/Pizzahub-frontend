"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
    motion,
    useMotionTemplate,
    useMotionValue,
    useReducedMotion,
    useSpring,
    useTransform,
    type Variants,
} from "framer-motion";
import {
    ArrowRight,
    ArrowUpRight,
    Crown,
    Flame,
    MapPin,
    RefreshCw,
    ShoppingBag,
    Sparkles,
    Star,
    Store,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { formatPrice } from "@/lib/format";

interface FeaturedMenuItem {
    _id: string;
    itemName: string;
    category: string;
    price: number;
    location: string;
    images: string[];
    vendor: {
        name: string;
        businessName: string;
        image: string;
        isPremium: boolean;
    };
    rating?: {
        average: number;
        count: number;
    };
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Parent container staggers its children
const gridVariants: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
};

// Each card fades in while sliding up
const cardVariants: Variants = {
    hidden: { opacity: 0, y: 40 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

// Headline lines rise from a masked area
const lineVariants: Variants = {
    hidden: { y: "110%" },
    show: { y: "0%", transition: { duration: 0.9, ease: EASE } },
};

export function FeaturedMenuItems() {
    const reduce = useReducedMotion();
    const { data: session, isPending } = useSession();

    const [items, setItems] = useState<FeaturedMenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const isLoggedIn = Boolean(session?.user);

    const load = useCallback(async (signal?: AbortSignal) => {
        setLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_URL}/api/public/menu/featured`, {
                signal,
                cache: "no-store",
            });

            const result = await response.json().catch(() => null);

            if (!response.ok || !result?.success) {
                throw new Error(result?.message || "Failed to load featured menu items.");
            }

            setItems(result.data || []);
        } catch (err) {
            // Ignore aborted requests (component unmounted)
            if (err instanceof DOMException && err.name === "AbortError") return;

            setError(
                err instanceof Error ? err.message : "Failed to load featured menu items."
            );
        } finally {
            if (!signal?.aborted) setLoading(false);
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();
        load(controller.signal);

        return () => controller.abort();
    }, [load]);

    // Logged-out users are sent to Sign In instead of the details page
    const detailsHref = (id: string) =>
        isPending || isLoggedIn ? `/menu/${id}` : "/sign-in";

    return (
        <section
            id="featured"
            className="relative scroll-mt-20 overflow-hidden bg-[#FFF8EE] py-20 sm:py-28"
        >
            {/* ───────── Background ───────── */}
            <div className="pointer-events-none absolute inset-0">
                <motion.div
                    animate={reduce ? undefined : { x: [0, 50, 0], y: [0, 30, 0] }}
                    transition={{ duration: 18, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -left-32 top-10 h-96 w-96 rounded-full bg-orange-300/30 blur-[110px]"
                />
                <motion.div
                    animate={reduce ? undefined : { x: [0, -40, 0], y: [0, -30, 0] }}
                    transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
                    className="absolute -right-32 bottom-0 h-[28rem] w-[28rem] rounded-full bg-red-300/20 blur-[120px]"
                />

                {/* Dotted grid that fades out toward the edges */}
                <div
                    className="absolute inset-0 opacity-[0.45]"
                    style={{
                        backgroundImage: "radial-gradient(#f9731630 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                        maskImage:
                            "radial-gradient(ellipse at center, black 35%, transparent 80%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at center, black 35%, transparent 80%)",
                    }}
                />
            </div>

            <div className="relative mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">
                {/* ───────── Heading ───────── */}
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
                >
                    <div className="max-w-xl">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-orange-600">
                            <Flame size={12} />
                            Chef&apos;s Picks
                        </span>

                        <h2 className="mt-3 text-balance text-2xl font-black leading-[1.2] tracking-tight text-stone-900 sm:text-3xl lg:text-4xl">
                            Fresh From the{" "}
                            <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                                Oven
                            </span>
                        </h2>

                        <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-[15px]">
                            Hand-picked favorites from local kitchens, Premium partners first.
                        </p>
                    </div>

                    <Link
                        href="/menu"
                        className="group hidden w-fit shrink-0 items-center gap-2 rounded-full border border-orange-200 bg-white px-5 py-2.5 text-sm font-bold text-stone-800 shadow-sm transition-all duration-300 hover:border-orange-400 hover:text-orange-600 hover:shadow-md sm:inline-flex"
                    >
                        View All
                        <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>
                </motion.div>

                {/* ───────── Content ───────── */}
                <div className="mt-12 sm:mt-16">
                    {loading ? (
                        <ul className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
                            {Array.from({ length: 6 }).map((_, i) => (
                                <li
                                    key={i}
                                    className="relative overflow-hidden rounded-[28px] border border-orange-100 bg-white p-3"
                                >
                                    <div className="aspect-[4/3] rounded-3xl bg-orange-100/60" />
                                    <div className="space-y-3.5 px-2 pb-2 pt-5">
                                        <div className="h-3 w-1/3 rounded-full bg-stone-200" />
                                        <div className="h-5 w-4/5 rounded-full bg-stone-200" />
                                        <div className="h-3 w-1/2 rounded-full bg-stone-100" />
                                        <div className="h-12 rounded-2xl bg-stone-100" />
                                    </div>

                                    {/* Shimmer sweep */}
                                    <motion.span
                                        aria-hidden="true"
                                        animate={reduce ? undefined : { x: ["-100%", "250%"] }}
                                        transition={{
                                            duration: 1.8,
                                            repeat: Infinity,
                                            ease: "easeInOut",
                                            delay: i * 0.12,
                                        }}
                                        className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
                                    />
                                </li>
                            ))}
                        </ul>
                    ) : error ? (
                        <div className="flex flex-col items-center gap-4 rounded-[28px] border border-orange-100 bg-white px-6 py-16 text-center shadow-sm">
                            <p className="max-w-sm text-sm font-semibold text-red-600">{error}</p>
                            <button
                                type="button"
                                onClick={() => load()}
                                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-300/50 transition hover:-translate-y-0.5"
                            >
                                <RefreshCw size={15} />
                                Try again
                            </button>
                        </div>
                    ) : items.length === 0 ? (
                        <div className="rounded-[28px] border border-dashed border-orange-200 bg-white/80 px-6 py-20 text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-50 to-red-50 ring-1 ring-orange-100">
                                <ShoppingBag className="h-9 w-9 text-orange-500" />
                            </div>

                            <h3 className="mt-6 text-xl font-black text-stone-900">
                                No featured items yet
                            </h3>
                            <p className="mx-auto mt-2 max-w-sm text-sm leading-7 text-stone-500">
                                Approved pizzas from our restaurants will appear here.
                            </p>

                            <Link
                                href="/menu"
                                className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-orange-600 hover:text-orange-700"
                            >
                                Explore Menu
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    ) : (
                        <>
                            <motion.ul
                                variants={gridVariants}
                                initial={reduce ? false : "hidden"}
                                whileInView="show"
                                viewport={{ once: true, margin: "-60px" }}
                                className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8"
                            >
                                {items.map((item, index) => (
                                    <motion.li
                                        key={item._id}
                                        variants={cardVariants}
                                        className="flex min-w-0"
                                    >
                                        <FeaturedCard
                                            item={item}
                                            index={index}
                                            href={detailsHref(item._id)}
                                            reduce={Boolean(reduce)}
                                        />
                                    </motion.li>
                                ))}
                            </motion.ul>

                            {/* Bottom call to action */}
                            <motion.div
                                initial={reduce ? false : { opacity: 0, y: 24 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ duration: 0.7, ease: EASE }}
                                className="mt-14 flex justify-center sm:mt-16"
                            >
                                <Link
                                    href="/menu"
                                    className="group relative inline-flex items-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 px-9 py-4 text-sm font-bold text-white shadow-[0_14px_40px_-10px_rgba(234,88,12,0.6)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_50px_-10px_rgba(234,88,12,0.75)] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                                >
                                    <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                                    <Sparkles size={17} className="relative" />
                                    <span className="relative">Explore the Full Menu</span>
                                    <ArrowUpRight
                                        size={18}
                                        className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-1"
                                    />
                                </Link>
                            </motion.div>
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}

/* ═════════════════════════════════════════════════════════
   Single card: 3D tilt, mouse spotlight, premium gold ring
   ═════════════════════════════════════════════════════════ */
function FeaturedCard({
    item,
    index,
    href,
    reduce,
}: {
    item: FeaturedMenuItem;
    index: number;
    href: string;
    reduce: boolean;
}) {
    const ref = useRef<HTMLDivElement>(null);

    // Pointer position inside the card (0 to 1)
    const mx = useMotionValue(0.5);
    const my = useMotionValue(0.5);

    // Smooth 3D tilt
    const rotateX = useSpring(useTransform(my, [0, 1], [5, -5]), {
        stiffness: 160,
        damping: 18,
    });
    const rotateY = useSpring(useTransform(mx, [0, 1], [-5, 5]), {
        stiffness: 160,
        damping: 18,
    });

    // Spotlight that follows the pointer
    const spotX = useTransform(mx, [0, 1], ["0%", "100%"]);
    const spotY = useTransform(my, [0, 1], ["0%", "100%"]);
    const spotlight = useMotionTemplate`radial-gradient(340px circle at ${spotX} ${spotY}, rgba(249,115,22,0.16), transparent 70%)`;

    const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
        // Skip touch input and reduced-motion users
        if (reduce || e.pointerType === "touch" || !ref.current) return;

        const rect = ref.current.getBoundingClientRect();
        mx.set((e.clientX - rect.left) / rect.width);
        my.set((e.clientY - rect.top) / rect.height);
    };

    const handleLeave = () => {
        mx.set(0.5);
        my.set(0.5);
    };

    const vendorName = item.vendor?.businessName || item.vendor?.name || "PizzaHub Vendor";
    const hasRating = Boolean(item.rating?.count);
    const isPremium = Boolean(item.vendor?.isPremium);

    return (
        <motion.div
            ref={ref}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            style={
                reduce
                    ? undefined
                    : { rotateX, rotateY, transformPerspective: 1100 }
            }
            className={`group relative w-full min-w-0 rounded-[28px] transition-shadow duration-500 ${isPremium
                ? "bg-gradient-to-br from-amber-300 via-orange-400 to-red-500 p-[1.5px] shadow-[0_16px_40px_-16px_rgba(245,158,11,0.55)] hover:shadow-[0_36px_70px_-20px_rgba(234,88,12,0.5)]"
                : "bg-orange-100/90 p-px shadow-[0_10px_30px_-14px_rgba(124,45,18,0.2)] hover:bg-orange-200 hover:shadow-[0_36px_70px_-22px_rgba(124,45,18,0.4)]"
                }`}
        >
            <article className="relative flex h-full flex-col overflow-hidden rounded-[27px] bg-white p-2.5 sm:p-3">
                {/* Spotlight glow */}
                {!reduce && (
                    <motion.div
                        aria-hidden="true"
                        style={{ background: spotlight }}
                        className="pointer-events-none absolute inset-0 z-10 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                )}

                {/* Image (identical size on every card) */}
                <div className="relative aspect-[4/3] overflow-hidden rounded-[22px] bg-orange-50">
                    {item.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={item.images[0]}
                            alt={item.itemName}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-110"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center bg-gradient-to-br from-orange-50 to-red-50">
                            <ShoppingBag className="h-12 w-12 text-orange-200" />
                        </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/65 via-black/5 to-black/25" />

                    {/* Rank number */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 right-3 select-none text-7xl font-black leading-none text-white/15 sm:text-8xl"
                    >
                        {String(index + 1).padStart(2, "0")}
                    </span>

                    {/* Category */}
                    <span className="absolute left-3 top-3 max-w-[58%] truncate rounded-full bg-white/90 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-stone-900 shadow-sm backdrop-blur">
                        {item.category}
                    </span>

                    {/* Premium badge */}
                    {isPremium && (
                        <span className="absolute right-3 top-3 inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-amber-300 to-orange-500 px-3 py-1.5 text-[10px] font-black uppercase tracking-wider text-stone-900 shadow-lg shadow-amber-500/40">
                            <Crown className="h-3.5 w-3.5" />
                            Premium
                            {!reduce && (
                                <motion.span
                                    aria-hidden="true"
                                    animate={{ x: ["-120%", "320%"] }}
                                    transition={{
                                        duration: 2.4,
                                        repeat: Infinity,
                                        repeatDelay: 2.2,
                                        ease: "easeInOut",
                                    }}
                                    className="absolute inset-y-0 left-0 w-1/3 -skew-x-12 bg-white/50"
                                />
                            )}
                        </span>
                    )}

                    {/* Rating */}
                    <div className="absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-white backdrop-blur">
                        <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                        <span className="text-xs font-extrabold">
                            {hasRating ? item.rating!.average.toFixed(1) : "New"}
                        </span>
                        {hasRating && (
                            <span className="text-[10px] text-white/60">
                                ({item.rating!.count})
                            </span>
                        )}
                    </div>
                </div>

                {/* Details */}
                <div className="relative z-20 flex min-w-0 flex-1 flex-col px-2 pb-2 pt-5">
                    {/* Vendor */}
                    <div className="flex min-w-0 items-center gap-2.5">
                        {item.vendor?.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={item.vendor.image}
                                alt=""
                                className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-orange-100"
                            />
                        ) : (
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-red-500 text-xs font-black text-white">
                                {vendorName.charAt(0).toUpperCase()}
                            </span>
                        )}

                        <div className="min-w-0">
                            <p className="truncate text-[13px] font-bold leading-tight text-stone-800">
                                {vendorName}
                            </p>
                            <p className="flex items-center gap-1 text-[11px] leading-tight text-stone-400">
                                <Store className="h-3 w-3" />
                                Restaurant
                            </p>
                        </div>
                    </div>

                    {/* Title (fixed min-height keeps every card equal) */}
                    <h3 className="mt-4 line-clamp-2 min-h-[3.2rem] text-xl font-black leading-snug tracking-tight text-stone-900 transition-colors duration-300 group-hover:text-orange-600">
                        {item.itemName}
                    </h3>

                    <p className="mt-2 flex min-w-0 items-center gap-1.5 text-sm text-stone-500">
                        <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
                        <span className="truncate">{item.location}</span>
                    </p>

                    {/* Price and action pinned to the card bottom */}
                    <div className="mt-auto pt-5">
                        <div className="flex items-center justify-between gap-3 border-t border-dashed border-orange-200 pt-4">
                            <div className="min-w-0">
                                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-stone-400">
                                    Price
                                </p>
                                <p className="truncate text-2xl font-black leading-tight tracking-tight text-stone-900">
                                    {formatPrice(item.price)}
                                </p>
                            </div>

                            <Link
                                href={href}
                                aria-label={`View details of ${item.itemName}`}
                                className="group/btn relative inline-flex shrink-0 items-center gap-2 overflow-hidden rounded-2xl bg-stone-900 px-5 py-3.5 text-sm font-bold text-white transition-all duration-300 hover:bg-gradient-to-r hover:from-orange-500 hover:to-red-600 hover:shadow-lg hover:shadow-orange-300/60 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                            >
                                View Details
                                <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Bottom accent line that grows on hover */}
                <span className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-1 origin-left scale-x-0 bg-gradient-to-r from-orange-500 to-red-600 transition-transform duration-500 group-hover:scale-x-100" />
            </article>
        </motion.div>
    );
}