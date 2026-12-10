"use client";

import { useEffect, useMemo, useState } from "react";
import {
    CalendarDays,
    CheckCircle,
    Clock,
    Filter,
    Loader2,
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
        <div>
            {/* Heading */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <h1 className="text-3xl font-black tracking-tight">Customer Orders</h1>
                    <p className="mt-2 text-sm text-stone-500">
                        Review customer orders and respond to pending requests.
                    </p>
                </div>

                <button
                    onClick={() => {
                        setReloadKey((key) => key + 1);
                        setStatsKey((key) => key + 1);
                    }}
                    disabled={loading}
                    className={btnOutline}
                >
                    <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total Orders" value={totalOrders} icon={ShoppingBag} loading={!stats} />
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
            <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="border-b border-stone-100 p-5 md:p-6">
                    <div className="flex flex-col gap-3 md:flex-row">
                        <div className="relative flex-1">
                            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search this page by customer, order ID or item..."
                                className={`${inputClass} pl-11`}
                            />
                        </div>

                        <div className="relative md:w-52">
                            <Filter size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                className={`${inputClass} appearance-none pl-11`}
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

                {loading ? (
                    <div className="space-y-4 p-5 md:p-6">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton key={index} className="h-48 w-full" />
                        ))}
                    </div>
                ) : visibleOrders.length === 0 ? (
                    <div className="px-5 py-20 text-center">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                            <Package size={30} />
                        </div>
                        <h3 className="mt-5 text-lg font-bold">No orders found</h3>
                        <p className="mt-2 text-sm text-stone-400">
                            {statusFilter === "all" && !search
                                ? "You haven't received any customer orders yet."
                                : "Try changing your search or status filter."}
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-stone-100">
                        {visibleOrders.map((order) => {
                            const customerName = getCustomerName(order.customer);

                            return (
                                <article key={order._id} className="p-5 transition hover:bg-stone-50/60 md:p-6">
                                    {/* Header */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-3">
                                                <h4 className="font-black">
                                                    Order #{order._id.slice(-6).toUpperCase()}
                                                </h4>
                                                <StatusBadge status={order.status} />
                                            </div>
                                            <p className="mt-2 text-xs text-stone-400">
                                                Requested on {formatDate(order.createdAt)}
                                            </p>
                                        </div>

                                        <p className="text-xl font-black text-red-600">
                                            {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                        </p>
                                    </div>

                                    {/* Details */}
                                    <div className="mt-5 grid gap-4 rounded-xl bg-stone-50 p-4 md:grid-cols-3">
                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Customer
                                            </p>
                                            <p className="mt-1 text-sm font-bold">{customerName}</p>
                                            <p className="mt-1 break-all text-xs text-stone-500">
                                                {order.customer?.email || "No email available"}
                                            </p>
                                            {order.phone && (
                                                <p className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
                                                    <Phone size={13} /> {order.phone}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Delivery
                                            </p>
                                            <p className="mt-1 flex items-center gap-2 text-sm font-bold">
                                                <CalendarDays size={15} className="text-orange-500" />
                                                {formatDateOnly(order.deliveryDate)}
                                            </p>
                                            <p className="mt-2 flex items-start gap-2 text-xs leading-5 text-stone-600">
                                                <MapPin size={14} className="mt-0.5 shrink-0 text-orange-500" />
                                                {order.deliveryAddress || "Address not available"}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Customer Message
                                            </p>
                                            <p className="mt-1 flex items-start gap-2 text-xs leading-5 text-stone-600">
                                                <MessageSquare size={14} className="mt-0.5 shrink-0 text-orange-500" />
                                                {order.message?.trim() || "No special instructions."}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Items */}
                                    <div className="mt-5">
                                        <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                                            Ordered Items
                                        </p>

                                        <div className="space-y-3">
                                            {order.items?.map((item, index) => (
                                                <div key={`${order._id}-${index}`} className="flex items-center gap-3">
                                                    {item.images?.[0] ? (
                                                        <img
                                                            src={item.images[0]}
                                                            alt={item.itemName}
                                                            className="h-12 w-12 rounded-xl object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                                                            <Pizza size={20} />
                                                        </div>
                                                    )}

                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-sm font-bold">{item.itemName}</p>
                                                        <p className="mt-0.5 text-xs text-stone-400">
                                                            {formatPrice(item.price)} × {item.quantity}
                                                        </p>
                                                    </div>

                                                    <p className="shrink-0 text-sm font-bold">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 pt-4">
                                        <p className="text-xs text-stone-400">
                                            {order.status === "pending"
                                                ? "This order is waiting for your response."
                                                : `This order is ${order.status}.`}
                                        </p>

                                        {order.status === "pending" && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => setDecision({ order, status: "rejected" })}
                                                    className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                                >
                                                    <XCircle size={15} /> Reject
                                                </button>

                                                <button
                                                    onClick={() => setDecision({ order, status: "accepted" })}
                                                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
                                                >
                                                    <CheckCircle size={15} /> Accept Order
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                <div className="px-5 pb-6">
                    <Pagination
                        page={page}
                        totalPages={pagination?.totalPages ?? 1}
                        disabled={loading}
                        onChange={setPage}
                    />
                </div>
            </section>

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