import { NextResponse, type NextRequest } from "next/server";

import { auth } from "@/lib/auth";
import { roleHome } from "@/lib/roleHome";

type UserRole = "admin" | "vendor" | "customer";

interface SessionUser {
    role?: string;
    isBlocked?: boolean;
}

const ROLE_PREFIXES: { prefix: string; role: UserRole }[] = [
    { prefix: "/admin", role: "admin" },
    { prefix: "/vendor", role: "vendor" },
    { prefix: "/customer", role: "customer" },
    { prefix: "/checkout", role: "customer" },
];

const VALID_ROLES: UserRole[] = ["admin", "vendor", "customer"];

function redirectTo(request: NextRequest, path: string) {
    return NextResponse.redirect(new URL(path, request.url));
}

// Tries twice, so a slow first database connection does not look like "logged out"
async function readSession(request: NextRequest) {
    for (let attempt = 1; attempt <= 2; attempt++) {
        try {
            const session = await auth.api.getSession({ headers: request.headers });

            return {
                user: session?.user as SessionUser | undefined,
                failed: false,
            };
        } catch (error) {
            console.error(`Proxy session check failed (attempt ${attempt}):`, error);
        }
    }

    return { user: undefined, failed: true };
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    const { user, failed } = await readSession(request);

    // The session could not be verified at all (database problem, not "logged out").
    // Do not send a logged-in user to Sign In; ask them to retry instead.
    if (failed) {
        return new NextResponse(
            "We could not verify your session right now. Please refresh the page.",
            { status: 503, headers: { "Retry-After": "2" } }
        );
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

    // 3. Opening another role's pages sends the user to their own dashboard
    const rule = ROLE_PREFIXES.find(
        ({ prefix }) => pathname === prefix || pathname.startsWith(`${prefix}/`)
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