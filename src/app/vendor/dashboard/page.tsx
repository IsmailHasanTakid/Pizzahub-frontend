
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
    TrendingUp,
    Clock,
    CheckCircle,
    DollarSign,
    ArrowUpRight,
    Store,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const menuItems = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

const stats = [
    {
        label: "Total Menu Items",
        value: "24",
        change: "+4 this month",
        icon: Pizza,
    },
    {
        label: "Total Orders",
        value: "186",
        change: "+12.5% this month",
        icon: ShoppingBag,
    },
    {
        label: "Total Revenue",
        value: "৳48,650",
        change: "+8.2% this month",
        icon: DollarSign,
    },
    {
        label: "Pending Orders",
        value: "08",
        change: "Needs attention",
        icon: Clock,
    },
];

const recentOrders = [
    { id: "#PH-1024", customer: "Rahim Ahmed", item: "Margherita Pizza", amount: "৳550", status: "Preparing" },
    { id: "#PH-1023", customer: "Nusrat Jahan", item: "Chicken BBQ Pizza", amount: "৳750", status: "Delivered" },
    { id: "#PH-1022", customer: "Sakib Hasan", item: "Pepperoni Pizza", amount: "৳850", status: "Pending" },
    { id: "#PH-1021", customer: "Mim Akter", item: "Cheese Lover Pizza", amount: "৳650", status: "Delivered" },
];

export default function VendorDashboard() {
    const { data: session } = useSession();
    const router = useRouter();

    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    const vendorName = session?.user?.name || "Pizza Vendor";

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
                            <p className="text-xs text-stone-400">Vendor Account</p>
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

                    {/* Stats */}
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
                                        {stat.value}
                                    </h3>
                                    <p className="mt-2 text-xs font-semibold text-emerald-600">
                                        {stat.change}
                                    </p>
                                </div>
                            );
                        })}
                    </section>

                    {/* Orders */}
                    <section className="mb-8 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                        <div className="flex items-center justify-between border-b border-stone-100 p-5 md:p-6">
                            <div>
                                <h3 className="text-lg font-bold">Recent Orders</h3>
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
                                        <th className="px-6 py-4">Pizza</th>
                                        <th className="px-6 py-4">Amount</th>
                                        <th className="px-6 py-4">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-stone-100">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="transition hover:bg-stone-50">
                                            <td className="px-6 py-4 font-bold text-stone-700">
                                                {order.id}
                                            </td>
                                            <td className="px-6 py-4 text-stone-600">
                                                {order.customer}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-stone-600">
                                                {order.item}
                                            </td>
                                            <td className="px-6 py-4 font-bold">
                                                {order.amount}
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className={`rounded-full px-3 py-1 text-xs font-bold ${order.status === "Delivered"
                                                        ? "bg-emerald-50 text-emerald-600"
                                                        : order.status === "Preparing"
                                                            ? "bg-blue-50 text-blue-600"
                                                            : "bg-orange-50 text-orange-600"
                                                    }`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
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
                                    <h3 className="text-lg font-black">Free Plan</h3>
                                    <p className="mt-1 max-w-lg text-sm leading-6 text-stone-500">
                                        You are currently using the Free Plan. Upgrade to Premium to unlock unlimited menu items and more business features.
                                    </p>
                                </div>
                            </div>

                            <Link
                                href="/vendor/subscription"
                                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-stone-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                Explore Premium
                            </Link>
                        </div>
                    </section>

                </div>
            </main>
        </div>
    );
}
