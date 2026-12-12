"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, Pizza, X } from "lucide-react";

import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import type { NavLink } from "@/types/auth";

interface MobileMenuProps {
    links: NavLink[];
    isLoggedIn: boolean;
}

export function MobileMenu({
    links,
    isLoggedIn,
}: MobileMenuProps) {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const closeMenu = () => setOpen(false);

    // Close the drawer whenever the route changes (including browser back)
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    // Close menu on Escape and prevent background scrolling
    useEffect(() => {
        if (!open) return;

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                closeMenu();
            }
        };

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.body.style.overflow = previousOverflow;
            document.removeEventListener("keydown", handleEscape);
        };
    }, [open]);

    return (
        <div className="md:hidden">
            {/* Hamburger Button */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={open}
                aria-controls="mobile-navigation"
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-100 bg-white text-stone-800 shadow-sm transition hover:border-orange-300 hover:bg-orange-50 hover:text-orange-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/50"
            >
                <Menu size={21} />
            </button>

            {/* Background Overlay */}
            <button
                type="button"
                aria-label="Close navigation menu"
                onClick={closeMenu}
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
                className={`
                    fixed inset-0 z-[60] bg-stone-950/55 backdrop-blur-sm
                    transition-opacity duration-300
                    ${open ? "visible opacity-100" : "invisible opacity-0"}
                `}
            />

            {/* Drawer */}
            <aside
                id="mobile-navigation"
                aria-label="Mobile navigation"
                aria-hidden={!open}
                inert={!open}
                className={`
                    fixed left-0 top-0 z-[70] flex h-dvh w-[min(20rem,86vw)]
                    flex-col overflow-hidden rounded-r-3xl bg-[#FFF8EE]
                    px-5 pt-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]
                    shadow-2xl transition-transform duration-300 ease-out
                    ${open ? "translate-x-0" : "-translate-x-full"}
                `}
            >
                {/* Decorative glows and watermark */}
                <div className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-orange-300/30 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-20 -left-16 h-60 w-60 rounded-full bg-red-300/25 blur-3xl" />
                <Pizza
                    aria-hidden="true"
                    strokeWidth={1.2}
                    className="pointer-events-none absolute -bottom-10 -right-10 h-56 w-56 -rotate-12 text-orange-500/[0.07]"
                />

                {/* Drawer Header */}
                <div className="relative flex items-center justify-between">
                    <Logo />

                    <button
                        type="button"
                        onClick={closeMenu}
                        aria-label="Close menu"
                        className="flex h-10 w-10 items-center justify-center rounded-xl border border-orange-100 bg-white text-stone-600 shadow-sm transition hover:border-orange-300 hover:text-orange-600 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/50"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="relative my-5 h-px bg-gradient-to-r from-transparent via-orange-300 to-transparent" />

                {/* Navigation Links */}
                <nav className="relative min-h-0 flex-1 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                    <p className="mb-3 px-1 text-[10px] font-black uppercase tracking-[0.22em] text-stone-400">
                        Menu
                    </p>

                    <NavLinks
                        links={links}
                        mobile
                        onNavigate={closeMenu}
                    />
                </nav>

                {/* Authentication Links */}
                {!isLoggedIn && (
                    <div className="relative mt-5 flex flex-col gap-2.5 border-t border-orange-200/80 pt-5">
                        <Link
                            href="/sign-in"
                            onClick={closeMenu}
                            className="rounded-xl border border-orange-200 bg-white px-4 py-3 text-center text-sm font-bold text-stone-800 transition hover:border-orange-400 hover:text-orange-600"
                        >
                            Sign In
                        </Link>

                        <Link
                            href="/sign-up"
                            onClick={closeMenu}
                            className="group relative flex items-center justify-center gap-1.5 overflow-hidden rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-4 py-3 text-center text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition active:scale-[0.98]"
                        >
                            <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                            <span className="relative">Sign Up</span>
                            <ArrowUpRight size={16} className="relative" />
                        </Link>
                    </div>
                )}

                {/* Bottom Branding */}
                <div className="relative mt-5 border-t border-orange-200/80 pt-4">
                    <p className="text-[11px] font-black uppercase tracking-[0.22em] text-orange-600">
                        Fresh. Hot. Delicious.
                    </p>

                    <p className="mt-1 text-xs text-stone-400">
                        © {new Date().getFullYear()} PizzaHub
                    </p>
                </div>
            </aside>
        </div>
    );
}