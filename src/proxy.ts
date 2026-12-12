
import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth";
import { roleHome } from "@/lib/roleHome";

type UserRole = "admin" | "vendor" | "customer";

interface SessionUser {
    role?: string;
    isBlocked?: boolean;
}

const ROLE_PREFIXES: {
    prefix: string;
    role: UserRole;
}[] = [
        { prefix: "/admin", role: "admin" },
        { prefix: "/vendor", role: "vendor" },
        { prefix: "/customer", role: "customer" },
        { prefix: "/checkout", role: "customer" },
    ];

const VALID_ROLES: UserRole[] = ["admin", "vendor", "customer"];

function redirectTo(request: NextRequest, path: string) {
    return NextResponse.redirect(new URL(path, request.url));
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    let user: SessionUser | undefined;

    try {
        const session = await auth.api.getSession({
            headers: request.headers,
        });

        user = session?.user as SessionUser | undefined;
    } catch (error) {
        console.error("Proxy session verification failed:", error);
    }

    // 1. Authentication required
    if (!user) {
        return redirectTo(request, "/sign-in");
    }

    // 2. Blocked accounts cannot access protected pages
    if (user.isBlocked === true) {
        return redirectTo(request, "/");
    }

    if (!VALID_ROLES.includes(user.role as UserRole)) {
        return redirectTo(request, "/");
    }

    const rule = ROLE_PREFIXES.find(
        ({ prefix }) =>
            pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (rule && user.role !== rule.role) {
        return redirectTo(request, roleHome(user.role));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/admin/:path*",
        "/vendor/:path*",
        "/customer/:path*",
        "/checkout/:path*",
        "/payment/:path*",
        "/menu/:path+",
    ],
};
