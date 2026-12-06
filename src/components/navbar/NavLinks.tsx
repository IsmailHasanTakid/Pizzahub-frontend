
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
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

    return (
        <ul
            className={cn(
                "flex",
                mobile ? "flex-col gap-1" : "items-center gap-2"
            )}
        >
            {links.map((link) => {

                // Hash links যেমন /#categories active হবে না
                const isHashLink = link.href.includes("#");

                // Active navigation link নির্ধারণ
                const isActive = !isHashLink && (
                    link.href === "/"
                        ? pathname === "/"
                        : pathname === link.href ||
                        pathname.startsWith(`${link.href}/`)
                );

                return (
                    <li key={link.href}>
                        <Link
                            href={link.href}
                            onClick={onNavigate}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                "relative block rounded-lg px-4 py-2.5",
                                "text-sm font-semibold transition-all duration-200",
                                isActive
                                    ? "text-red-700"
                                    : "text-stone-600 hover:bg-orange-50 hover:text-red-700",
                                mobile && "w-full px-4 py-3 text-base"
                            )}
                        >
                            {link.label}

                            {isActive && !mobile && (
                                <span className="absolute bottom-0 left-4 right-4 h-0.5 rounded-full bg-red-700" />
                            )}
                        </Link>
                    </li>
                );
            })}
        </ul>
    );
}
