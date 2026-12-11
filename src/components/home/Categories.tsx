"use client";

import { useRef } from "react";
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
    Beef,
    Crown,
    CupSoda,
    Drumstick,
    Leaf,
    Pizza,
    type LucideIcon,
} from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

type Category = {
    name: string; // Must exactly match the category value saved in the database
    tagline: string;
    icon: LucideIcon;
    tint: string; // Soft background gradient of the card
    iconBg: string; // Gradient of the icon badge
    hoverBorder: string; // Border color on hover
    text: string; // Accent text color
    arrowHover: string; // Arrow circle color on hover
    spot: string; // RGB values for the mouse spotlight
};

const CATEGORIES: Category[] = [
    {
        name: "Classic Pizzas",
        tagline: "Timeless favorites like Margherita and Pepperoni.",
        icon: Pizza,
        tint: "from-orange-50 via-white to-red-50",
        iconBg: "from-red-500 to-orange-500",
        hoverBorder: "hover:border-orange-300",
        text: "text-orange-600",
        arrowHover: "group-hover:bg-orange-500",
        spot: "249,115,22",
    },
    {
        name: "Vegetarian Pizzas",
        tagline: "Garden-fresh toppings on a golden crust.",
        icon: Leaf,
        tint: "from-emerald-50 via-white to-lime-50",
        iconBg: "from-emerald-500 to-lime-500",
        hoverBorder: "hover:border-emerald-300",
        text: "text-emerald-600",
        arrowHover: "group-hover:bg-emerald-500",
        spot: "16,185,129",
    },
    {
        name: "Meat Lovers",
        tagline: "Loaded with sausage, bacon and more.",
        icon: Beef,
        tint: "from-red-50 via-white to-rose-50",
        iconBg: "from-red-600 to-rose-500",
        hoverBorder: "hover:border-red-300",
        text: "text-red-600",
        arrowHover: "group-hover:bg-red-500",
        spot: "239,68,68",
    },
    {
        name: "Specialty / Gourmet Pizzas",
        tagline: "Chef-crafted creations with bold flavors.",
        icon: Crown,
        tint: "from-amber-50 via-white to-orange-50",
        iconBg: "from-amber-500 to-orange-600",
        hoverBorder: "hover:border-amber-300",
        text: "text-amber-600",
        arrowHover: "group-hover:bg-amber-500",
        spot: "245,158,11",
    },
    {
        name: "Sides & Appetizers",
        tagline: "Wings, garlic bread and crispy starters.",
        icon: Drumstick,
        tint: "from-yellow-50 via-white to-orange-50",
        iconBg: "from-orange-500 to-yellow-500",
        hoverBorder: "hover:border-yellow-300",
        text: "text-orange-600",
        arrowHover: "group-hover:bg-orange-500",
        spot: "234,179,8",
    },
    {
        name: "Beverages & Desserts",
        tagline: "Cold drinks and sweet endings.",
        icon: CupSoda,
        tint: "from-sky-50 via-white to-indigo-50",
        iconBg: "from-sky-500 to-indigo-500",
        hoverBorder: "hover:border-sky-300",
        text: "text-sky-600",
        arrowHover: "group-hover:bg-sky-500",
        spot: "14,165,233",
    },
];

// Parent container staggers its children
const grid: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
};

// Each card fades in while sliding up
const cardVariants: Variants = {
    hidden: { opacity: 0, y: 32 },
    show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EASE } },
};

export function Categories() {
    const reduce = useReducedMotion();

    return (
        <section
            id="categories"
            className="relative scroll-mt-20 overflow-hidden bg-white py-14 sm:py-20"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-orange-100/70 blur-3xl" />
                <div className="absolute -right-24 bottom-0 h-80 w-80 rounded-full bg-red-100/60 blur-3xl" />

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
                        <Pizza size={12} />
                        Categories
                    </span>

                    <h2 className="mt-3 text-balance text-2xl font-black leading-[1.2] tracking-tight text-stone-900 sm:text-3xl lg:text-4xl">
                        Explore by{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                            Category
                        </span>
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-[15px]">
                        Pick what you are craving and jump straight in.
                    </p>
                </motion.div>

                {/* ───────── Cards: 2 columns on mobile, 3 on desktop ───────── */}
                <motion.ul
                    variants={grid}
                    initial={reduce ? false : "hidden"}
                    whileInView="show"
                    viewport={{ once: true, margin: "-60px" }}
                    className="mt-8 grid grid-cols-2 gap-3 sm:mt-12 sm:gap-5 lg:grid-cols-3 lg:gap-6"
                >
                    {CATEGORIES.map((category, index) => (
                        <motion.li
                            key={category.name}
                            variants={cardVariants}
                            className="flex min-w-0"
                        >
                            <CategoryCard
                                category={category}
                                index={index}
                                reduce={Boolean(reduce)}
                            />
                        </motion.li>
                    ))}
                </motion.ul>

                {/* ───────── Bottom link ───────── */}
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: EASE }}
                    className="mt-8 flex justify-center sm:mt-10"
                >
                    <Link
                        href="/menu"
                        className="group inline-flex items-center gap-2 rounded-full border border-orange-200 bg-white px-6 py-3 text-sm font-bold text-stone-800 shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 hover:text-orange-600 hover:shadow-md"
                    >
                        Browse all items
                        <ArrowRight
                            size={15}
                            className="transition-transform duration-300 group-hover:translate-x-1"
                        />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}

/* ═════════════════════════════════════════════════════════
   Single category card: soft tint, 3D tilt, mouse spotlight
   ═════════════════════════════════════════════════════════ */
function CategoryCard({
    category,
    index,
    reduce,
}: {
    category: Category;
    index: number;
    reduce: boolean;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const Icon = category.icon;

    // Pointer position inside the card (0 to 1)
    const mx = useMotionValue(0.5);
    const my = useMotionValue(0.5);

    // Smooth 3D tilt
    const rotateX = useSpring(useTransform(my, [0, 1], [4, -4]), {
        stiffness: 170,
        damping: 18,
    });
    const rotateY = useSpring(useTransform(mx, [0, 1], [-4, 4]), {
        stiffness: 170,
        damping: 18,
    });

    // Spotlight that follows the pointer (uses the category color)
    const spotX = useTransform(mx, [0, 1], ["0%", "100%"]);
    const spotY = useTransform(my, [0, 1], ["0%", "100%"]);
    const spotlight = useMotionTemplate`radial-gradient(260px circle at ${spotX} ${spotY}, rgba(${category.spot},0.2), transparent 70%)`;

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

    return (
        <motion.div
            ref={ref}
            onPointerMove={handleMove}
            onPointerLeave={handleLeave}
            style={reduce ? undefined : { rotateX, rotateY, transformPerspective: 1000 }}
            className="w-full min-w-0"
        >
            <Link
                href={`/menu?category=${encodeURIComponent(category.name)}`}
                aria-label={`Browse ${category.name}`}
                className={`group relative flex h-full min-h-[11.5rem] w-full flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-gradient-to-br p-4 shadow-[0_8px_26px_-14px_rgba(124,45,18,0.25)] transition-all duration-500 hover:-translate-y-1 hover:shadow-[0_30px_60px_-20px_rgba(124,45,18,0.35)] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/50 sm:min-h-[15rem] sm:rounded-3xl sm:p-6 ${category.tint} ${category.hoverBorder}`}
            >
                {/* Spotlight glow */}
                {!reduce && (
                    <motion.span
                        aria-hidden="true"
                        style={{ background: spotlight }}
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                    />
                )}

                {/* Large watermark icon */}
                <Icon
                    aria-hidden="true"
                    strokeWidth={1.4}
                    className={`pointer-events-none absolute -bottom-6 -right-5 h-28 w-28 -rotate-12 opacity-[0.07] transition-all duration-500 group-hover:-rotate-6 group-hover:scale-110 group-hover:opacity-[0.14] sm:-bottom-8 sm:-right-6 sm:h-40 sm:w-40 ${category.text}`}
                />

                {/* Top row: icon badge and index */}
                <div className="relative flex items-start justify-between">
                    <span
                        className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-lg transition-transform duration-500 group-hover:-rotate-6 group-hover:scale-110 sm:h-14 sm:w-14 sm:rounded-2xl ${category.iconBg}`}
                    >
                        <Icon className="h-5 w-5 sm:h-[26px] sm:w-[26px]" strokeWidth={2.2} />
                    </span>

                    <span
                        aria-hidden="true"
                        className="select-none text-[11px] font-black tracking-widest text-stone-300 transition-colors duration-300 group-hover:text-stone-400 sm:text-xs"
                    >
                        {String(index + 1).padStart(2, "0")}
                    </span>
                </div>

                {/* Text */}
                <h3 className="relative mt-4 line-clamp-2 text-[15px] font-black leading-snug tracking-tight text-stone-900 sm:mt-6 sm:text-xl">
                    {category.name}
                </h3>

                {/* flex-1 keeps every card the same height */}
                <p className="relative mt-1.5 line-clamp-2 flex-1 text-xs leading-5 text-stone-500 sm:mt-2 sm:text-sm sm:leading-6">
                    {category.tagline}
                </p>

                {/* Footer */}
                <div className="relative mt-4 flex items-center justify-between sm:mt-5">
                    <span className={`text-xs font-bold sm:text-sm ${category.text}`}>
                        Browse menu
                    </span>

                    <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full bg-white text-stone-700 shadow-sm ring-1 ring-stone-200 transition-all duration-300 group-hover:text-white group-hover:ring-transparent sm:h-9 sm:w-9 ${category.arrowHover}`}
                    >
                        <ArrowUpRight
                            size={16}
                            className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        />
                    </span>
                </div>

                {/* Bottom accent line that grows on hover */}
                <span
                    className={`absolute inset-x-0 bottom-0 h-1 origin-left scale-x-0 bg-gradient-to-r transition-transform duration-500 group-hover:scale-x-100 ${category.iconBg}`}
                />
            </Link>
        </motion.div>
    );
}