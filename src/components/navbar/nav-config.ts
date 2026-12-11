import type { NavLink, Role } from "@/types/auth";

export const DASHBOARD_PATH: Record<Role, string> = {
    customer: "/customer/dashboard",
    vendor: "/vendor/dashboard",
    admin: "/admin/dashboard",
};

export const PROFILE_PATH: Record<Role, string> = {
    customer: "/customer/settings",
    vendor: "/vendor/settings",
    admin: "/admin/settings",
};

export const NAV_LINKS: NavLink[] = [
    { label: "Home", href: "/" },
    { label: "Browse Menu", href: "/menu" },

    // Customer
    { label: "My Orders", href: "/customer/orders", roles: ["customer"] },
    { label: "Favorites", href: "/customer/favorites", roles: ["customer"] },

    // Vendor
    { label: "My Menu Items", href: "/vendor/menu", roles: ["vendor"] },
    { label: "Customer Orders", href: "/vendor/orders", roles: ["vendor"] },

    // Admin
    { label: "Manage Users", href: "/admin/users", roles: ["admin"] },
    { label: "Manage Menu", href: "/admin/menu-items", roles: ["admin"] },
];

export function isValidRole(role: unknown): role is Role {
    return role === "customer" || role === "vendor" || role === "admin";
}

export function getVisibleLinks(role?: Role): NavLink[] {
    return NAV_LINKS.filter((link) => {
        if (!link.roles) return true;
        return role ? link.roles.includes(role) : false;
    });
}