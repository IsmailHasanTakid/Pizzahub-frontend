
import type { NavLink, Role } from "@/types/auth";

// Role অনুযায়ী Dashboard path
export const DASHBOARD_PATH: Record<Role, string> = {
    customer: "/dashboard/customer",
    vendor: "/dashboard/vendor",
    admin: "/dashboard/admin",
};

// Role অনুযায়ী Profile path
export const PROFILE_PATH: Record<Role, string> = {
    customer: "/dashboard/customer/profile",
    vendor: "/dashboard/vendor/profile",
    admin: "/dashboard/admin/profile",
};

// Navbar-এর navigation links
export const NAV_LINKS: NavLink[] = [
    {
        label: "Home",
        href: "/",
    },
    {
        label: "Browse Menu",
        href: "/menu",
    },
    {
        label: "Categories",
        href: "/#categories",
    },
    {
        label: "How It Works",
        href: "/#how-it-works",
    },
    {
        label: "My Orders",
        href: "/dashboard/customer/orders",
        roles: ["customer"],
    },
    {
        label: "My Menu Items",
        href: "/dashboard/vendor/menu-items",
        roles: ["vendor"],
    },
    {
        label: "Manage Users",
        href: "/dashboard/admin/users",
        roles: ["admin"],
    },
];

// Valid role যাচাই
export function isValidRole(role: unknown): role is Role {
    return (
        role === "customer" ||
        role === "vendor" ||
        role === "admin"
    );
}

// User-এর role অনুযায়ী visible links বের করা
export function getVisibleLinks(role?: Role): NavLink[] {
    return NAV_LINKS.filter((link) => {
        if (!link.roles) return true;

        return role ? link.roles.includes(role) : false;
    });
}
