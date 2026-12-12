"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useSpring } from "framer-motion";
import { ArrowUpRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { useSession } from "@/lib/auth-client";

import type { Role } from "@/types/auth";

import { Logo } from "./Logo";
import { NavLinks } from "./NavLinks";
import { UserMenu } from "./UserMenu";
import { MobileMenu } from "./MobileMenu";

import {
    getVisibleLinks,
    isValidRole,
} from "./nav-config";

export function Navbar() {
    const { data: session, isPending } = useSession();
    const reduce = useReducedMotion();

    const [isScrolled, setIsScrolled] = useState(false);

    // Page scroll progress for the thin bar under the navbar
    const { scrollYProgress } = useScroll();
    const progress = useSpring(scrollYProgress, {
        stiffness: 120,
        damping: 30,
        mass: 0.3,
    });

    // Detect page scrolling
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 10);
        };

        handleScroll();

        window.addEventListener("scroll", handleScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", handleScroll);
        };
    }, []);

    // Get authenticated user
    const user = session?.user as
        | {
            name: string;
            email: string;
            image?: string | null;
            role?: string | null;
            isBlocked?: boolean;
            subscriptionPlan?: string | null;
        }
        | undefined;

    // Validate user role
    const role: Role | undefined = isValidRole(user?.role)
        ? user.role
        : undefined;

    // Get role-based navigation links
    const links = getVisibleLinks(role);

    const isLoggedIn = !!user;

    return (
        <header
            className={cn(
                "sticky top-0 z-50 w-full border-b transition-colors duration-300",
                isScrolled ? "border-orange-200/70" : "border-transparent"
            )}
        >


            <div
                aria-hidden="true"
                className={cn(
                    "absolute inset-0 -z-10 transition-all duration-300",
                    isScrolled
                        ? "bg-[#FFF8EE]/85 shadow-[0_8px_30px_-12px_rgba(124,45,18,0.25)] backdrop-blur-xl"
                        : "bg-[#FFF8EE]"
                )}
            />

            <nav className="mx-auto grid h-20 max-w-7xl grid-cols-[1fr_auto] items-center gap-3 px-4 py-5 sm:px-6 md:grid-cols-[1fr_auto_1fr] lg:px-8">
                {/* Left: Logo */}
                <div className="flex items-center">
                    <Logo />
                </div>

                {/* Center: Desktop Navigation */}
                {!isPending && (
                    <div className="hidden rounded-full border border-orange-100 bg-white/70 p-1 shadow-sm backdrop-blur md:block">
                        <NavLinks links={links} />
                    </div>
                )}

                {/* Right: Authentication and Mobile Menu */}
                <div className="flex items-center justify-self-end gap-2 sm:gap-3">
                    {isPending ? (
                        <div className="h-10 w-10 animate-pulse rounded-full bg-orange-200" />
                    ) : user ? (
                        <UserMenu user={user} />
                    ) : (
                        <div className="hidden items-center gap-2 md:flex">
                            <Link
                                href="/sign-in"
                                className="rounded-full px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-orange-100 hover:text-orange-700"
                            >
                                Sign In
                            </Link>

                            <Link
                                href="/sign-up"
                                className="group relative inline-flex items-center gap-1.5 overflow-hidden rounded-full bg-gradient-to-r from-orange-500 to-red-600 px-5 py-2.5 text-sm font-bold text-white shadow-md shadow-orange-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-orange-500/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                            >
                                <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                                <span className="relative">Sign Up</span>
                                <ArrowUpRight
                                    size={15}
                                    className="relative transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                                />
                            </Link>
                        </div>
                    )}

                    {!isPending && (
                        <MobileMenu
                            links={links}
                            isLoggedIn={isLoggedIn}
                        />
                    )}
                </div>
            </nav>

            {user?.isBlocked && (
                <div className="border-t border-red-200 bg-red-50 px-4 py-2 text-center text-sm font-medium text-red-700">
                    Your account has been blocked. Please contact support.
                </div>
            )}

            {/* Scroll progress bar */}
            {!reduce && (
                <motion.div
                    aria-hidden="true"
                    style={{ scaleX: progress, originX: 0 }}
                    className={cn(
                        "pointer-events-none absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-orange-500 to-red-600 transition-opacity duration-300",
                        isScrolled ? "opacity-100" : "opacity-0"
                    )}
                />
            )}
        </header>
    );
}