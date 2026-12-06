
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
                className="flex items-center gap-2 rounded-full p-1 transition hover:bg-orange-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-600"
            >
                {user.image ? (
                    <img
                        src={user.image}
                        alt={user.name}
                        className="h-10 w-10 rounded-full border-2 border-orange-200 object-cover"
                    />
                ) : (
                    <span className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-orange-200 bg-orange-100 font-bold text-red-700">
                        {initials || "U"}
                    </span>
                )}

                <ChevronDown
                    size={16}
                    className={`hidden text-stone-600 transition-transform sm:block ${open ? "rotate-180" : ""
                        }`}
                />
            </button>

            {/* Dropdown */}
            <div
                id="user-profile-dropdown"
                aria-hidden={!open}
                inert={!open}
                className={`
                    absolute right-0 top-full z-50 mt-3 w-64
                    rounded-2xl border border-orange-100
                    bg-white p-2 shadow-xl
                    transition-all duration-200
                    ${open
                        ? "visible translate-y-0 opacity-100"
                        : "invisible -translate-y-2 opacity-0"
                    }
                `}
            >

                {/* User Information */}
                <div className="rounded-xl bg-orange-50 p-3">
                    <p className="truncate text-sm font-bold text-stone-900">
                        {user.name}
                    </p>

                    <p className="truncate text-xs text-stone-500">
                        {user.email}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-2">
                        {role && (
                            <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold capitalize text-red-700">
                                {role}
                            </span>
                        )}

                        {isPremium && (
                            <span className="flex items-center gap-1 rounded-full bg-orange-500 px-2.5 py-1 text-xs font-semibold text-white">
                                <Crown size={12} />
                                Premium
                            </span>
                        )}
                    </div>
                </div>

                {/* Navigation */}
                {role && (
                    <div className="mt-2 space-y-1">
                        <Link
                            href={DASHBOARD_PATH[role]}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-red-700"
                        >
                            <LayoutDashboard size={18} />
                            Dashboard
                        </Link>

                        <Link
                            href={PROFILE_PATH[role]}
                            onClick={() => setOpen(false)}
                            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-stone-700 transition hover:bg-orange-50 hover:text-red-700"
                        >
                            <Settings size={18} />
                            Profile Settings
                        </Link>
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
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <LogOut size={18} />

                        {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                </div>
            </div>
        </div>
    );
}
