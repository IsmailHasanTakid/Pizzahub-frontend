export type Role = "customer" | "vendor" | "admin";
export type MenuStatus = "pending" | "approved" | "rejected" | "inactive";

export interface ApiList<T> {
    success: boolean;
    message: string;
    data: T[];
}

export interface Pagination {
    currentPage: number;
    totalPages: number;
    limit: number;
}

export interface AdminStats {
    users: { total: number; customers: number; vendors: number; admins: number; blocked: number; active: number };
    orders: { total: number };
    menuItems: { total: number; pending: number; approved: number; rejected: number; inactive: number };
    transactions: { total: number };
}

export interface AdminUser {
    _id: string;
    name: string;
    email: string;
    role: Role;
    isBlocked?: boolean;
    subscriptionPlan?: "free" | "premium";
    businessName?: string;
    image?: string;
    createdAt: string;
}

export interface AdminMenuItem {
    _id: string;
    itemName: string;
    category: string;
    price: number;
    location: string;
    images: string[];
    status: MenuStatus;
    createdAt: string;
    vendor: { name: string; email: string; businessName?: string } | null;
}

export interface AdminTransaction {
    _id: string;
    plan: string;
    amount: number;
    currency: string;
    status: string;
    createdAt: string;
    vendor: { name: string; email: string; image?: string; businessName?: string } | null;
}

export interface AdminUserDetail extends AdminUser {
    subscriptionExpiresAt?: string;
    emailVerified?: boolean;
    updatedAt?: string;
    activity: { totalOrders: number; totalMenuItems: number };
}