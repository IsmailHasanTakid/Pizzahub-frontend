
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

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

    const [isScrolled, setIsScrolled] = useState(false);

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
                "sticky top-0 z-50 w-full border-b transition-all duration-300",
                isScrolled
                    ? "border-orange-200 bg-[#FFF8EE]/95 shadow-md backdrop-blur-md"
                    : "border-transparent bg-[#FFF8EE]"
            )}
        >
            <nav
                className={cn(
                    "mx-auto flex max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8",
                    "transition-all duration-300",
                    isScrolled ? "h-16" : "h-[76px]"
                )}
            >
                {/* Left: Logo */}
                <div className="flex items-center">
                    <Logo />
                </div>

                {/* Center: Desktop Navigation */}
                <div className="hidden md:block">
                    {!isPending && <NavLinks links={links} />}
                </div>

                {/* Right: Mobile Menu + Authentication */}
                <div className="flex items-center gap-3">
                    {!isPending && (
                        <div className="md:hidden">
                            <MobileMenu
                                links={links}
                                isLoggedIn={isLoggedIn}
                            />
                        </div>
                    )}

                    {isPending ? (
                        <div className="h-10 w-10 animate-pulse rounded-full bg-orange-200" />
                    ) : user ? (
                        <div className="hidden md:block">
                            <UserMenu user={user} />
                        </div>
                    ) : (
                        <div className="hidden items-center gap-3 md:flex">
                            <Link
                                href="/sign-in"
                                className="rounded-lg px-4 py-2.5 text-sm font-semibold text-stone-700 transition hover:bg-orange-100 hover:text-red-700"
                            >
                                Sign In
                            </Link>

                            <Link
                                href="/sign-up"
                                className="rounded-lg bg-red-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-red-800 hover:shadow-md"
                            >
                                Get Started
                            </Link>
                        </div>
                    )}
                </div>
            </nav>


            {user?.isBlocked && (
                <div className="border-t border-red-200 bg-red-50 px-4 py-2 text-center text-sm font-medium text-red-700">
                    Your account has been blocked. Please contact support.
                </div>
            )}
        </header>
    );
}
