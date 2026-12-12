"use client";

import { useId } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronRight } from "lucide-react";

import { cn } from "@/lib/utils";
import type { NavLink } from "@/types/auth";

interface NavLinksProps {
    links: NavLink[];
    mobile?: boolean;
    onNavigate?: () => void;
}

export function NavLinks({
    links,
    mobile = false,
    onNavigate,
}: NavLinksProps) {
    const pathname = usePathname();
    const reduce = useReducedMotion();

    // Desktop and mobile lists are both mounted, so each needs its own pill id
    const pillId = useId();

    return (
        <ul
            className={cn(
                "flex",
                mobile ? "flex-col gap-1.5" : "items-center gap-1"
            )}
        >
            {links.map((link) => {
                const isHashLink = link.href.includes("#");

                const isActive =
                    !isHashLink &&
                    (link.href === "/"
                        ? pathname === "/"
                        : pathname === link.href ||
                        pathname.startsWith(`${link.href}/`));

                return (
                    <li key={link.href}>
                        <Link
                            href={link.href}
                            onClick={onNavigate}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "relative isolate text-sm font-semibold transition-colors duration-200",
                                "focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/60",
                                mobile
                                    ? "flex items-center rounded-xl px-4 py-3.5 text-base"
                                    : "block rounded-full px-3 py-2 lg:px-4",
                                isActive
                                    ? "text-orange-700"
                                    : "text-stone-600 hover:bg-orange-50/80 hover:text-orange-600"
                            )}
                        >
                            {/* Animated active pill */}
                            {isActive && (
                                <motion.span
                                    layoutId={`nav-pill-${pillId}`}
                                    transition={
                                        reduce
                                            ? { duration: 0 }
                                            : { type: "spring", stiffness: 380, damping: 32 }
                                    }
                                    className={cn(
                                        "absolute inset-0 -z-10 ring-1",
                                        mobile
                                            ? "rounded-xl bg-gradient-to-r from-orange-100 to-red-50 ring-orange-200/70"
                                            : "rounded-full bg-gradient-to-r from-orange-100 to-orange-50 shadow-sm ring-orange-200/70"
                                    )}
                                />
                            )}

                            {link.label}

                            {mobile && (
                                <ChevronRight
                                    className={cn(
                                        "ml-auto h-4 w-4 transition-transform",
                                        isActive ? "text-orange-500" : "text-stone-300"
                                    )}
                                />
                            )}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}