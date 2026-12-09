
"use client";

import Link from "next/link";
import {
    LayoutDashboard,
    Pizza,
    ShoppingBag,
    Star,
    CreditCard,
    Settings,
    LogOut,
    Plus,
    Clock,
    CheckCircle,
    ArrowUpRight,
    Store,
    Loader2,
    Package,
} from "lucide-react";

import { useSession, signOut, authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const menuItems = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

interface VendorStats {
    totalMenuItems: number;
    activeMenuItems: number;
    pendingOrders: number;
    acceptedOrders: number;
    subscriptionPlan: string;
}

interface VendorOrder {
    _id: string;
    items?: {
        itemName?: string;
        price?: number;
        quantity?: number;
    }[];
    customer?: {
        name?: string;
        email?: string;
    };
    totalAmount?: number;
    status: "pending" | "accepted" | "rejected" | "cancelled";
    createdAt?: string;
}

const formatPrice = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount || 0);
};

const getStatusStyle = (status: string) => {
    switch (status) {
        case "accepted":
            return "bg-emerald-50 text-emerald-600";
        case "rejected":
            return "bg-red-50 text-red-600";
        case "cancelled":
            return "bg-stone-100 text-stone-600";
        default:
            return "bg-orange-50 text-orange-600";
    }
};

export default function VendorDashboard() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    const [vendorStats, setVendorStats] = useState<VendorStats | null>(null);
    const [recentOrders, setRecentOrders] = useState<VendorOrder[]>([]);
    const [statsLoading, setStatsLoading] = useState(true);
    const [ordersLoading, setOrdersLoading] = useState(true);

    const vendorName = session?.user?.name || "Pizza Vendor";

    useEffect(() => {
        if (isPending) return;

        if (!session?.user) {
            setStatsLoading(false);
            setOrdersLoading(false);
            return;
        }

        const fetchDashboardData = async () => {
            try {
                const { data, error } = await authClient.token();

                if (error || !data?.token) {
                    throw new Error("Authentication failed.");
                }

                const headers = {
                    Authorization: `Bearer ${data.token}`,
                };

                // Fetch Vendor Statistics
                const statsResponse = await fetch(
                    `${API_URL}/api/vendor/orders/stats`,
                    { headers }
                );

                const statsResult = await statsResponse.json();

                if (!statsResponse.ok || !statsResult.success) {
                    throw new Error(
                        statsResult.message || "Failed to load statistics."
                    );
                }

                setVendorStats(statsResult.data);

                // Fetch Vendor Orders
                const ordersResponse = await fetch(
                    `${API_URL}/api/vendor/orders?page=1&limit=5`,
                    { headers }
                );

                const ordersResult = await ordersResponse.json();

                if (!ordersResponse.ok || !ordersResult.success) {
                    throw new Error(
                        ordersResult.message || "Failed to load orders."
                    );
                }

                const ordersData = Array.isArray(ordersResult.data)
                    ? ordersResult.data
                    : ordersResult.data?.orders || [];

                setRecentOrders(ordersData.slice(0, 5));

            } catch (error) {
                console.error("Vendor Dashboard Error:", error);

                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load dashboard."
                );
            } finally {
                setStatsLoading(false);
                setOrdersLoading(false);
            }
        };

        fetchDashboardData();
    }, [session?.user?.id, isPending]);

    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    const stats = [
        {
            label: "Total Menu Items",
            value: vendorStats?.totalMenuItems ?? 0,
            icon: Pizza,
            description: "All your menu items",
        },
        {
            label: "Active Menu Items",
            value: vendorStats?.activeMenuItems ?? 0,
            icon: CheckCircle,
            description: "Approved and published",
        },
        {
            label: "Pending Orders",
            value: vendorStats?.pendingOrders ?? 0,
            icon: Clock,
            description: "Needs your attention",
        },
        {
            label: "Accepted Orders",
            value: vendorStats?.acceptedOrders ?? 0,
            icon: ShoppingBag,
            description: "Orders you accepted",
        },
    ];

    return (
        <div className="min-h-screen bg-[#faf9f6] text-stone-800">

            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">
                <div className="flex h-20 items-center gap-3 border-b border-stone-100 px-7">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                        <Pizza size={23} />
                    </div>

                    <div>
                        <h1 className="text-xl font-black tracking-tight">
                            Pizza<span className="text-orange-500">Hub</span>
                        </h1>
                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                            Vendor Portal
                        </p>
                    </div>
                </div>

                <div className="px-5 py-7">
                    <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                        Workspace
                    </p>

                    <nav className="space-y-1.5">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const active = item.href === "/vendor/dashboard";

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active
                                        ? "bg-orange-500 text-white shadow-lg shadow-orange-200"
                                        : "text-stone-500 hover:bg-orange-50 hover:text-orange-600"
                                        }`}
                                >
                                    <Icon size={19} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-stone-100 p-5">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="lg:ml-64">

                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur-xl md:px-9">
                    <div>
                        <p className="text-xs font-medium text-stone-400">
                            Vendor Workspace
                        </p>
                        <h2 className="text-lg font-bold text-stone-800">
                            Dashboard Overview
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-bold">{vendorName}</p>
                            <p className="text-xs text-stone-400">
                                Vendor Account
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                            {vendorName.charAt(0).toUpperCase()}
                        </div>
                    </div>
                </header>

                <div className="p-5 md:p-9">

                    {/* Welcome */}
                    <section className="mb-8 flex flex-col justify-between gap-5 rounded-3xl bg-gradient-to-r from-[#211b18] to-[#493024] p-7 text-white md:flex-row md:items-center md:p-9">
                        <div>
                            <p className="mb-2 text-sm font-medium text-orange-300">
                                Welcome Back!
                            </p>

                            <h1 className="text-2xl font-black md:text-3xl">
                                Hello, {vendorName} 👋
                            </h1>

                            <p className="mt-3 max-w-lg text-sm leading-6 text-stone-300">
                                Manage your pizza business, track orders and grow your sales from one place.
                            </p>
                        </div>

                        <Link
                            href="/vendor/menu"
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                        >
                            <Plus size={18} />
                            Add New Pizza
                        </Link>
                    </section>

                    {/* Statistics */}
                    <section className="mb-9 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-5 flex items-center justify-between">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                                            <Icon size={21} />
                                        </div>

                                        <ArrowUpRight size={18} className="text-stone-300" />
                                    </div>

                                    <p className="text-sm font-medium text-stone-400">
                                        {stat.label}
                                    </p>

                                    <h3 className="mt-2 text-2xl font-black tracking-tight">
                                        {statsLoading ? (
                                            <Loader2 className="animate-spin" size={22} />
                                        ) : (
                                            stat.value
                                        )}
                                    </h3>

                                    <p className="mt-2 text-xs font-semibold text-stone-400">
                                        {stat.description}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    {/* Recent Orders */}
                    <section className="mb-8 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                        <div className="flex items-center justify-between border-b border-stone-100 p-5 md:p-6">
                            <div>
                                <h3 className="text-lg font-bold">
                                    Recent Orders
                                </h3>

                                <p className="mt-1 text-xs text-stone-400">
                                    Latest orders from your customers
                                </p>
                            </div>

                            <Link
                                href="/vendor/orders"
                                className="flex items-center gap-1 text-sm font-bold text-orange-500 hover:text-orange-600"
                            >
                                View All
                                <ArrowUpRight size={16} />
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left text-sm">
                                <thead className="bg-stone-50 text-xs uppercase tracking-wider text-stone-400">
                                    <tr>
                                        <th className="px-6 py-4">Order ID</th>
                                        <th className="px-6 py-4">Customer</th>
                                        <th className="px-6 py-4">Items</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-stone-100">
                                    {ordersLoading ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-stone-400">
                                                <Loader2 className="mx-auto mb-2 animate-spin" />
                                                Loading orders...
                                            </td>
                                        </tr>
                                    ) : recentOrders.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-6 py-12 text-center text-stone-400">
                                                <Package className="mx-auto mb-2" size={28} />
                                                No orders found yet.
                                            </td>
                                        </tr>
                                    ) : (
                                        recentOrders.map((order) => {
                                            const itemNames = order.items
                                                ?.map((item) => item.name)
                                                .filter(Boolean)
                                                .join(", ");

                                            return (
                                                <tr
                                                    key={order._id}
                                                    className="transition hover:bg-stone-50"
                                                >
                                                    <td className="px-6 py-4 font-bold text-stone-700">
                                                        #{order._id.slice(-6).toUpperCase()}
                                                    </td>

                                                    <td className="px-6 py-4 text-stone-600">
                                                        {
                                                            order.customer?.name &&
                                                                order.customer.name !== "customer"
                                                                ? order.customer.name
                                                                : order.customer?.email?.split("@")[0] || "Customer"
                                                        }
                                                    </td>

                                                    <td className="max-w-[200px] truncate px-6 py-4 font-medium text-stone-600">
                                                        {itemNames || "Menu Item"}
                                                    </td>

                                                    <td className="px-6 py-4 font-bold">
                                                        {formatPrice(order.totalAmount || 0)}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <span className={`rounded-full px-3 py-1 text-xs font-bold ${getStatusStyle(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </section>

                    {/* Subscription */}
                    <section className="rounded-2xl border border-orange-200 bg-orange-50/60 p-6 md:p-7">
                        <div className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
                            <div className="flex items-start gap-4">
                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-orange-500 text-white">
                                    <Store size={23} />
                                </div>

                                <div>
                                    <h3 className="text-lg font-black capitalize">
                                        {statsLoading
                                            ? "Loading Plan..."
                                            : `${vendorStats?.subscriptionPlan || "Free"} Plan`}
                                    </h3>

                                    <p className="mt-1 max-w-lg text-sm leading-6 text-stone-500">
                                        {vendorStats?.subscriptionPlan === "premium"
                                            ? "You are enjoying unlimited menu items and Premium business features."
                                            : "You are currently using the Free Plan. Upgrade to Premium to unlock unlimited menu items and more business features."}
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/vendor/subscription"
                                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                {vendorStats?.subscriptionPlan === "premium"
                                    ? "Manage Subscription"
                                    : "Explore Premium"}
                            </Link>
                        </div>
                    </section>

                </div>
            </main>
        </div>
    );
}
