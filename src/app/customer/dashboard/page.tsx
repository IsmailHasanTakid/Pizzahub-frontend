
"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";

import {
    ShoppingBag,
    Clock,
    ArrowUpRight,
    PackageCheck,
    RefreshCw,
    CheckCircle2,
    XCircle,
    CalendarDays,
    Store,
    AlertCircle,
    Sparkles,
} from "lucide-react";

import { toast } from "react-toastify";
import { useSession } from "@/lib/auth-client";
import { apiFetch, getErrorMessage } from "@/lib/api";

type CustomerStats = {
    total: number;
    pending: number;
    accepted: number;
    rejected: number;
    cancelled: number;
};

type OrderItem = {
    menuItemId: string;
    itemName: string;
    price: number;
    quantity: number;
    images?: string[];
};

type CustomerOrder = {
    _id: string;
    items: OrderItem[];
    vendor?: {
        name?: string;
        businessName?: string;
        image?: string;
    } | null;
    deliveryDate: string;
    deliveryAddress: string;
    subtotal: number;
    totalAmount: number;
    status: "pending" | "accepted" | "rejected" | "cancelled";
    createdAt: string;
};

const initialStats: CustomerStats = {
    total: 0,
    pending: 0,
    accepted: 0,
    rejected: 0,
    cancelled: 0,
};

const statusStyles = {
    pending: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
    accepted: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    rejected: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    cancelled: "bg-slate-100 text-slate-600 ring-1 ring-slate-200",
};

const formatDate = (date: string) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount || 0);
};

export default function CustomerDashboard() {
    const { data: session } = useSession();

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const [stats, setStats] = useState<CustomerStats>(initialStats);
    const [recentOrders, setRecentOrders] = useState<CustomerOrder[]>([]);

    const customerName = session?.user?.name || "Customer";

    const fetchDashboardData = useCallback(async (isRefresh = false) => {
        if (isRefresh) {
            setRefreshing(true);
        } else {
            setLoading(true);
        }

        setError("");

        try {
            const [statsResult, ordersResult] = await Promise.all([
                apiFetch<{ data: CustomerStats }>("/api/orders/stats"),

                apiFetch<{
                    data: CustomerOrder[];
                    pagination: {
                        currentPage: number;
                        totalPages: number;
                        totalOrders: number;
                        limit: number;
                    };
                }>("/api/orders/my-orders?page=1&limit=5"),
            ]);

            setStats(statsResult.data);
            setRecentOrders(ordersResult.data || []);
        } catch (err) {

            const message = getErrorMessage(
                err,
                "Failed to load dashboard data."
            );

            setError(message);
            toast.error(message);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, []);

    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    const statCards = [
        {
            title: "Total Orders",
            value: stats.total,
            icon: ShoppingBag,
            color: "bg-violet-50 text-violet-600",
            accent: "border-l-violet-500",
        },
        {
            title: "Pending Orders",
            value: stats.pending,
            icon: Clock,
            color: "bg-amber-50 text-amber-600",
            accent: "border-l-amber-500",
        },
        {
            title: "Accepted Orders",
            value: stats.accepted,
            icon: CheckCircle2,
            color: "bg-emerald-50 text-emerald-600",
            accent: "border-l-emerald-500",
        },
        {
            title: "Rejected Orders",
            value: stats.rejected,
            icon: XCircle,
            color: "bg-rose-50 text-rose-600",
            accent: "border-l-rose-500",
        },
        {
            title: "Cancelled Orders",
            value: stats.cancelled,
            icon: PackageCheck,
            color: "bg-slate-100 text-slate-600",
            accent: "border-l-slate-400",
        },
    ];

    return (
        <div className="min-h-screen bg-[#F4F2F0] text-[#29252B]">

            <section className="mx-auto min-w-0 w-full space-y-8 p-4 sm:p-6 lg:p-8">

                {/* Welcome Section */}
                <div className="relative isolate overflow-hidden rounded-[28px] bg-gradient-to-br from-[#211A29] via-[#38263D] to-[#512D43] p-6 text-white shadow-xl shadow-purple-950/10 sm:p-9 lg:p-10">

                    <div className="absolute -right-20 -top-28 -z-10 h-80 w-80 rounded-full bg-[#C49A6C]/15 blur-3xl" />
                    <div className="absolute -bottom-32 left-1/3 -z-10 h-72 w-72 rounded-full bg-fuchsia-500/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-7 sm:flex-row sm:items-center">

                        <div className="max-w-xl">
                            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-[2px] text-[#E6C69D] backdrop-blur-md">
                                <Sparkles size={13} />
                                Customer Workspace
                            </div>

                            <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                                Welcome back, {customerName.split(" ")[0]}!
                                <span className="ml-2">👋</span>
                            </h1>

                            <p className="mt-3 max-w-md text-sm leading-7 text-white/65 sm:text-base">
                                Your next delicious moment is just around the corner.
                                Keep track of your orders and discover your favorites.
                            </p>

                            <Link
                                href="/menu"
                                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#D7B58B] px-5 py-3 text-sm font-extrabold text-[#29212B] shadow-lg shadow-black/10 transition duration-300 hover:-translate-y-0.5 hover:bg-[#E7CBA8]"
                            >
                                Explore Menu
                                <ArrowUpRight size={17} />
                            </Link>
                        </div>

                        <div className="hidden h-36 w-36 shrink-0 items-center justify-center rounded-[32px] border border-white/15 bg-white/[0.07] shadow-inner backdrop-blur-md sm:flex lg:h-44 lg:w-44">
                            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-[#D7B58B]/40 bg-[#D7B58B]/10 lg:h-28 lg:w-28">
                                <ShoppingBag size={48} className="text-[#D7B58B]" strokeWidth={1.3} />
                            </div>
                        </div>

                    </div>
                </div>

                {/* Section Heading */}
                <div className="flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#A18A76]">
                            Your Activity
                        </p>
                        <h2 className="mt-1 text-xl font-black tracking-tight text-[#29252B] sm:text-2xl">
                            Order Overview
                        </h2>
                        <p className="mt-1 text-sm text-[#8C858B]">
                            A snapshot of your ordering activity.
                        </p>
                    </div>

                    <button
                        onClick={() => fetchDashboardData(true)}
                        disabled={refreshing || loading}
                        className="inline-flex items-center gap-2 rounded-xl border border-[#E5DDD5] bg-white px-4 py-3 text-sm font-bold text-[#514653] shadow-sm transition hover:border-[#C7A47E] hover:bg-[#FBF8F4] disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        Refresh
                    </button>
                </div>

                {/* Statistics */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {statCards.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className={`group relative overflow-hidden rounded-2xl border border-[#E9E3DE] border-l-[3px] ${stat.accent} bg-white p-5 shadow-sm shadow-[#30222A]/[0.025] transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-[#30222A]/[0.06]`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                                        <Icon size={21} />
                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="text-[#D6CFCA] transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#A18A76]"
                                    />
                                </div>

                                <p className="mt-5 text-xs font-bold text-[#89818A]">
                                    {stat.title}
                                </p>

                                <h3 className="mt-1 text-3xl font-black tracking-tight text-[#302936]">
                                    {loading ? (
                                        <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-[#F0ECE9]" />
                                    ) : (
                                        stat.value.toLocaleString("en-US")
                                    )}
                                </h3>

                                <div className="absolute -bottom-7 -right-5 h-20 w-20 rounded-full bg-[#F8F5F2] opacity-70 transition group-hover:scale-150" />
                            </div>
                        );
                    })}
                </div>

                {/* Recent Orders */}
                <div className="overflow-hidden rounded-[24px] border border-[#E9E3DE] bg-white shadow-sm shadow-[#30222A]/[0.03]">

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EBE7] px-5 py-5 sm:px-7">
                        <div>
                            <p className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-[#A18A76]">
                                Order History
                            </p>

                            <h2 className="mt-1 text-lg font-black text-[#302936] sm:text-xl">
                                Recent Orders
                            </h2>

                            <p className="mt-1 text-xs text-[#9B9398]">
                                Your latest order activity
                            </p>
                        </div>

                        <Link
                            href="/customer/orders"
                            className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DFD6] bg-[#FAF8F5] px-4 py-2.5 text-xs font-extrabold text-[#695344] transition hover:border-[#C7A47E] hover:bg-[#F5EFE8]"
                        >
                            View All
                            <ArrowUpRight size={15} />
                        </Link>
                    </div>

                    {error ? (
                        <div className="flex flex-col items-center px-5 py-12 text-center">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-500">
                                <AlertCircle size={29} />
                            </div>

                            <h3 className="mt-4 font-extrabold text-[#302936]">
                                Unable to load dashboard
                            </h3>

                            <p className="mt-1 text-sm text-[#918991]">
                                Please try again.
                            </p>

                            <button
                                onClick={() => fetchDashboardData()}
                                className="mt-4 rounded-xl bg-[#38263D] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#51334F]"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : loading ? (
                        <div className="space-y-4 p-6">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-16 animate-pulse rounded-xl bg-[#F3F0ED]"
                                />
                            ))}
                        </div>
                    ) : recentOrders.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-14 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#F6F0EA] text-[#A78360]">
                                <ShoppingBag size={29} />
                            </div>

                            <h3 className="mt-4 text-lg font-black text-[#302936]">
                                No orders yet
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-[#918991]">
                                You haven&apos;t placed any orders yet.
                                Explore our menu and find your favorite pizza.
                            </p>

                            <Link
                                href="/menu"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#38263D] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#51334F]"
                            >
                                Explore Menu
                                <ArrowUpRight size={17} />
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-[#F8F5F2] text-[10px] uppercase tracking-[1.5px] text-[#968C91]">
                                    <tr>
                                        <th className="px-6 py-4 font-extrabold">Order</th>
                                        <th className="px-6 py-4 font-extrabold">Vendor</th>
                                        <th className="px-6 py-4 font-extrabold">Delivery Date</th>
                                        <th className="px-6 py-4 font-extrabold">Amount</th>
                                        <th className="px-6 py-4 font-extrabold">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-[#F0EBE7]">
                                    {recentOrders.map((order) => {
                                        const itemNames = order.items
                                            ?.map((item) => item.itemName)
                                            .filter(Boolean)
                                            .join(", ");

                                        return (
                                            <tr
                                                key={order._id}
                                                className="transition hover:bg-[#FCFAF7]"
                                            >
                                                <td className="px-6 py-5">
                                                    <p className="text-sm font-extrabold text-[#302936]">
                                                        #{order._id.slice(-8).toUpperCase()}
                                                    </p>

                                                    <p className="mt-1 max-w-[200px] truncate text-xs text-[#A39AA0]">
                                                        {itemNames || "Order items"}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-2">
                                                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#F5EFE8] text-[#A78360]">
                                                            <Store size={16} />
                                                        </div>

                                                        <span className="max-w-[150px] truncate text-sm font-bold text-[#514653]">
                                                            {order.vendor?.businessName ||
                                                                order.vendor?.name ||
                                                                "Restaurant"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-2 text-sm text-[#827982]">
                                                        <CalendarDays
                                                            size={16}
                                                            className="shrink-0 text-[#A78360]"
                                                        />
                                                        {formatDate(order.deliveryDate)}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-5 text-sm font-extrabold text-[#302936]">
                                                    {formatCurrency(
                                                        order.totalAmount ?? order.subtotal
                                                    )}
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span
                                                        className={`inline-flex rounded-full px-3 py-1.5 text-[11px] font-extrabold capitalize ${statusStyles[order.status] ||
                                                            "bg-slate-100 text-slate-600"
                                                            }`}
                                                    >
                                                        {order.status}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {!loading && !error && recentOrders.length > 0 && (
                        <div className="flex items-center justify-between border-t border-[#F0EBE7] px-5 py-4 sm:px-7">
                            <p className="text-xs font-medium text-[#A39AA0]">
                                Showing {recentOrders.length} recent orders
                            </p>

                            <Link
                                href="/customer/orders"
                                className="text-xs font-extrabold text-[#8B654A] transition hover:text-[#38263D]"
                            >
                                Manage Orders
                            </Link>
                        </div>
                    )}
                </div>

                {/* Bottom CTA */}
                <div className="relative isolate overflow-hidden rounded-[24px] bg-gradient-to-r from-[#302436] via-[#443044] to-[#583448] p-6 text-white shadow-lg shadow-purple-950/10 sm:flex sm:items-center sm:justify-between sm:gap-6 sm:p-8">
                    <div className="absolute -right-16 -top-24 -z-10 h-64 w-64 rounded-full bg-[#D7B58B]/10 blur-3xl" />

                    <div className="relative">
                        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-[#D7B58B]">
                            Made Fresh For You
                        </p>

                        <h2 className="mt-2 text-xl font-black sm:text-2xl">
                            Ready for your next pizza?
                        </h2>

                        <p className="mt-2 text-sm text-white/60">
                            Discover something delicious today.
                        </p>
                    </div>

                    <Link
                        href="/menu"
                        className="relative mt-5 inline-flex shrink-0 items-center gap-2 rounded-xl bg-[#D7B58B] px-5 py-3 text-sm font-extrabold text-[#302436] transition duration-300 hover:-translate-y-0.5 hover:bg-[#E7CBA8] sm:mt-0"
                    >
                        Order Now
                        <ArrowUpRight size={17} />
                    </Link>
                </div>

            </section>
        </div>
    );
}
