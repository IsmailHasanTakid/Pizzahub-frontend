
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
    TrendingUp,
    Sparkles,
    CalendarDays,
    Activity,
} from "lucide-react";
import { toast } from "react-toastify";

import { useSession } from "@/lib/auth-client";
import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatDate, formatPrice, getCustomerName } from "@/lib/format";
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
        <div className="w-full min-w-0 space-y-6 pb-8 sm:space-y-8 sm:pb-10">

            {/* ================= WELCOME HERO ================= */}
            <section className="relative isolate overflow-hidden rounded-2xl bg-[#17120f] shadow-2xl shadow-orange-950/10 sm:rounded-[2rem]">

                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(234,88,12,0.30),_transparent_55%)]" />
                <div className="absolute -right-24 -top-32 -z-10 h-96 w-96 rounded-full border-[45px] border-orange-500/10" />
                <div className="absolute -bottom-36 right-1/3 -z-10 h-80 w-80 rounded-full bg-red-600/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-7 p-5 sm:gap-8 sm:p-9 lg:flex-row lg:items-center lg:p-12">

                    <div className="min-w-0 max-w-2xl">

                        <div className="mb-4 inline-flex max-w-full flex-wrap items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-2 text-[10px] font-bold tracking-wide text-orange-300 sm:mb-5 sm:px-4 sm:text-xs">
                            <Sparkles size={14} className="shrink-0" />
                            VENDOR WORKSPACE
                            <span className="h-1 w-1 rounded-full bg-orange-400" />
                            DASHBOARD OVERVIEW
                        </div>

                        <h1 className="break-words text-2xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Welcome back,
                            <span className="mt-1 block break-words bg-gradient-to-r from-orange-300 via-orange-400 to-red-400 bg-clip-text text-transparent">
                                {vendorName}!
                            </span>
                        </h1>

                        <p className="mt-4 max-w-lg text-xs leading-6 text-stone-400 sm:mt-5 sm:text-base sm:leading-7">
                            Your business, your kitchen, your success. Manage your menu,
                            track incoming orders and grow your pizza business from one place.
                        </p>

                        <div className="mt-6 flex flex-col items-stretch gap-3 sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center">

                            <Link
                                href="/vendor/menu/add"
                                className="group inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-red-500 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-950/30 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-900/40 sm:w-auto sm:px-6"
                            >
                                <Plus size={19} />
                                Add New Pizza
                                <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                            </Link>

                            <div className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3.5 text-sm font-medium text-stone-300 backdrop-blur sm:w-auto">
                                <CalendarDays size={17} className="shrink-0 text-orange-400" />
                                Business Overview
                            </div>
                        </div>
                    </div>

                    <div className="relative hidden shrink-0 items-center justify-center lg:flex">
                        <div className="absolute h-64 w-64 rounded-full bg-orange-500/10 blur-3xl" />
                        <div className="relative flex h-56 w-56 items-center justify-center rounded-full border border-orange-400/20 bg-gradient-to-br from-orange-500/15 to-red-500/5 shadow-2xl shadow-orange-950/40">
                            <div className="flex h-40 w-40 items-center justify-center rounded-full border border-orange-300/20 bg-gradient-to-br from-orange-500/20 to-red-500/10">
                                <Pizza size={100} strokeWidth={1.1} className="text-orange-300 drop-shadow-[0_10px_25px_rgba(249,115,22,0.35)]" />
                            </div>

                            <div className="absolute -right-2 top-8 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#29201a] text-orange-400 shadow-xl">
                                <Crown size={23} />
                            </div>

                            <div className="absolute -bottom-2 left-1 flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#29201a] text-emerald-400 shadow-xl">
                                <TrendingUp size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="h-1 w-full bg-gradient-to-r from-orange-600 via-red-500 to-amber-400" />
            </section>

            {/* ================= SECTION HEADING ================= */}
            <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">

                <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.18em] text-orange-600 sm:text-xs">
                        <Activity size={15} />
                        Performance
                    </div>

                    <h2 className="text-xl font-black tracking-tight text-stone-900 sm:text-2xl">
                        Business Overview
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-stone-500 sm:text-sm">
                        A quick look at how your business is performing.
                    </p>
                </div>

                <div className="inline-flex items-center rounded-xl border border-stone-200 bg-white px-3 py-2 text-[11px] font-semibold text-stone-500 shadow-sm sm:px-4 sm:text-xs">
                    <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                    Live Dashboard
                </div>
            </div>

            {/* ================= STATISTICS ================= */}
            <section className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 xl:grid-cols-4">

                <div className="group min-w-0 rounded-2xl border border-orange-100 bg-gradient-to-br from-white to-orange-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-orange-900/5">
                    <StatCard
                        label="Total Menu Items"
                        value={stats?.totalMenuItems ?? 0}
                        icon={Pizza}
                        hint="All items you created"
                        loading={loading}
                    />
                </div>

                <div className="group min-w-0 rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-900/5">
                    <StatCard
                        label="Active Menu Items"
                        value={stats?.activeMenuItems ?? 0}
                        icon={CheckCircle}
                        tone="bg-emerald-50 text-emerald-600"
                        hint="Approved and visible to customers"
                        loading={loading}
                    />
                </div>

                <div className="group min-w-0 rounded-2xl border border-amber-100 bg-gradient-to-br from-white to-amber-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-900/5">
                    <StatCard
                        label="Pending Orders"
                        value={stats?.pendingOrders ?? 0}
                        icon={Clock}
                        tone="bg-amber-50 text-amber-600"
                        hint="Waiting for your response"
                        loading={loading}
                    />
                </div>

                <div className="group min-w-0 rounded-2xl border border-sky-100 bg-gradient-to-br from-white to-sky-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-sky-900/5">
                    <StatCard
                        label="Accepted Orders"
                        value={stats?.acceptedOrders ?? 0}
                        icon={ShoppingBag}
                        tone="bg-sky-50 text-sky-600"
                        hint="Orders you accepted"
                        loading={loading}
                    />
                </div>
            </section>

            {/* ================= ANALYTICS ================= */}
            <section className="min-w-0">

                <div className="mb-4 sm:mb-5">
                    <h2 className="text-lg font-black tracking-tight text-stone-900 sm:text-xl">
                        Analytics & Insights
                    </h2>

                    <p className="mt-1 text-xs leading-5 text-stone-500 sm:text-sm">
                        Understand your order activity and business performance.
                    </p>
                </div>

                <div className="grid min-w-0 gap-4 sm:gap-5 lg:grid-cols-3">

                    {/* Weekly Orders Chart */}
                    <div className="min-w-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:shadow-lg sm:rounded-3xl lg:col-span-2">

                        <div className="flex flex-col justify-between gap-3 border-b border-stone-100 px-4 py-4 sm:flex-row sm:items-center sm:px-6 sm:py-5">

                            <div>
                                <h3 className="text-sm font-black text-stone-900 sm:text-base">
                                    Orders Activity
                                </h3>

                                <p className="mt-1 text-[11px] text-stone-400 sm:text-xs">
                                    New orders received during the last 7 days
                                </p>
                            </div>

                            <div className="inline-flex w-fit items-center gap-2 rounded-xl bg-orange-50 px-3 py-2 text-[11px] font-bold text-orange-600 sm:text-xs">
                                <TrendingUp size={15} />
                                Last 7 Days
                            </div>
                        </div>

                        <div className="min-w-0 p-3 sm:p-6">
                            {loading ? (
                                <Skeleton className="h-56 w-full rounded-2xl sm:h-64" />
                            ) : (
                                <div className="h-56 w-full min-w-0 sm:h-64">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <BarChart
                                            data={dailyData}
                                            margin={{ top: 10, right: 5, left: -25, bottom: 0 }}
                                        >
                                            <defs>
                                                <linearGradient id="ordersGradient" x1="0" y1="0" x2="0" y2="1">
                                                    <stop offset="0%" stopColor="#f97316" stopOpacity={1} />
                                                    <stop offset="100%" stopColor="#dc2626" stopOpacity={0.75} />
                                                </linearGradient>
                                            </defs>

                                            <CartesianGrid
                                                strokeDasharray="4 5"
                                                vertical={false}
                                                stroke="#f1f0ee"
                                            />

                                            <XAxis
                                                dataKey="day"
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                tick={{ fill: "#a8a29e" }}
                                                dy={10}
                                            />

                                            <YAxis
                                                allowDecimals={false}
                                                tickLine={false}
                                                axisLine={false}
                                                fontSize={11}
                                                tick={{ fill: "#a8a29e" }}
                                                width={35}
                                            />

                                            <Tooltip
                                                cursor={{ fill: "#fff7ed", radius: 8 }}
                                                contentStyle={{
                                                    borderRadius: "14px",
                                                    border: "1px solid #fed7aa",
                                                    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                                                    fontSize: "12px",
                                                }}
                                            />

                                            <Bar
                                                dataKey="orders"
                                                fill="url(#ordersGradient)"
                                                radius={[8, 8, 3, 3]}
                                                maxBarSize={42}
                                            />
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Order Status Chart */}
                    <div className="min-w-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition hover:shadow-lg sm:rounded-3xl">

                        <div className="border-b border-stone-100 px-4 py-4 sm:px-6 sm:py-5">
                            <h3 className="text-sm font-black text-stone-900 sm:text-base">
                                Order Distribution
                            </h3>

                            <p className="mt-1 text-[11px] text-stone-400 sm:text-xs">
                                Share of all your orders
                            </p>
                        </div>

                        {loading ? (
                            <div className="p-4 sm:p-6">
                                <Skeleton className="h-56 w-full rounded-2xl sm:h-64" />
                            </div>
                        ) : totalOrders === 0 ? (
                            <div className="flex h-64 flex-col items-center justify-center px-4 text-center sm:h-72">
                                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                                    <Package size={30} />
                                </div>

                                <p className="mt-4 text-sm font-bold text-stone-700">
                                    No orders yet
                                </p>

                                <p className="mt-1 text-xs text-stone-400">
                                    Your order analytics will appear here.
                                </p>
                            </div>
                        ) : (
                            <>
                                <div className="relative mx-auto mt-3 h-44 w-full sm:h-48">
                                    <ResponsiveContainer width="100%" height="100%">
                                        <PieChart>
                                            <Pie
                                                data={statusData}
                                                dataKey="value"
                                                nameKey="name"
                                                innerRadius={55}
                                                outerRadius={78}
                                                paddingAngle={4}
                                                stroke="none"
                                            >
                                                {statusData.map((entry) => (
                                                    <Cell key={entry.name} fill={entry.color} />
                                                ))}
                                            </Pie>

                                            <Tooltip
                                                contentStyle={{
                                                    borderRadius: "12px",
                                                    border: "1px solid #e7e5e4",
                                                    fontSize: "12px",
                                                }}
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>

                                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                                        <span className="text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
                                            {totalOrders}
                                        </span>

                                        <span className="mt-1 text-[9px] font-bold uppercase tracking-wider text-stone-400 sm:text-[10px]">
                                            Total Orders
                                        </span>
                                    </div>
                                </div>

                                <div className="mx-4 mb-5 grid grid-cols-2 gap-2 sm:mx-6 sm:mb-6 sm:gap-3">
                                    {statusData.map((item) => (
                                        <div
                                            key={item.name}
                                            className="flex min-w-0 items-center gap-1.5 rounded-xl bg-stone-50 px-2 py-3 transition hover:bg-stone-100 sm:gap-2 sm:px-3"
                                        >
                                            <span
                                                className="h-2 w-2 shrink-0 rounded-full"
                                                style={{ backgroundColor: item.color }}
                                            />

                                            <span className="truncate text-[10px] font-medium capitalize text-stone-500 sm:text-xs">
                                                {item.name}
                                            </span>

                                            <span className="ml-auto text-xs font-black text-stone-800 sm:text-sm">
                                                {item.value}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </section>

            {/* ================= RECENT ORDERS ================= */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm sm:rounded-3xl">

                <div className="flex flex-col justify-between gap-4 border-b border-stone-100 p-4 sm:flex-row sm:items-center sm:p-6 lg:p-7">

                    <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-500/20 sm:h-12 sm:w-12 sm:rounded-2xl">
                            <ShoppingBag size={22} />
                        </div>

                        <div className="min-w-0">
                            <h3 className="text-base font-black text-stone-900 sm:text-lg">
                                Recent Orders
                            </h3>

                            <p className="mt-1 text-[11px] text-stone-400 sm:text-xs">
                                Latest orders received from your customers
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/vendor/orders"
                        className="group inline-flex w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-orange-50 px-4 py-2.5 text-xs font-bold text-orange-600 transition hover:border-orange-500 hover:bg-orange-500 hover:text-white sm:w-auto sm:text-sm"
                    >
                        View All Orders
                        <ArrowUpRight size={16} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Link>
                </div>

                {/* Mobile Order Cards */}
                <div className="divide-y divide-stone-100 md:hidden">

                    {loading ? (
                        Array.from({ length: 4 }).map((_, index) => (
                            <div key={index} className="space-y-3 p-4">
                                <Skeleton className="h-5 w-1/2 rounded-lg" />
                                <Skeleton className="h-4 w-3/4 rounded-lg" />
                                <Skeleton className="h-4 w-1/3 rounded-lg" />
                            </div>
                        ))
                    ) : orders.length === 0 ? (
                        <div className="px-4 py-12 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                                <Package size={30} />
                            </div>

                            <p className="mt-4 text-sm font-bold text-stone-700">
                                No orders available
                            </p>

                            <p className="mt-1 text-xs text-stone-400">
                                New customer orders will appear here.
                            </p>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <div
                                key={order._id}
                                className="space-y-3 p-4 transition hover:bg-orange-50/40"
                            >
                                <div className="flex items-center justify-between gap-3">
                                    <span className="inline-flex items-center rounded-lg bg-stone-100 px-3 py-2 text-xs font-black text-stone-700">
                                        #{order._id.slice(-6).toUpperCase()}
                                    </span>

                                    <StatusBadge status={order.status} />
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                                        Customer
                                    </p>

                                    <p className="mt-1 truncate text-sm font-semibold text-stone-700">
                                        {getCustomerName(order.customer)}
                                    </p>
                                </div>

                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                                        Items
                                    </p>

                                    <p className="mt-1 break-words text-xs leading-5 text-stone-500">
                                        {order.items?.map((item) => item.itemName).filter(Boolean).join(", ") ||
                                            "Menu Item"}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-3">
                                    <div>
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                                            Order Date
                                        </p>

                                        <p className="mt-1 text-xs font-medium text-stone-500">
                                            {formatDate(order.createdAt)}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                                            Amount
                                        </p>

                                        <p className="mt-1 text-sm font-black text-stone-900">
                                            {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {/* Desktop Order Table */}
                <div className="hidden overflow-x-auto md:block">
                    <table className="w-full min-w-[680px] text-left text-sm">
                        <thead className="bg-stone-50/80 text-[10px] font-bold uppercase tracking-[0.15em] text-stone-400">
                            <tr>
                                <th className="px-6 py-5">Order Details</th>
                                <th className="px-6 py-5">Customer</th>
                                <th className="px-6 py-5">Items</th>
                                <th className="px-6 py-5">Order Date</th>
                                <th className="px-6 py-5">Amount</th>
                                <th className="px-6 py-5">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-stone-100">
                            {loading ? (
                                Array.from({ length: 4 }).map((_, index) => (
                                    <tr key={index}>
                                        <td colSpan={6} className="px-6 py-5">
                                            <Skeleton className="h-8 w-full rounded-lg" />
                                        </td>
                                    </tr>
                                ))
                            ) : orders.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-16 text-center">
                                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                                            <Package size={30} />
                                        </div>

                                        <p className="mt-4 text-sm font-bold text-stone-700">
                                            No orders available
                                        </p>

                                        <p className="mt-1 text-xs text-stone-400">
                                            New customer orders will appear here.
                                        </p>
                                    </td>
                                </tr>
                            ) : (
                                orders.map((order) => (
                                    <tr
                                        key={order._id}
                                        className="group transition duration-200 hover:bg-orange-50/40"
                                    >
                                        <td className="px-6 py-5">
                                            <span className="inline-flex items-center gap-2 rounded-lg bg-stone-100 px-3 py-2 text-xs font-black text-stone-700 transition group-hover:bg-orange-100 group-hover:text-orange-700">
                                                #{order._id.slice(-6).toUpperCase()}
                                            </span>
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className="font-semibold text-stone-700">
                                                {getCustomerName(order.customer)}
                                            </span>
                                        </td>

                                        <td className="max-w-[220px] truncate px-6 py-5 text-stone-500">
                                            {order.items?.map((item) => item.itemName).filter(Boolean).join(", ") ||
                                                "Menu Item"}
                                        </td>

                                        <td className="px-6 py-5 text-xs font-medium text-stone-500">
                                            {formatDate(order.createdAt)}
                                        </td>

                                        <td className="px-6 py-5">
                                            <span className="font-black text-stone-900">
                                                {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                            </span>
                                        </td>

                                        <td className="px-6 py-5">
                                            <StatusBadge status={order.status} />
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="flex flex-col items-start justify-between gap-2 border-t border-stone-100 bg-stone-50/50 px-4 py-4 sm:flex-row sm:items-center sm:px-6">
                    <span className="text-[11px] font-medium text-stone-400 sm:text-xs">
                        Showing latest 5 orders
                    </span>

                    <Link
                        href="/vendor/orders"
                        className="text-xs font-bold text-orange-600 transition hover:text-orange-700"
                    >
                        Manage orders →
                    </Link>
                </div>
            </section>

            {/* ================= SUBSCRIPTION ================= */}
            <section className="relative isolate overflow-hidden rounded-2xl border border-orange-200/70 bg-gradient-to-br from-orange-50 via-white to-amber-50 shadow-sm sm:rounded-3xl">

                <div className="absolute -right-20 -top-20 -z-10 h-64 w-64 rounded-full bg-orange-200/30 blur-3xl" />
                <div className="absolute -bottom-24 left-1/3 -z-10 h-64 w-64 rounded-full bg-amber-200/30 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-5 p-5 sm:gap-7 sm:p-8 lg:flex-row lg:items-center">

                    <div className="flex min-w-0 items-start gap-3 sm:gap-5">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 via-red-500 to-amber-500 text-white shadow-xl shadow-orange-500/20 sm:h-16 sm:w-16 sm:rounded-2xl">
                            <Crown size={25} />
                        </div>

                        <div className="min-w-0">
                            <div className="mb-2 flex flex-wrap items-center gap-2">
                                <span className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-600">
                                    YOUR MEMBERSHIP
                                </span>

                                {isPremium && (
                                    <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-700">
                                        Premium Member
                                    </span>
                                )}
                            </div>

                            <h3 className="break-words text-lg font-black capitalize tracking-tight text-stone-900 sm:text-xl">
                                {loading ? "Loading plan..." : `${stats?.subscriptionPlan ?? "free"} Plan`}
                            </h3>

                            <p className="mt-2 text-xs leading-6 text-stone-500 sm:text-sm">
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
                        className="group inline-flex w-full shrink-0 items-center justify-center gap-3 rounded-xl bg-[#1c1917] px-5 py-3.5 text-xs font-bold text-white shadow-lg transition duration-300 hover:-translate-y-1 hover:bg-gradient-to-r hover:from-orange-500 hover:to-red-500 hover:shadow-xl sm:w-auto sm:px-6 sm:py-4 sm:text-sm"
                    >
                        <Crown size={17} className="text-amber-400 transition group-hover:text-white" />

                        {isPremium ? "Manage Subscription" : "Upgrade to Premium"}

                        <ArrowUpRight size={17} className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                    </Link>
                </div>

                <div className="h-1 w-full bg-gradient-to-r from-orange-400 via-red-500 to-amber-400" />
            </section>
        </div>
    );
}
