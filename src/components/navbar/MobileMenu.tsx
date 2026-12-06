
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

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
    const [open, setOpen] = useState(false);

    const closeMenu = () => setOpen(false);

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
                className="flex h-10 w-10 items-center justify-center rounded-lg text-stone-800 transition hover:bg-orange-100"
            >
                <Menu size={24} />
            </button>

            {/* Background Overlay */}
            <button
                type="button"
                aria-label="Close navigation menu"
                onClick={closeMenu}
                tabIndex={open ? 0 : -1}
                aria-hidden={!open}
                className={`
                    fixed inset-0 z-[60] bg-black/40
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
                    fixed left-0 top-0 z-[70] flex h-dvh w-[290px]
                    flex-col bg-[#FFF8EE] p-5 shadow-2xl
                    transition-transform duration-300 ease-in-out
                    ${open ? "translate-x-0" : "-translate-x-full"}
                `}
            >
                {/* Drawer Header */}
                <div className="flex items-center justify-between">
                    <Logo />

                    <button
                        type="button"
                        onClick={closeMenu}
                        aria-label="Close menu"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-stone-600 transition hover:bg-orange-100 hover:text-red-700"
                    >
                        <X size={22} />
                    </button>
                </div>

                <div className="my-6 border-t border-orange-200" />

                {/* Navigation Links */}
                <nav>
                    <NavLinks
                        links={links}
                        mobile
                        onNavigate={closeMenu}
                    />
                </nav>

                {/* Authentication Links */}
                {!isLoggedIn && (
                    <div className="mt-6 flex flex-col gap-3 border-t border-orange-200 pt-6">
                        <Link
                            href="/sign-in"
                            onClick={closeMenu}
                            className="rounded-xl border border-red-200 px-4 py-3 text-center text-sm font-semibold text-red-700 transition hover:bg-red-50"
                        >
                            Sign In
                        </Link>

                        <Link
                            href="/sign-up"
                            onClick={closeMenu}
                            className="rounded-xl bg-red-700 px-4 py-3 text-center text-sm font-semibold text-white shadow transition hover:bg-red-800"
                        >
                            Get Started
                        </Link>
                    </div>
                )}

                {/* Bottom Branding */}
                <div className="mt-auto border-t border-orange-200 pt-5">
                    <p className="text-xs font-medium text-stone-500">
                        FRESH. HOT. DELICIOUS.
                    </p>

                    <p className="mt-1 text-xs text-stone-400">
                        © {new Date().getFullYear()} PizzaHub
                    </p>
                </div>
            </aside>
        </div>
    );
}
