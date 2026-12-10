"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    ArrowUpRight,
    CheckCircle,
    Clock,
    Crown,
    Package,
    Pizza,
    Plus,
    ShoppingBag,
} from "lucide-react";
import { toast } from "react-toastify";

import { useSession } from "@/lib/auth-client";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice, getCustomerName } from "@/lib/format";
import { btnPrimary } from "@/lib/ui";
import type { OrderStatus, VendorOrder, VendorStats } from "@/lib/types";
import StatCard from "@/components/vendor/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import { Skeleton } from "@/components/ui/skeleton";

const STATUS_COLORS: Record<OrderStatus, string> = {
    pending: "#f59e0b",
    accepted: "#10b981",
    rejected: "#ef4444",
    cancelled: "#a8a29e",
};

export default function VendorDashboardPage() {
    const { data: session } = useSession();
    const [stats, setStats] = useState<VendorStats | null>(null);
    const [orders, setOrders] = useState<VendorOrder[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;

        (async () => {
            try {
                const [statsRes, ordersRes] = await Promise.all([
                    apiFetch<{ data: VendorStats }>("/api/vendor/orders/stats"),
                    apiFetch<{ data: VendorOrder[] }>("/api/vendor/orders?page=1&limit=5"),
                ]);

                if (!active) return;

                setStats(statsRes.data);
                setOrders(ordersRes.data);
            } catch (error) {
                if (active) toast.error(getErrorMessage(error, "Failed to load dashboard."));
            } finally {
                if (active) setLoading(false);
            }
        })();

        return () => {
            active = false;
        };
    }, []);

    const dailyData = useMemo(
        () =>
            (stats?.last7Days ?? []).map((day) => ({
                day: new Date(`${day.date}T00:00:00Z`).toLocaleDateString("en-US", {
                    weekday: "short",
                    timeZone: "UTC",
                }),
                orders: day.orders,
            })),
        [stats]
    );

    const statusData = useMemo(
        () =>
            (Object.keys(STATUS_COLORS) as OrderStatus[]).map((key) => ({
                name: key,
                value: stats?.ordersByStatus?.[key] ?? 0,
                color: STATUS_COLORS[key],
            })),
        [stats]
    );

    const totalOrders = statusData.reduce((sum, item) => sum + item.value, 0);
    const isPremium = stats?.subscriptionPlan === "premium";
    const vendorName = session?.user?.name || "Pizza Vendor";

    return (
        <div className="space-y-8">
            {/* Welcome */}
            <section className="flex flex-col justify-between gap-5 rounded-3xl bg-gradient-to-r from-[#211b18] to-[#5a2a1c] p-7 text-white md:flex-row md:items-center md:p-9">
                <div>
                    <p className="mb-2 text-sm font-medium text-orange-300">Welcome back!</p>
                    <h1 className="text-2xl font-black md:text-3xl">Hello, {vendorName} 👋</h1>
                    <p className="mt-3 max-w-lg text-sm leading-6 text-stone-300">
                        Manage your menu, respond to orders and grow your pizza business from one place.
                    </p>
                </div>

                <Link href="/vendor/menu/add" className={btnPrimary}>
                    <Plus size={18} />
                    Add New Pizza
                </Link>
            </section>

            {/* Statistics */}
            <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    label="Total Menu Items"
                    value={stats?.totalMenuItems ?? 0}
                    icon={Pizza}
                    hint="All items you created"
                    loading={loading}
                />
                <StatCard
                    label="Active Menu Items"
                    value={stats?.activeMenuItems ?? 0}
                    icon={CheckCircle}
                    tone="bg-emerald-50 text-emerald-600"
                    hint="Approved and visible to customers"
                    loading={loading}
                />
                <StatCard
                    label="Pending Orders"
                    value={stats?.pendingOrders ?? 0}
                    icon={Clock}
                    tone="bg-amber-50 text-amber-600"
                    hint="Waiting for your response"
                    loading={loading}
                />
                <StatCard
                    label="Accepted Orders"
                    value={stats?.acceptedOrders ?? 0}
                    icon={ShoppingBag}
                    tone="bg-sky-50 text-sky-600"
                    hint="Orders you accepted"
                    loading={loading}
                />
            </section>

            {/* Charts */}
            <section className="grid gap-5 lg:grid-cols-3">
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm lg:col-span-2 md:p-6">
                    <h3 className="text-lg font-bold">Orders — Last 7 Days</h3>
                    <p className="mt-1 text-xs text-stone-400">New orders received each day</p>

                    <div className="mt-6 h-64">
                        {loading ? (
                            <Skeleton className="h-full w-full" />
                        ) : (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={dailyData}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1ede8" />
                                    <XAxis dataKey="day" tickLine={false} axisLine={false} fontSize={12} />
                                    <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} width={28} />
                                    <Tooltip cursor={{ fill: "#fff7ed" }} />
                                    <Bar dataKey="orders" fill="#ea580c" radius={[8, 8, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        )}
                    </div>
                </div>

                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm md:p-6">
                    <h3 className="text-lg font-bold">Order Status</h3>
                    <p className="mt-1 text-xs text-stone-400">Share of all your orders</p>

                    {loading ? (
                        <Skeleton className="mt-6 h-64 w-full" />
                    ) : totalOrders === 0 ? (
                        <div className="mt-6 flex h-64 flex-col items-center justify-center text-center text-sm text-stone-400">
                            <Package className="mb-2" size={28} />
                            No orders yet.
                        </div>
                    ) : (
                        <>
                            <div className="mt-4 h-44">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={statusData}
                                            dataKey="value"
                                            nameKey="name"
                                            innerRadius={50}
                                            outerRadius={80}
                                            paddingAngle={3}
                                        >
                                            {statusData.map((entry) => (
                                                <Cell key={entry.name} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>

                            <ul className="mt-3 grid grid-cols-2 gap-2 text-xs">
                                {statusData.map((item) => (
                                    <li key={item.name} className="flex items-center gap-2 capitalize text-stone-500">
                                        <span
                                            className="h-2.5 w-2.5 rounded-full"
                                            style={{ backgroundColor: item.color }}
                                        />
                                        {item.name}
                                        <span className="ml-auto font-bold text-stone-700">{item.value}</span>
                                    </li>
                                ))}
                            </ul>
                        </>
                    )}
                </div>
            </section>

            {/* Recent orders */}
            <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-stone-100 p-5 md:p-6">
                    <div>
                        <h3 className="text-lg font-bold">Recent Orders</h3>
                        <p className="mt-1 text-xs text-stone-400">Latest orders from your customers</p>
                    </div>

                    <Link
                        href="/vendor/orders"
                        className="flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
                    >
                        View All <ArrowUpRight size={16} />
                    </Link>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[680px] text-left text-sm">
                        <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-400">
                            <tr>
                                <th className="px-6 py-4">Order</th>
                                <th className="px-6 py-4">Customer</th>
                                <th className="px-6 py-4">Items</th>
                                <th className="px-6 py-4">Date</th>
                                <th className="px-6 py-4">Amount</th>
                                <th className="px-6 py-4">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                Array.from({ length: 4 }).map((_, index) => (
                                    <tr key={index}>
                                        <td colSpan={6} className="px-6 py-4">
                                            <Skeleton className="h-6 w-full" />
                                        </td>
                                    </tr>
                                ))
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-14 text-center text-stone-400">
                                        <Package className="mx-auto mb-2" size={28} />
                                        No orders yet.
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr key={order._id} className="transition hover:bg-stone-50">
                                        <td className="px-6 py-4 font-bold">
                                            #{order._id.slice(-6).toUpperCase()}
                                        </td>
                                        <td className="px-6 py-4 text-stone-600">
                                            {getCustomerName(order.customer)}
                                        </td>
                                        <td className="max-w-[220px] truncate px-6 py-4 text-stone-600">
                                            {order.items?.map((item) => item.itemName).filter(Boolean).join(", ") ||
                                                "Menu Item"}
                                        </td>
                                        <td className="px-6 py-4 text-stone-500">{formatDate(order.createdAt)}</td>
                                        <td className="px-6 py-4 font-bold">
                                            {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                        </td>
                                        <td className="px-6 py-4">
                                            <StatusBadge status={order.status} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </section>

            {/* Subscription */}
            <section className="rounded-2xl border border-orange-200 bg-orange-50/60 p-6 md:p-7">
                <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                    <div className="flex items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
                            <Crown size={23} />
                        </div>

                        <div>
                            <h3 className="text-lg font-black capitalize">
                                {loading ? "Loading plan..." : `${stats?.subscriptionPlan ?? "free"} Plan`}
                            </h3>

                            <p className="mt-1 max-w-lg text-sm leading-6 text-stone-500">
                                {isPremium
                                    ? `Unlimited menu items and Premium badge are active${stats?.subscriptionExpiresAt
                                        ? ` until ${formatDate(stats.subscriptionExpiresAt)}`
                                        : ""
                                    }.`
                                    : "Free plan allows up to 3 active menu items. Upgrade to Premium for unlimited items, a Premium badge and featured placement."}
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/vendor/subscription"
                        className="inline-flex shrink-0 items-center justify-center rounded-xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                    >
                        {isPremium ? "Manage Subscription" : "Upgrade to Premium"}
                    </Link>
                </div>
            </section>
        </div>
    );
}