
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    CheckCircle,
    Clock,
    Filter,
    MapPin,
    MessageSquare,
    Package,
    Phone,
    Pizza,
    RefreshCw,
    Search,
    ShoppingBag,
    XCircle,
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import {
    formatDate,
    formatDateOnly,
    formatPrice,
    getCustomerName,
} from "@/lib/format";
import { btnOutline, inputClass } from "@/lib/ui";
import type { Pagination as PaginationType, VendorOrder, VendorStats } from "@/lib/types";
import StatCard from "@/components/vendor/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import Pagination from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 10;

type Decision = { order: VendorOrder; status: "accepted" | "rejected" };

export default function VendorOrdersPage() {
    const [orders, setOrders] = useState<VendorOrder[]>([]);
    const [pagination, setPagination] = useState<PaginationType | null>(null);
    const [stats, setStats] = useState<VendorStats | null>(null);
    const [loading, setLoading] = useState(true);

    const [statusFilter, setStatusFilter] = useState("all");
    const [search, setSearch] = useState("");
    const [page, setPage] = useState(1);
    const [reloadKey, setReloadKey] = useState(0);
    const [statsKey, setStatsKey] = useState(0);

    const [decision, setDecision] = useState<Decision | null>(null);
    const [updating, setUpdating] = useState(false);

    // Orders (server-side status filter + pagination)
    useEffect(() => {
        let active = true;
        setLoading(true);

        (async () => {
            try {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(PAGE_SIZE),
                });

                if (statusFilter !== "all") params.set("status", statusFilter);

                const result = await apiFetch<{
                    data: VendorOrder[];
                    pagination: PaginationType;
                }>(`/api/vendor/orders?${params.toString()}`);

                if (!active) return;

                setOrders(result.data);
                setPagination(result.pagination);
            } catch (error) {
                if (active) toast.error(getErrorMessage(error, "Failed to load orders."));
            } finally {
                if (active) setLoading(false);
            }
        })();

        return () => {
            active = false;
        };
    }, [page, statusFilter, reloadKey]);

    // Stats for the top cards (counts all orders)
    useEffect(() => {
        let active = true;

        apiFetch<{ data: VendorStats }>("/api/vendor/orders/stats")
            .then((result) => {
                if (active) setStats(result.data);
            })
            .catch(() => undefined);

        return () => {
            active = false;
        };
    }, [statsKey]);

    // Search works on the orders of the current page
    const visibleOrders = useMemo(() => {
        const text = search.trim().toLowerCase();
        if (!text) return orders;

        return orders.filter((order) => {
            const haystack = [
                order._id,
                getCustomerName(order.customer),
                order.customer?.email ?? "",
                ...(order.items?.map((item) => item.itemName) ?? []),
            ]
                .join(" ")
                .toLowerCase();

            return haystack.includes(text);
        });
    }, [orders, search]);

    const byStatus = stats?.ordersByStatus;

    const totalOrders = byStatus
        ? Object.values(byStatus).reduce((sum, n) => sum + n, 0)
        : 0;

    const confirmDecision = async () => {
        if (!decision) return;

        const { order, status } = decision;

        try {
            setUpdating(true);

            await apiFetch(`/api/vendor/orders/${order._id}/status`, {
                method: "PATCH",
                body: { status },
            });

            toast.success(`Order ${status} successfully!`);

            // Update the list instantly
            setOrders((previous) =>
                statusFilter === "all"
                    ? previous.map((entry) =>
                        entry._id === order._id ? { ...entry, status } : entry
                    )
                    : previous.filter((entry) => entry._id !== order._id)
            );

            setStatsKey((key) => key + 1);
            setDecision(null);
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to update order."));
            setReloadKey((key) => key + 1);
            setDecision(null);
        } finally {
            setUpdating(false);
        }
    };

    return (
        <div className="w-full min-w-0 space-y-6 pb-8 sm:space-y-8 sm:pb-10">

            {/* Heading */}
            <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-5 py-7 shadow-xl shadow-indigo-950/10 sm:px-8 sm:py-9">
                <div className="pointer-events-none absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-28 left-1/3 -z-10 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

                <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-cyan-200 backdrop-blur-sm sm:text-xs">
                            <ShoppingBag size={14} />
                            Vendor Workspace
                            <span className="h-1 w-1 rounded-full bg-cyan-300" />
                            Order Management
                        </div>

                        <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl lg:text-4xl">
                            Customer Orders
                        </h1>

                        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                            Manage incoming orders, review customer requests, and keep your business running smoothly.
                        </p>
                    </div>

                    <button
                        onClick={() => {
                            setReloadKey((key) => key + 1);
                            setStatsKey((key) => key + 1);
                        }}
                        disabled={loading}
                        className="inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-3 text-sm font-bold text-white shadow-lg backdrop-blur-sm transition hover:border-cyan-300/40 hover:bg-white/15 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? "animate-spin" : ""}
                        />
                        Refresh Orders
                    </button>
                </div>

                <div className="absolute bottom-0 left-0 h-1 w-full bg-gradient-to-r from-blue-500 via-cyan-400 to-indigo-400" />
            </div>

            {/* Stats */}
            <section className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-indigo-500">
                            Performance Overview
                        </p>
                        <h2 className="mt-1 text-lg font-black tracking-tight text-slate-800 sm:text-xl">
                            Order Statistics
                        </h2>
                    </div>

                    <span className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-500 shadow-sm">
                        All Orders
                    </span>
                </div>

                <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-5 xl:grid-cols-4">
                    <StatCard
                        label="Total Orders"
                        value={totalOrders}
                        icon={ShoppingBag}
                        loading={!stats}
                    />

                    <StatCard
                        label="Pending"
                        value={byStatus?.pending ?? 0}
                        icon={Clock}
                        tone="bg-amber-50 text-amber-600"
                        loading={!stats}
                    />

                    <StatCard
                        label="Accepted"
                        value={byStatus?.accepted ?? 0}
                        icon={CheckCircle}
                        tone="bg-emerald-50 text-emerald-600"
                        loading={!stats}
                    />

                    <StatCard
                        label="Rejected"
                        value={byStatus?.rejected ?? 0}
                        icon={XCircle}
                        tone="bg-red-50 text-red-600"
                        loading={!stats}
                    />
                </div>
            </section>

            {/* Orders */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/50 sm:rounded-3xl">

                {/* Section Header */}
                <div className="flex flex-col justify-between gap-2 border-b border-slate-100 bg-gradient-to-r from-slate-50 to-white px-4 py-5 sm:flex-row sm:items-center sm:px-6">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                                <Package size={18} />
                            </div>
                            <div>
                                <h2 className="text-base font-black text-slate-800 sm:text-lg">
                                    Order Management
                                </h2>
                                <p className="mt-0.5 text-xs text-slate-400">
                                    Review and manage customer requests
                                </p>
                            </div>
                        </div>
                    </div>

                    <span className="inline-flex w-fit items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50/70 px-3 py-1.5 text-xs font-bold text-indigo-600">
                        <span className="h-1.5 w-1.5 rounded-full bg-indigo-500" />
                        {pagination?.totalItems ?? 0} Orders
                    </span>
                </div>

                {/* Filters */}
                <div className="border-b border-slate-100 bg-white p-4 sm:p-5 md:p-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_220px]">

                        <div className="relative min-w-0">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by customer, order ID or item..."
                                className={`${inputClass} w-full min-w-0 rounded-xl border-slate-200 bg-slate-50/70 pl-11 transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10`}
                            />
                        </div>

                        <div className="relative min-w-0">
                            <Filter
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className={`${inputClass} w-full appearance-none rounded-xl border-slate-200 bg-slate-50/70 pl-11 transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10`}
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="accepted">Accepted</option>
                                <option value="rejected">Rejected</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="space-y-4 p-4 sm:p-5 md:p-6">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton
                                key={index}
                                className="h-48 w-full rounded-2xl"
                            />
                        ))}
                    </div>
                ) : visibleOrders.length === 0 ? (

                    /* Empty State */
                    <div className="px-5 py-16 text-center sm:py-20">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-indigo-500 shadow-sm shadow-indigo-100/50">
                            <Package size={30} />
                        </div>

                        <h3 className="mt-5 text-lg font-black text-slate-800">
                            No orders found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-400">
                            {statusFilter === "all" && !search
                                ? "You haven't received any customer orders yet."
                                : "Try changing your search or status filter."}
                        </p>
                    </div>
                ) : (

                    /* Order List */
                    <div className="divide-y divide-slate-100">
                        {visibleOrders.map((order) => {
                            const customerName = getCustomerName(order.customer);

                            return (
                                <article
                                    key={order._id}
                                    className="group min-w-0 p-4 transition-colors duration-200 hover:bg-slate-50/70 sm:p-5 md:p-6"
                                >
                                    {/* Header */}
                                    <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600 transition group-hover:bg-indigo-100">
                                                    <ShoppingBag size={15} />
                                                </div>

                                                <h4 className="text-sm font-black tracking-tight text-slate-800 sm:text-base">
                                                    Order #{order._id.slice(-6).toUpperCase()}
                                                </h4>

                                                <StatusBadge status={order.status} />
                                            </div>

                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                                                <CalendarDays size={13} />
                                                Requested on {formatDate(order.createdAt)}
                                            </p>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                                Order Total
                                            </p>
                                            <p className="mt-0.5 text-xl font-black tracking-tight text-indigo-600 sm:text-2xl">
                                                {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Details */}
                                    <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 rounded-2xl border border-slate-100 bg-slate-50/80 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-3">

                                        {/* Customer */}
                                        <div className="min-w-0">
                                            <div className="mb-3 flex items-center gap-2">
                                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                                                    <ShoppingBag size={14} />
                                                </div>
                                                <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                                    Customer
                                                </p>
                                            </div>

                                            <p className="break-words text-sm font-bold text-slate-800">
                                                {customerName}
                                            </p>

                                            <p className="mt-1 break-all text-xs text-slate-500">
                                                {order.customer?.email || "No email available"}
                                            </p>

                                            {order.phone && (
                                                <p className="mt-2 flex items-center gap-1.5 break-all text-xs text-slate-500">
                                                    <Phone size={13} className="shrink-0 text-indigo-500" />
                                                    {order.phone}
                                                </p>
                                            )}
                                        </div>

                                        {/* Delivery */}
                                        <div className="min-w-0">
                                            <div className="mb-3 flex items-center gap-2">
                                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-cyan-100 text-cyan-600">
                                                    <MapPin size={14} />
                                                </div>
                                                <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                                    Delivery
                                                </p>
                                            </div>

                                            <p className="flex items-center gap-2 text-sm font-bold text-slate-800">
                                                <CalendarDays
                                                    size={15}
                                                    className="shrink-0 text-indigo-500"
                                                />
                                                {formatDateOnly(order.deliveryDate)}
                                            </p>

                                            <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-slate-600">
                                                <MapPin
                                                    size={14}
                                                    className="mt-0.5 shrink-0 text-indigo-500"
                                                />
                                                <span className="break-words">
                                                    {order.deliveryAddress || "Address not available"}
                                                </span>
                                            </p>
                                        </div>

                                        {/* Message */}
                                        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                                            <div className="mb-3 flex items-center gap-2">
                                                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                                                    <MessageSquare size={14} />
                                                </div>
                                                <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">
                                                    Customer Message
                                                </p>
                                            </div>

                                            <p className="flex items-start gap-2 text-xs leading-5 text-slate-600">
                                                <MessageSquare
                                                    size={14}
                                                    className="mt-0.5 shrink-0 text-indigo-500"
                                                />

                                                <span className="break-words">
                                                    {order.message?.trim() || "No special instructions."}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="mt-5 min-w-0">
                                        <div className="mb-3 flex items-center justify-between gap-2">
                                            <p className="text-xs font-black uppercase tracking-wider text-slate-500">
                                                Ordered Items
                                            </p>

                                            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">
                                                {order.items?.length ?? 0} Items
                                            </span>
                                        </div>

                                        <div className="space-y-3">
                                            {order.items?.map((item, index) => (
                                                <div
                                                    key={`${order._id}-${index}`}
                                                    className="flex min-w-0 items-center gap-3 rounded-xl border border-slate-100 bg-white p-2.5 transition hover:border-indigo-100 hover:bg-indigo-50/20 sm:p-3"
                                                >
                                                    {item.images?.[0] ? (
                                                        <img
                                                            src={item.images[0]}
                                                            alt={item.itemName}
                                                            className="h-11 w-11 shrink-0 rounded-xl object-cover ring-1 ring-slate-100 sm:h-12 sm:w-12"
                                                        />
                                                    ) : (
                                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-500 sm:h-12 sm:w-12">
                                                            <Pizza size={20} />
                                                        </div>
                                                    )}

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-bold text-slate-800">
                                                            {item.itemName}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-slate-400">
                                                            {formatPrice(item.price)} × {item.quantity}
                                                        </p>
                                                    </div>

                                                    <p className="shrink-0 text-right text-xs font-black text-slate-700 sm:text-sm">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-5 flex min-w-0 flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">

                                        <p className="text-xs leading-5 text-slate-400">
                                            {order.status === "pending"
                                                ? "This order is waiting for your response."
                                                : `This order is ${order.status}.`}
                                        </p>

                                        {order.status === "pending" && (
                                            <div className="grid grid-cols-2 gap-2 sm:flex sm:shrink-0">
                                                <button
                                                    onClick={() =>
                                                        setDecision({ order, status: "rejected" })
                                                    }
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-xs font-bold text-red-600 shadow-sm transition hover:border-red-300 hover:bg-red-50 sm:gap-2 sm:px-4"
                                                >
                                                    <XCircle size={15} />
                                                    Reject
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        setDecision({ order, status: "accepted" })
                                                    }
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 px-3 py-2.5 text-xs font-bold text-white shadow-sm shadow-emerald-500/20 transition hover:from-emerald-600 hover:to-teal-600 hover:shadow-md sm:gap-2 sm:px-4"
                                                >
                                                    <CheckCircle size={15} />
                                                    Accept Order
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                <div className="min-w-0 overflow-hidden border-t border-slate-100 bg-slate-50/50 px-3 pb-5 pt-4 sm:px-5 sm:pb-6">
                    <Pagination
                        page={page}
                        totalPages={pagination?.totalPages ?? 1}
                        disabled={loading}
                        onChange={setPage}
                    />
                </div>
            </section>

            {/* Confirmation Dialog */}
            <ConfirmDialog
                open={Boolean(decision)}
                title={decision?.status === "accepted" ? "Accept this order?" : "Reject this order?"}
                description={
                    decision
                        ? `Order #${decision.order._id.slice(-6).toUpperCase()} from ${getCustomerName(
                            decision.order.customer
                        )} will be marked as ${decision.status}. This can only be done once.`
                        : ""
                }
                confirmLabel={decision?.status === "accepted" ? "Accept Order" : "Reject Order"}
                destructive={decision?.status === "rejected"}
                loading={updating}
                onConfirm={confirmDecision}
                onCancel={() => setDecision(null)}
            />
        </div>
    );
}
