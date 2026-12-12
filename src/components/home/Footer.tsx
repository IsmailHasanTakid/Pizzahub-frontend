
"use client";

import Link from "next/link";
import { Suspense, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import {
    ArrowUp,
    ArrowUpRight,
    Clock,
    Mail,
    MapPin,
    Phone,
    Pizza,
} from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { roleHome } from "@/lib/roleHome";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CONTACT = {
    email: "pizzahubsupport@gmail.com",
    phone: "01612345678",
    address: "Bhola,Bangladesh",
    hours: "Daily, 7 AM to 8 PM",
};

const SOCIALS = [
    { label: "X", href: "https://x.com", icon: XIcon },
    { label: "Facebook", href: "https://facebook.com", icon: FacebookIcon },
    { label: "Instagram", href: "https://instagram.com", icon: InstagramIcon },
];

/* ──────────────────────────────────────────────────────────────────── */

const EXPLORE_LINKS = [
    { label: "Home", href: "/" },
    { label: "Browse Menu", href: "/menu" },
    { label: "How It Works", href: "/#how-it-works" },
    { label: "Why PizzaHub", href: "/#why-choose" },
];

const CATEGORY_LINKS = [
    { label: "Classic", name: "Classic Pizzas" },
    { label: "Vegetarian", name: "Vegetarian Pizzas" },
    { label: "Meat Lovers", name: "Meat Lovers" },
    { label: "Gourmet", name: "Specialty / Gourmet Pizzas" },
    { label: "Sides", name: "Sides & Appetizers" },
    { label: "Drinks & Desserts", name: "Beverages & Desserts" },
];

const HIDDEN_ON = ["/sign-in", "/sign-up"];
const DASHBOARD_ON = ["/admin", "/vendor", "/customer"];
const stagger: Variants = {
    hidden: {},
    show: {
        transition: { staggerChildren: 0.08 },
    },
};

const rise: Variants = {
    hidden: { opacity: 0, y: 18 },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.6, ease: EASE },
    },
};

/* ──────────────────────────────────────────────────────────────────── */
/* Footer Content                                                       */
/* ──────────────────────────────────────────────────────────────────── */

function FooterContent() {
    const pathname = usePathname();
    const reduce = useReducedMotion();
    const { data: session } = useSession();

    const [currentYear, setCurrentYear] = useState<number | null>(null);

    useEffect(() => {
        setCurrentYear(new Date().getFullYear());
    }, []);

    const role = (session?.user as { role?: string } | undefined)?.role;
    const isLoggedIn = Boolean(session?.user);

    if (HIDDEN_ON.some((prefix) => pathname.startsWith(prefix))) {
        return null;
    }

    const inDashboard = DASHBOARD_ON.some((prefix) =>
        pathname.startsWith(prefix)
    );
    // Account links depend on authentication state
    const accountLinks = isLoggedIn
        ? [{ label: "My Dashboard", href: roleHome(role) }]
        : [
            { label: "Sign In", href: "/sign-in" },
            { label: "Sign Up", href: "/sign-up" },
        ];

    const scrollToTop = () =>
        window.scrollTo({
            top: 0,
            behavior: reduce ? "auto" : "smooth",
        });

    return (
        <footer className={`relative isolate overflow-hidden bg-[#110d0b] text-stone-300 ${inDashboard ? "lg:pl-64" : ""
            }`}>

            {/* Background */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -left-28 top-0 h-64 w-64 rounded-full bg-red-700/20 blur-[100px]" />

                <div className="absolute -right-28 bottom-0 h-72 w-72 rounded-full bg-orange-500/15 blur-[110px]" />

                {/* Grid */}
                <div
                    className="absolute inset-0 opacity-[0.06]"
                    style={{
                        backgroundImage:
                            "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
                        backgroundSize: "56px 56px",
                        maskImage:
                            "radial-gradient(ellipse at center, black 25%, transparent 75%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at center, black 25%, transparent 75%)",
                    }}
                />

                <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-6 select-none text-center text-[22vw] font-black leading-none tracking-tighter text-white/[0.025] sm:-bottom-10 sm:text-[15vw]"
                >
                    PizzaHub
                </span>
            </div>

            {/* Top accent line */}
            <div className="relative h-px w-full overflow-hidden bg-white/10">
                {!reduce && (
                    <motion.span
                        aria-hidden="true"
                        animate={{ x: ["-100%", "400%"] }}
                        transition={{
                            duration: 4.5,
                            repeat: Infinity,
                            repeatDelay: 1.5,
                            ease: "easeInOut",
                        }}
                        className="absolute inset-y-0 left-0 w-1/4 bg-gradient-to-r from-transparent via-orange-500 to-transparent"
                    />
                )}
            </div>

            <div className="mx-auto max-w-7xl px-4 sm:px-8 lg:px-10">

                <motion.div
                    variants={stagger}
                    initial={reduce ? false : "hidden"}
                    whileInView="show"
                    viewport={{ once: true, margin: "-40px" }}
                    className="grid grid-cols-2 gap-x-5 gap-y-7 py-8 sm:gap-x-8 sm:py-10 lg:grid-cols-[1.5fr_0.8fr_0.9fr_1.4fr] lg:gap-x-10"
                >

                    {/* Brand */}
                    <motion.div
                        variants={rise}
                        className="col-span-2 lg:col-span-1"
                    >
                        <Link
                            href="/"
                            className="group inline-flex items-center gap-2.5"
                        >
                            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-lg shadow-orange-500/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                                <Pizza size={20} strokeWidth={2.3} />
                            </span>

                            <span className="text-xl font-black tracking-tight text-white">
                                Pizza<span className="text-orange-500">Hub</span>
                            </span>
                        </Link>

                        <p className="mt-3 max-w-xs text-[13px] leading-6 text-stone-400">
                            Discover local pizza shops and get hot, fresh pizza delivered to
                            your door.
                        </p>

                        {/* Social links */}
                        <div className="mt-4 flex flex-wrap items-center gap-2">
                            {SOCIALS.map(({ label, href, icon: Icon }) => (
                                <a
                                    key={label}
                                    href={href}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`PizzaHub on ${label}`}
                                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-stone-300 transition-all duration-300 hover:-translate-y-0.5 hover:border-transparent hover:bg-gradient-to-br hover:from-orange-500 hover:to-red-600 hover:text-white hover:shadow-lg hover:shadow-orange-500/30"
                                >
                                    <Icon className="h-4 w-4" />
                                </a>
                            ))}

                            <Link
                                href="/menu"
                                className="group relative ml-1 inline-flex h-9 items-center gap-1.5 overflow-hidden rounded-lg bg-gradient-to-r from-orange-500 to-red-600 px-3.5 text-xs font-bold text-white shadow-md shadow-orange-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                            >
                                <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />

                                <span className="relative">
                                    Explore Pizza Menu
                                </span>

                                <ArrowUpRight
                                    size={14}
                                    className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
                            </Link>
                        </div>
                    </motion.div>

                    {/* Explore + Account */}
                    <motion.nav variants={rise} aria-label="Explore">
                        <FooterTitle>Explore</FooterTitle>

                        <ul className="mt-3 space-y-2">
                            {[...EXPLORE_LINKS, ...accountLinks].map((link) => (
                                <FooterLink
                                    key={link.label}
                                    href={link.href}
                                >
                                    {link.label}
                                </FooterLink>
                            ))}
                        </ul>
                    </motion.nav>

                    {/* Categories */}
                    <motion.nav variants={rise} aria-label="Categories">
                        <FooterTitle>Categories</FooterTitle>

                        <ul className="mt-3 space-y-2">
                            {CATEGORY_LINKS.map(({ label, name }) => (
                                <FooterLink
                                    key={name}
                                    href={`/menu?category=${encodeURIComponent(name)}`}
                                >
                                    {label}
                                </FooterLink>
                            ))}
                        </ul>
                    </motion.nav>

                    {/* Contact */}
                    <motion.div
                        variants={rise}
                        className="col-span-2 lg:col-span-1"
                    >
                        <FooterTitle>Contact</FooterTitle>

                        <ul className="mt-3 grid grid-cols-1 gap-2.5 text-[13px] min-[420px]:grid-cols-2 lg:grid-cols-1">

                            <ContactRow icon={Mail}>
                                <a
                                    href={`mailto:${CONTACT.email}`}
                                    className="break-all transition-colors hover:text-orange-400"
                                >
                                    {CONTACT.email}
                                </a>
                            </ContactRow>

                            <ContactRow icon={Phone}>
                                <a
                                    href={`tel:${CONTACT.phone.replace(/[^\d+]/g, "")}`}
                                    className="transition-colors hover:text-orange-400"
                                >
                                    {CONTACT.phone}
                                </a>
                            </ContactRow>

                            <ContactRow icon={MapPin}>
                                <span>{CONTACT.address}</span>
                            </ContactRow>

                            <ContactRow icon={Clock}>
                                <span>{CONTACT.hours}</span>
                            </ContactRow>

                        </ul>
                    </motion.div>

                </motion.div>

                {/* Bottom bar */}
                <div className="flex items-center justify-between gap-3 border-t border-white/10 py-4">

                    <p className="text-[11px] text-stone-500 sm:text-xs">
                        &copy; {currentYear ?? "2026"} PizzaHub. All rights reserved.
                    </p>

                    <button
                        type="button"
                        onClick={scrollToTop}
                        aria-label="Back to top"
                        className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-2 text-xs font-bold text-stone-300 transition-all duration-300 hover:border-orange-400/50 hover:bg-white/[0.08] hover:text-white sm:px-4 sm:py-2"
                    >
                        <span className="hidden sm:inline">
                            Back to top
                        </span>

                        <ArrowUp
                            size={15}
                            className="transition-transform duration-300 group-hover:-translate-y-0.5"
                        />
                    </button>

                </div>
            </div>
        </footer>
    );
}

/* ──────────────────────────────────────────────────────────────────── */
/* Suspense Wrapper                                                     */
/* ──────────────────────────────────────────────────────────────────── */

export function Footer() {
    return (
        <Suspense fallback={null}>
            <FooterContent />
        </Suspense>
    );
}

/* ─────────────── Small helpers ─────────────── */

function FooterTitle({ children }: { children: React.ReactNode }) {
    return (
        <h3 className="flex items-center gap-2 text-[11px] font-black uppercase tracking-[0.2em] text-white">
            <span className="h-1 w-4 rounded-full bg-gradient-to-r from-orange-500 to-red-600" />
            {children}
        </h3>
    );
}

function FooterLink({
    href,
    children,
}: {
    href: string;
    children: React.ReactNode;
}) {
    return (
        <li>
            <Link
                href={href}
                className="group inline-flex items-center gap-1.5 text-[13px] text-stone-400 transition-all duration-300 hover:translate-x-1 hover:text-orange-400"
            >
                <span className="h-px w-0 bg-orange-400 transition-all duration-300 group-hover:w-2.5" />
                {children}
            </Link>
        </li>
    );
}

function ContactRow({
    icon: Icon,
    children,
}: {
    icon: React.ComponentType<{ className?: string; size?: number }>;
    children: React.ReactNode;
}) {
    return (
        <li className="flex min-w-0 items-start gap-2.5 text-stone-400">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-orange-500/10 text-orange-400 ring-1 ring-orange-400/15">
                <Icon size={14} />
            </span>

            <span className="min-w-0 pt-1 leading-5">
                {children}
            </span>
        </li>
    );
}

/* ─────────────── Brand icons ─────────────── */

function XIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className={className}
        >
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
        </svg>
    );
}

function FacebookIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
            className={className}
        >
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
        </svg>
    );
}

function InstagramIcon({ className }: { className?: string }) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className={className}
        >
            <rect x="3" y="3" width="18" height="18" rx="5" />
            <circle cx="12" cy="12" r="4" />
            <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
        </svg>
    );
}
