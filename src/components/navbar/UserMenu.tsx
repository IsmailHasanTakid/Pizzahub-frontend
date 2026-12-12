"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
    LayoutDashboard,
    Settings,
    LogOut,
    Crown,
    ChevronDown,
    Loader2,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

import {
    DASHBOARD_PATH,
    PROFILE_PATH,
    isValidRole,
} from "./nav-config";

interface UserMenuProps {
    user: {
        name: string;
        email: string;
        image?: string | null;
        role?: string | null;
        subscriptionPlan?: string | null;
    };
}

export function UserMenu({ user }: UserMenuProps) {
    const router = useRouter();
    const menuRef = useRef<HTMLDivElement>(null);

    const [open, setOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState("");

    // Validate user role
    const role = isValidRole(user.role) ? user.role : null;

    // Check premium subscription
    const isPremium =
        role === "vendor" &&
        user.subscriptionPlan === "premium";

    // Generate user initials
    const initials = user.name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0])
        .join("")
        .toUpperCase();

    // Close dropdown when clicking outside or pressing Escape
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                menuRef.current &&
                !menuRef.current.contains(event.target as Node)
            ) {
                setOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === "Escape") {
                setOpen(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // Handle user logout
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

            setOpen(false);
            router.replace("/");
            router.refresh();

        } catch {
            setError("Logout failed. Please try again.");
            setLoggingOut(false);
        }
    };

    return (
        <div ref={menuRef} className="relative">

            {/* Profile Button */}
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                aria-expanded={open}
                aria-controls="user-profile-dropdown"
                aria-label="Open profile menu"
                className="group flex items-center gap-1.5 rounded-full p-0.5 transition hover:bg-orange-100/80 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/60 sm:pr-2"
            >
                {/* Avatar with a gradient ring */}
                <span className="relative">
                    <span className="block rounded-full bg-gradient-to-br from-orange-400 to-red-500 p-[2px] shadow-md shadow-orange-300/40 transition-transform duration-300 group-hover:scale-105">
                        {user.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={user.image}
                                alt={user.name}
                                className="h-9 w-9 rounded-full border-2 border-white object-cover"
                            />
                        ) : (
                            <span className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-orange-50 text-sm font-black text-red-700">
                                {initials || "U"}
                            </span>
                        )}
                    </span>

                    {isPremium && (
                        <span
                            title="Premium vendor"
                            className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-gradient-to-br from-amber-300 to-orange-500 text-white ring-2 ring-[#FFF8EE]"
                        >
                            <Crown size={9} strokeWidth={3} />
                        </span>
                    )}
                </span>

                <ChevronDown
                    size={16}
                    className={`hidden text-stone-500 transition-transform duration-300 sm:block ${open ? "rotate-180" : ""
                        }`}
                />
            </button>

            {/* Dropdown */}
            <div
                id="user-profile-dropdown"
                aria-hidden={!open}
                inert={!open}
                className={`
                    absolute right-0 top-full z-50 mt-3 w-[min(17rem,calc(100vw-2rem))] origin-top-right
                    overflow-hidden rounded-2xl border border-orange-100
                    bg-white p-2 shadow-[0_24px_60px_-18px_rgba(124,45,18,0.35)]
                    transition-all duration-200
                    ${open
                        ? "visible translate-y-0 scale-100 opacity-100"
                        : "invisible -translate-y-2 scale-95 opacity-0"
                    }
                `}
            >

                {/* User Information */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-br from-orange-50 via-orange-50 to-red-50 p-3.5">
                    <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 rounded-full bg-orange-300/30 blur-2xl" />

                    <p className="relative truncate text-sm font-black text-stone-900">
                        {user.name}
                    </p>

                    <p className="relative truncate text-xs text-stone-500">
                        {user.email}
                    </p>

                    <div className="relative mt-2.5 flex flex-wrap gap-1.5">
                        {role && (
                            <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold capitalize text-red-700 shadow-sm ring-1 ring-orange-100">
                                {role}
                            </span>
                        )}

                        {isPremium && (
                            <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-2.5 py-1 text-[11px] font-bold text-white shadow-sm">
                                <Crown size={11} />
                                Premium
                            </span>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                {role && (
                    <div className="mt-2 space-y-0.5">
                        <MenuLink
                            href={DASHBOARD_PATH[role]}
                            icon={LayoutDashboard}
                            onClick={() => setOpen(false)}
                        >
                            Dashboard
                        </MenuLink>

                        <MenuLink
                            href={PROFILE_PATH[role]}
                            icon={Settings}
                            onClick={() => setOpen(false)}
                        >
                            Profile Settings
                        </MenuLink>
                    </div>
                )}

                {/* Error */}
                {error && (
                    <p
                        role="alert"
                        className="px-3 py-2 text-xs text-red-600"
                    >
                        {error}
                    </p>
                )}

                {/* Logout */}
                <div className="mt-2 border-t border-orange-100 pt-2">
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="group flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-bold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-red-50 text-red-500 transition group-hover:bg-red-500 group-hover:text-white">
                            {loggingOut ? (
                                <Loader2 size={16} className="animate-spin" />
                            ) : (
                                <LogOut size={16} />
                            )}
                        </span>

                        {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                </div>
            </div>
        </div>
    );
}

// Dropdown row with a small icon box
function MenuLink({
    href,
    icon: Icon,
    onClick,
    children,
}: {
    href: string;
    icon: React.ComponentType<{ size?: number }>;
    onClick: () => void;
    children: React.ReactNode;
}) {
    return (
        <Link
            href={href}
            onClick={onClick}
            className="group flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-stone-700 transition hover:bg-orange-50 hover:text-orange-700"
        >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-orange-50 text-orange-600 transition group-hover:bg-gradient-to-br group-hover:from-orange-500 group-hover:to-red-600 group-hover:text-white">
                <Icon size={16} />
            </span>
            {children}
        </Link>
    );
}