"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Menu,
    X,
    LayoutDashboard,
    Settings,
    LogOut,
    Crown,
} from "lucide-react";

import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { authClient } from "@/lib/auth-client";
import { DASHBOARD_PATH, PROFILE_PATH, isValidRole } from "./nav-config";
import type { NavLink } from "@/types/auth";

interface MobileMenuProps {
    links: NavLink[];
    isLoggedIn: boolean;
    user?: {
        name: string;
        email: string;
        image?: string | null;
        role?: string | null;
        subscriptionPlan?: string | null;
    };
}

export function MobileMenu({ links, isLoggedIn, user }: MobileMenuProps) {
    const router = useRouter();

    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    const closeMenu = () => setOpen(false);

    const role = user && isValidRole(user.role) ? user.role : null;
    const isPremium = role === "vendor" && user?.subscriptionPlan === "premium";

    const initials = (user?.name ?? "")
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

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

    // Logout
    const handleLogout = async () => {
        setLoggingOut(true);
        setError("");

        try {
            const { error: signOutError } = await authClient.signOut();

            if (signOutError) {
                setError(signOutError.message || "Logout failed.");
                setLoggingOut(false);
                return;
            }

            closeMenu();
            setLoggingOut(false);
            router.replace("/");
            router.refresh();
        } catch {
            setError("Logout failed. Please try again.");
            setLoggingOut(false);
        }
    };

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
                    flex-col overflow-y-auto bg-[#FFF8EE] p-5 shadow-2xl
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
                    <NavLinks links={links} mobile onNavigate={closeMenu} />
                </nav>

                {/* Logged-in user section */}
                {isLoggedIn && user && (
                    <div className="mt-6 border-t border-orange-200 pt-6">
                        {/* User card */}
                        <div className="flex items-center gap-3 rounded-2xl bg-orange-50 p-3">
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt={user.name}
                                    className="h-11 w-11 shrink-0 rounded-full border-2 border-orange-200 object-cover"
                                />
                            ) : (
                                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-orange-200 bg-white font-bold text-red-700">
                                    {initials || "U"}
                                </span>
                            )}

                            <div className="min-w-0">
                                <p className="truncate text-sm font-bold text-stone-900">
                                    {user.name}
                                </p>
                                <p className="truncate text-xs text-stone-500">
                                    {user.email}
                                </p>
                                <div className="mt-1.5 flex flex-wrap gap-1.5">
                                    {role && (
                                        <span className="rounded-full bg-white px-2 py-0.5 text-[11px] font-semibold capitalize text-red-700">
                                            {role}
                                        </span>
                                    )}
                                    {isPremium && (
                                        <span className="flex items-center gap-1 rounded-full bg-orange-500 px-2 py-0.5 text-[11px] font-semibold text-white">
                                            <Crown size={11} />
                                            Premium
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Dashboard + Profile */}
                        {role && (
                            <div className="mt-3 space-y-1">
                                <Link
                                    href={DASHBOARD_PATH[role]}
                                    onClick={closeMenu}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-red-700"
                                >
                                    <LayoutDashboard size={18} />
                                    Dashboard
                                </Link>

                                <Link
                                    href={PROFILE_PATH[role]}
                                    onClick={closeMenu}
                                    className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-red-700"
                                >
                                    <Settings size={18} />
                                    Profile Settings
                                </Link>
                            </div>
                        )}

                        {error && (
                            <p role="alert" className="px-3 py-2 text-xs text-red-600">
                                {error}
                            </p>
                        )}

                        {/* Logout */}
                        <button
                            type="button"
                            onClick={handleLogout}
                            disabled={loggingOut}
                            className="mt-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            <LogOut size={18} />
                            {loggingOut ? "Logging out..." : "Logout"}
                        </button>
                    </div>
                )}

                {/* Authentication Links (logged out) */}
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