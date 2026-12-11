import { apiFetch } from "./api";
import type {
    AdminStats, AdminUser, AdminMenuItem, AdminTransaction, Pagination,
    AdminUserDetail,
} from "@/types/admin";

const qs = (params: Record<string, string | number | undefined>) => {
    const sp = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
        if (v !== undefined && v !== "") sp.set(k, String(v));
    });
    return sp.toString();
};

export const adminApi = {
    stats: () => apiFetch<{ data: AdminStats }>("/api/admin/stats"),

    users: (p: { page?: number; search?: string; role?: string }) =>
        apiFetch<{ data: AdminUser[]; pagination: Pagination & { totalUsers: number } }>(
            `/api/admin/users?${qs({ limit: 10, ...p })}`
        ),
    user: (id: string) =>
        apiFetch<{ data: AdminUserDetail }>(`/api/admin/users/${id}`),
    blockUser: (id: string) =>
        apiFetch(`/api/admin/users/${id}/block`, { method: "PATCH" }),
    unblockUser: (id: string) =>
        apiFetch(`/api/admin/users/${id}/unblock`, { method: "PATCH" }),

    menuItems: (p: { page?: number; search?: string; status?: string }) =>
        apiFetch<{ data: AdminMenuItem[]; pagination: Pagination & { totalMenuItems: number } }>(
            `/api/admin/menu-items?${qs({ limit: 10, ...p })}`
        ),
    approveItem: (id: string) =>
        apiFetch(`/api/admin/menu-items/${id}/approve`, { method: "PATCH" }),
    rejectItem: (id: string) =>
        apiFetch(`/api/admin/menu-items/${id}/reject`, { method: "PATCH" }),
    setItemStatus: (id: string, status: "approved" | "inactive") =>
        apiFetch(`/api/admin/menu-items/${id}/status`, {
            method: "PATCH",
            body: { status },
        }),
    deleteItem: (id: string) =>
        apiFetch(`/api/admin/menu-items/${id}`, { method: "DELETE" }),

    transactions: (p: { page?: number; status?: string }) =>
        apiFetch<{
            data: AdminTransaction[];
            totalRevenue: number;
            pagination: Pagination & { totalTransactions: number };
        }>(`/api/admin/transactions?${qs({ limit: 10, ...p })}`),
};