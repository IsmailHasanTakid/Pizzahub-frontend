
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
        <div className="w-full min-w-0 space-y-6 pb-6 sm:space-y-8 sm:pb-10">

            {/* Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                    <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                        Customer Orders
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-stone-500">
                        Review customer orders and respond to pending requests.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setReloadKey((key) => key + 1);
                        setStatsKey((key) => key + 1);
                    }}
                    disabled={loading}
                    className={`${btnOutline} w-full justify-center sm:w-auto`}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Stats */}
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

            {/* Orders */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">

                {/* Filters */}
                <div className="border-b border-stone-100 p-4 sm:p-5 md:p-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_200px]">

                        <div className="relative min-w-0">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                            />

                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by customer, order ID or item..."
                                className={`${inputClass} w-full min-w-0 pl-11`}
                            />
                        </div>

                        <div className="relative min-w-0">
                            <Filter
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                            />

                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className={`${inputClass} w-full appearance-none pl-11`}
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
                                className="h-48 w-full rounded-xl"
                            />
                        ))}
                    </div>
                ) : visibleOrders.length === 0 ? (

                    /* Empty State */
                    <div className="px-5 py-16 text-center sm:py-20">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                            <Package size={30} />
                        </div>

                        <h3 className="mt-5 text-lg font-bold">
                            No orders found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-400">
                            {statusFilter === "all" && !search
                                ? "You haven't received any customer orders yet."
                                : "Try changing your search or status filter."}
                        </p>
                    </div>
                ) : (

                    /* Order List */
                    <div className="divide-y divide-stone-100">
                        {visibleOrders.map((order) => {
                            const customerName = getCustomerName(order.customer);

                            return (
                                <article
                                    key={order._id}
                                    className="min-w-0 p-4 transition hover:bg-stone-50/60 sm:p-5 md:p-6"
                                >
                                    {/* Header */}
                                    <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div className="min-w-0">
                                            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                                                <h4 className="text-sm font-black sm:text-base">
                                                    Order #{order._id.slice(-6).toUpperCase()}
                                                </h4>

                                                <StatusBadge status={order.status} />
                                            </div>

                                            <p className="mt-2 text-xs text-stone-400">
                                                Requested on {formatDate(order.createdAt)}
                                            </p>
                                        </div>

                                        <p className="text-xl font-black text-red-600 sm:text-2xl">
                                            {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                        </p>
                                    </div>

                                    {/* Details */}
                                    <div className="mt-5 grid min-w-0 grid-cols-1 gap-4 rounded-xl bg-stone-50 p-4 sm:grid-cols-2 lg:grid-cols-3">

                                        {/* Customer */}
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Customer
                                            </p>

                                            <p className="mt-1 break-words text-sm font-bold">
                                                {customerName}
                                            </p>

                                            <p className="mt-1 break-all text-xs text-stone-500">
                                                {order.customer?.email || "No email available"}
                                            </p>

                                            {order.phone && (
                                                <p className="mt-2 flex items-center gap-1.5 break-all text-xs text-stone-500">
                                                    <Phone size={13} className="shrink-0" />
                                                    {order.phone}
                                                </p>
                                            )}
                                        </div>

                                        {/* Delivery */}
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Delivery
                                            </p>

                                            <p className="mt-1 flex items-center gap-2 text-sm font-bold">
                                                <CalendarDays
                                                    size={15}
                                                    className="shrink-0 text-orange-500"
                                                />
                                                {formatDateOnly(order.deliveryDate)}
                                            </p>

                                            <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-stone-600">
                                                <MapPin
                                                    size={14}
                                                    className="mt-0.5 shrink-0 text-orange-500"
                                                />
                                                <span className="break-words">
                                                    {order.deliveryAddress || "Address not available"}
                                                </span>
                                            </p>
                                        </div>

                                        {/* Message */}
                                        <div className="min-w-0 sm:col-span-2 lg:col-span-1">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Customer Message
                                            </p>

                                            <p className="mt-1 flex items-start gap-2 text-xs leading-5 text-stone-600">
                                                <MessageSquare
                                                    size={14}
                                                    className="mt-0.5 shrink-0 text-orange-500"
                                                />

                                                <span className="break-words">
                                                    {order.message?.trim() || "No special instructions."}
                                                </span>
                                            </p>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="mt-5 min-w-0">
                                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                                            Ordered Items
                                        </p>

                                        <div className="space-y-3">
                                            {order.items?.map((item, index) => (
                                                <div
                                                    key={`${order._id}-${index}`}
                                                    className="flex min-w-0 items-center gap-3"
                                                >
                                                    {item.images?.[0] ? (
                                                        <img
                                                            src={item.images[0]}
                                                            alt={item.itemName}
                                                            className="h-11 w-11 shrink-0 rounded-xl object-cover sm:h-12 sm:w-12"
                                                        />
                                                    ) : (
                                                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-500 sm:h-12 sm:w-12">
                                                            <Pizza size={20} />
                                                        </div>
                                                    )}

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-bold">
                                                            {item.itemName}
                                                        </p>

                                                        <p className="mt-0.5 text-xs text-stone-400">
                                                            {formatPrice(item.price)} × {item.quantity}
                                                        </p>
                                                    </div>

                                                    <p className="shrink-0 text-right text-xs font-bold sm:text-sm">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-5 flex min-w-0 flex-col gap-3 border-t border-stone-100 pt-4 sm:flex-row sm:items-center sm:justify-between">

                                        <p className="text-xs leading-5 text-stone-400">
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
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 sm:gap-2 sm:px-4"
                                                >
                                                    <XCircle size={15} />
                                                    Reject
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        setDecision({ order, status: "accepted" })
                                                    }
                                                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-500 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 sm:gap-2 sm:px-4"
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
                <div className="min-w-0 overflow-hidden px-3 pb-5 sm:px-5 sm:pb-6">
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
