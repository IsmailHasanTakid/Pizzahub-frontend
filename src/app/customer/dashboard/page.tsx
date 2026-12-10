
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
    User,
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
    pending: "bg-amber-100 text-amber-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    cancelled: "bg-gray-100 text-gray-600",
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
            const message = getErrorMessage(err);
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
            color: "bg-orange-100 text-orange-600",
        },
        {
            title: "Pending Orders",
            value: stats.pending,
            icon: Clock,
            color: "bg-amber-100 text-amber-600",
        },
        {
            title: "Accepted Orders",
            value: stats.accepted,
            icon: CheckCircle2,
            color: "bg-green-100 text-green-600",
        },
        {
            title: "Rejected Orders",
            value: stats.rejected,
            icon: XCircle,
            color: "bg-red-100 text-red-600",
        },
        {
            title: "Cancelled Orders",
            value: stats.cancelled,
            icon: PackageCheck,
            color: "bg-gray-100 text-gray-600",
        },
    ];

    return (
        <div className="min-h-screen bg-[#FFF9F1] text-[#29221E]">

            <section className="min-w-0 p-5 sm:p-8 lg:p-10">

                {/* Top Bar */}
                <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <p className="text-sm font-medium text-gray-500">
                            Customer Dashboard
                        </p>

                        <h1 className="mt-1 text-2xl font-black sm:text-3xl">
                            Welcome back, {customerName.split(" ")[0]}!
                            <span className="ml-2">👋</span>
                        </h1>

                        <p className="mt-2 text-sm text-gray-500">
                            Track your orders and enjoy your favorite pizzas.
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => fetchDashboardData(true)}
                            disabled={refreshing || loading}
                            className="flex items-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-3 text-sm font-bold text-orange-600 transition hover:bg-orange-50 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={refreshing ? "animate-spin" : ""}
                            />
                            Refresh
                        </button>

                        <div className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-full border border-orange-200 bg-white text-orange-600 shadow-sm">
                            {session?.user?.image ? (
                                <img
                                    src={session.user.image}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <User size={21} />
                            )}
                        </div>
                    </div>
                </div>

                {/* Statistics */}
                <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
                    {statCards.map((stat) => {
                        const Icon = stat.icon;

                        return (
                            <div
                                key={stat.title}
                                className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm shadow-orange-950/[0.02]"
                            >
                                <div className="flex items-center justify-between">
                                    <div
                                        className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}
                                    >
                                        <Icon size={21} />
                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="text-gray-300"
                                    />
                                </div>

                                <p className="mt-5 text-sm font-medium text-gray-500">
                                    {stat.title}
                                </p>

                                <h2 className="mt-1 text-3xl font-black">
                                    {loading ? (
                                        <span className="inline-block h-9 w-12 animate-pulse rounded-lg bg-gray-100" />
                                    ) : (
                                        stat.value.toLocaleString("en-US")
                                    )}
                                </h2>
                            </div>
                        );
                    })}
                </div>

                {/* Recent Orders */}
                <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm shadow-orange-950/[0.02]">

                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                        <div>
                            <h2 className="text-lg font-black">
                                Recent Orders
                            </h2>

                            <p className="mt-1 text-xs text-gray-400">
                                Your latest order activity
                            </p>
                        </div>

                        <Link
                            href="/customer/orders"
                            className="flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
                        >
                            View All <ArrowUpRight size={16} />
                        </Link>
                    </div>

                    {error ? (
                        <div className="flex flex-col items-center px-5 py-12 text-center">
                            <AlertCircle
                                size={36}
                                className="text-red-400"
                            />

                            <h3 className="mt-3 font-bold">
                                Unable to load dashboard
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                Please try again.
                            </p>

                            <button
                                onClick={() => fetchDashboardData()}
                                className="mt-4 rounded-xl bg-orange-500 px-5 py-2.5 text-sm font-bold text-white hover:bg-orange-600"
                            >
                                Try Again
                            </button>
                        </div>
                    ) : loading ? (
                        <div className="space-y-4 p-6">
                            {[1, 2, 3].map((item) => (
                                <div
                                    key={item}
                                    className="h-16 animate-pulse rounded-xl bg-gray-100"
                                />
                            ))}
                        </div>
                    ) : recentOrders.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-14 text-center">
                            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                                <ShoppingBag size={29} />
                            </div>

                            <h3 className="mt-4 text-lg font-black">
                                No orders yet
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-6 text-gray-500">
                                You haven&apos;t placed any orders yet.
                                Explore our menu and find your favorite pizza.
                            </p>

                            <Link
                                href="/menu"
                                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                Explore Menu <ArrowUpRight size={17} />
                            </Link>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[750px] text-left">
                                <thead className="bg-[#FFFAF4] text-xs uppercase tracking-wider text-gray-400">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">
                                            Order
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Vendor
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Delivery Date
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Amount
                                        </th>
                                        <th className="px-6 py-4 font-semibold">
                                            Status
                                        </th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {recentOrders.map((order) => {
                                        const itemNames = order.items
                                            ?.map((item) => item.itemName)
                                            .filter(Boolean)
                                            .join(", ");

                                        return (
                                            <tr
                                                key={order._id}
                                                className="transition hover:bg-orange-50/40"
                                            >
                                                <td className="px-6 py-5">
                                                    <p className="text-sm font-bold">
                                                        #{order._id.slice(-8).toUpperCase()}
                                                    </p>

                                                    <p className="mt-1 max-w-[200px] truncate text-xs text-gray-400">
                                                        {itemNames || "Order items"}
                                                    </p>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-2">
                                                        <Store
                                                            size={17}
                                                            className="shrink-0 text-orange-500"
                                                        />

                                                        <span className="max-w-[150px] truncate text-sm font-semibold">
                                                            {order.vendor?.businessName ||
                                                                order.vendor?.name ||
                                                                "Restaurant"}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td className="px-6 py-5">
                                                    <div className="flex items-center gap-2 text-sm text-gray-500">
                                                        <CalendarDays
                                                            size={16}
                                                            className="shrink-0"
                                                        />
                                                        {formatDate(order.deliveryDate)}
                                                    </div>
                                                </td>

                                                <td className="px-6 py-5 text-sm font-bold">
                                                    {formatCurrency(
                                                        order.totalAmount ?? order.subtotal
                                                    )}
                                                </td>

                                                <td className="px-6 py-5">
                                                    <span
                                                        className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${statusStyles[order.status] ||
                                                            "bg-gray-100 text-gray-600"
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
                        <div className="flex items-center justify-between border-t border-gray-100 px-5 py-4 sm:px-7">
                            <p className="text-xs text-gray-400">
                                Showing {recentOrders.length} recent orders
                            </p>

                            <Link
                                href="/customer/orders"
                                className="text-sm font-bold text-orange-600 hover:text-orange-700"
                            >
                                Manage Orders
                            </Link>
                        </div>
                    )}
                </div>

                {/* Bottom CTA */}
                <div className="mt-8 flex flex-col items-start justify-between gap-5 rounded-2xl bg-[#29221E] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                    <div>
                        <p className="text-sm font-semibold text-orange-400">
                            MADE FRESH FOR YOU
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
                        className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                    >
                        Order Now <ArrowUpRight size={17} />
                    </Link>
                </div>

            </section>
        </div>
    );
}
