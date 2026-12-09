
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    Pizza,
    ShoppingBag,
    Star,
    CreditCard,
    Settings,
    LogOut,
    Search,
    Clock,
    CheckCircle,
    XCircle,
    Loader2,
    Package,
    MapPin,
    CalendarDays,
    RefreshCw,
    Eye,
    Filter,
} from "lucide-react";

import { useSession, signOut, authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

interface OrderItem {
    menuItemId?: string;
    name?: string;
    price?: number;
    quantity?: number;
    imageUrl?: string;
}

interface Customer {
    name?: string;
    email?: string;
    image?: string;
}

interface VendorOrder {
    _id: string;
    items?: OrderItem[];
    customer?: Customer | null;
    totalAmount?: number;
    subtotal?: number;
    deliveryAddress?: string;
    phone?: string;
    status: OrderStatus;
    createdAt?: string;
    updatedAt?: string;
}

const menuItems = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

const formatPrice = (amount: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(amount || 0);

const formatDate = (date?: string) => {
    if (!date) return "N/A";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "N/A";

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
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

export default function VendorOrders() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    const [orders, setOrders] = useState<VendorOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const vendorName = session?.user?.name || "Pizza Vendor";

    // Get authentication token
    const getToken = async () => {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
            throw new Error("Authentication failed. Please sign in again.");
        }

        return data.token;
    };

    // Fetch vendor orders
    const fetchOrders = async () => {
        try {
            setLoading(true);

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/api/vendor/orders?page=1&limit=50`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to load orders.");
            }

            setOrders(Array.isArray(result.data) ? result.data : []);

        } catch (error) {
            console.error("Fetch Vendor Orders Error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load orders."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (isPending) return;

        if (!session?.user) {
            setLoading(false);
            router.replace("/sign-in");
            return;
        }

        fetchOrders();
    }, [session?.user?.id, isPending]);

    // Update order status
    const handleStatusUpdate = async (
        orderId: string,
        status: "accepted" | "rejected"
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to ${status} this order?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(orderId);

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/api/vendor/orders/${orderId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Failed to update order.");
            }

            setOrders((previousOrders) =>
                previousOrders.map((order) =>
                    order._id === orderId
                        ? { ...order, status: result.data?.status || status }
                        : order
                )
            );

            toast.success(result.message || `Order ${status} successfully!`);

        } catch (error) {
            console.error("Update Order Error:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update order."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Logout
    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    // Search and filter
    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const customerName =
                order.customer?.name &&
                    order.customer.name !== "customer"
                    ? order.customer.name
                    : order.customer?.email?.split("@")[0] || "Customer";

            const orderId = order._id.toLowerCase();

            const itemNames = order.items
                ?.map((item) => item.name || "")
                .join(" ")
                .toLowerCase() || "";

            const searchText = search.toLowerCase();

            const matchesSearch =
                customerName.toLowerCase().includes(searchText) ||
                orderId.includes(searchText) ||
                itemNames.includes(searchText) ||
                order.customer?.email?.toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "all" ||
                order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const stats = [
        {
            label: "Total Orders",
            value: orders.length,
            icon: ShoppingBag,
            color: "bg-orange-50 text-orange-500",
        },
        {
            label: "Pending Orders",
            value: orders.filter((order) => order.status === "pending").length,
            icon: Clock,
            color: "bg-amber-50 text-amber-600",
        },
        {
            label: "Accepted Orders",
            value: orders.filter((order) => order.status === "accepted").length,
            icon: CheckCircle,
            color: "bg-emerald-50 text-emerald-600",
        },
        {
            label: "Rejected Orders",
            value: orders.filter((order) => order.status === "rejected").length,
            icon: XCircle,
            color: "bg-red-50 text-red-500",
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
                            const active = item.href === "/vendor/orders";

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
                        <h2 className="text-lg font-bold">
                            Customer Orders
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

                    {/* Page Heading */}
                    <section className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-black tracking-tight md:text-3xl">
                                Manage Orders
                            </h1>
                            <p className="mt-2 text-sm text-stone-500">
                                Track customer orders and manage their status.
                            </p>
                        </div>

                        <button
                            onClick={fetchOrders}
                            disabled={loading}
                            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm font-bold text-stone-600 shadow-sm transition hover:border-orange-300 hover:text-orange-600 disabled:opacity-50"
                        >
                            <RefreshCw
                                size={17}
                                className={loading ? "animate-spin" : ""}
                            />
                            Refresh Orders
                        </button>
                    </section>

                    {/* Statistics */}
                    <section className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="mb-5 flex items-center justify-between">
                                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                                            <Icon size={21} />
                                        </div>
                                    </div>

                                    <p className="text-sm font-medium text-stone-400">
                                        {stat.label}
                                    </p>

                                    <h3 className="mt-2 text-2xl font-black">
                                        {loading ? (
                                            <Loader2 size={22} className="animate-spin" />
                                        ) : (
                                            stat.value
                                        )}
                                    </h3>
                                </div>
                            );
                        })}
                    </section>

                    {/* Orders Section */}
                    <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white">

                        {/* Search and Filter */}
                        <div className="border-b border-stone-100 p-5 md:p-6">
                            <div className="mb-5">
                                <h3 className="text-lg font-bold">
                                    All Customer Orders
                                </h3>
                                <p className="mt-1 text-xs text-stone-400">
                                    Review orders and respond to pending requests.
                                </p>
                            </div>

                            <div className="flex flex-col gap-3 md:flex-row">
                                <div className="relative flex-1">
                                    <Search
                                        size={18}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                    />

                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        placeholder="Search customer, order ID or pizza..."
                                        className="w-full rounded-xl border border-stone-200 bg-stone-50 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-orange-400 focus:bg-white"
                                    />
                                </div>

                                <div className="relative md:w-52">
                                    <Filter
                                        size={17}
                                        className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                    />

                                    <select
                                        value={statusFilter}
                                        onChange={(e) => setStatusFilter(e.target.value)}
                                        className="w-full appearance-none rounded-xl border border-stone-200 bg-stone-50 py-3 pl-11 pr-4 text-sm font-medium outline-none focus:border-orange-400"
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

                        {/* Orders List */}
                        {loading ? (
                            <div className="py-20 text-center">
                                <Loader2
                                    size={35}
                                    className="mx-auto animate-spin text-orange-500"
                                />
                                <p className="mt-4 text-sm font-medium text-stone-400">
                                    Loading customer orders...
                                </p>
                            </div>
                        ) : filteredOrders.length === 0 ? (
                            <div className="px-5 py-20 text-center">
                                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                                    <Package size={30} />
                                </div>

                                <h3 className="mt-5 text-lg font-bold">
                                    No orders found
                                </h3>

                                <p className="mt-2 text-sm text-stone-400">
                                    {orders.length === 0
                                        ? "You haven't received any customer orders yet."
                                        : "Try changing your search or status filter."}
                                </p>

                                {(search || statusFilter !== "all") && (
                                    <button
                                        onClick={() => {
                                            setSearch("");
                                            setStatusFilter("all");
                                        }}
                                        className="mt-5 text-sm font-bold text-orange-500 hover:text-orange-600"
                                    >
                                        Clear Filters
                                    </button>
                                )}
                            </div>
                        ) : (
                            <div className="divide-y divide-stone-100">
                                {filteredOrders.map((order) => {
                                    const customerName =
                                        order.customer?.name &&
                                            order.customer.name !== "customer"
                                            ? order.customer.name
                                            : order.customer?.email?.split("@")[0] || "Customer";

                                    const isUpdating = updatingId === order._id;

                                    return (
                                        <article
                                            key={order._id}
                                            className="p-5 transition hover:bg-stone-50/70 md:p-6"
                                        >
                                            {/* Order Header */}
                                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                                <div>
                                                    <div className="flex flex-wrap items-center gap-3">
                                                        <h4 className="font-black text-stone-800">
                                                            Order #{order._id.slice(-6).toUpperCase()}
                                                        </h4>

                                                        <span className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ${getStatusStyle(order.status)}`}>
                                                            {order.status}
                                                        </span>
                                                    </div>

                                                    <p className="mt-2 flex items-center gap-2 text-xs text-stone-400">
                                                        <CalendarDays size={14} />
                                                        {formatDate(order.createdAt)}
                                                    </p>
                                                </div>

                                                <p className="text-xl font-black text-orange-600">
                                                    {formatPrice(order.totalAmount ?? order.subtotal ?? 0)}
                                                </p>
                                            </div>

                                            {/* Customer Information */}
                                            <div className="mt-5 grid gap-4 rounded-xl bg-stone-50 p-4 md:grid-cols-2">
                                                <div>
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                        Customer
                                                    </p>
                                                    <p className="mt-1 text-sm font-bold text-stone-700">
                                                        {customerName}
                                                    </p>
                                                    <p className="mt-1 text-xs text-stone-500">
                                                        {order.customer?.email || "No email available"}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                        Delivery Address
                                                    </p>
                                                    <p className="mt-2 flex items-start gap-2 text-sm text-stone-600">
                                                        <MapPin
                                                            size={16}
                                                            className="mt-0.5 shrink-0 text-orange-500"
                                                        />
                                                        {order.deliveryAddress || "Address not available"}
                                                    </p>

                                                    {order.phone && (
                                                        <p className="mt-2 text-xs text-stone-500">
                                                            Phone: {order.phone}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Ordered Items */}
                                            <div className="mt-5">
                                                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-stone-400">
                                                    Ordered Items
                                                </p>

                                                <div className="space-y-3">
                                                    {order.items?.map((item, index) => (
                                                        <div
                                                            key={`${order._id}-${index}`}
                                                            className="flex items-center gap-3"
                                                        >
                                                            {item.imageUrl ? (
                                                                <img
                                                                    src={item.imageUrl}
                                                                    alt={item.name || "Menu item"}
                                                                    className="h-12 w-12 rounded-xl object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-50 text-orange-500">
                                                                    <Pizza size={20} />
                                                                </div>
                                                            )}

                                                            <div className="min-w-0 flex-1">
                                                                <p className="truncate text-sm font-bold text-stone-700">
                                                                    {item.name || "Menu Item"}
                                                                </p>
                                                                <p className="mt-1 text-xs text-stone-400">
                                                                    Qty: {item.quantity || 1}
                                                                </p>
                                                            </div>

                                                            <p className="shrink-0 text-sm font-bold text-stone-700">
                                                                {formatPrice(
                                                                    (item.price || 0) * (item.quantity || 1)
                                                                )}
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
                                                        : `This order has been ${order.status}.`}
                                                </p>

                                                {order.status === "pending" && (
                                                    <div className="flex gap-2">
                                                        <button
                                                            onClick={() =>
                                                                handleStatusUpdate(order._id, "rejected")
                                                            }
                                                            disabled={isUpdating}
                                                            className="inline-flex items-center gap-2 rounded-xl border border-red-200 bg-white px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                                                        >
                                                            {isUpdating ? (
                                                                <Loader2 size={15} className="animate-spin" />
                                                            ) : (
                                                                <XCircle size={15} />
                                                            )}
                                                            Reject
                                                        </button>

                                                        <button
                                                            onClick={() =>
                                                                handleStatusUpdate(order._id, "accepted")
                                                            }
                                                            disabled={isUpdating}
                                                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600 disabled:opacity-50"
                                                        >
                                                            {isUpdating ? (
                                                                <Loader2 size={15} className="animate-spin" />
                                                            ) : (
                                                                <CheckCircle size={15} />
                                                            )}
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

                        {/* Footer */}
                        {!loading && filteredOrders.length > 0 && (
                            <div className="border-t border-stone-100 bg-stone-50/70 px-5 py-4">
                                <p className="text-xs font-medium text-stone-400">
                                    Showing {filteredOrders.length} of {orders.length} loaded orders
                                </p>
                            </div>
                        )}
                    </section>

                </div>
            </main>
        </div>
    );
}
