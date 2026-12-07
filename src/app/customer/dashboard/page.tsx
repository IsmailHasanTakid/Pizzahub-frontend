
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    LayoutDashboard,
    ShoppingBag,
    Heart,
    MapPin,
    User,
    Settings,
    LogOut,
    Menu,
    X,
    Clock,
    ArrowUpRight,
    PackageCheck,
    Pizza,
    ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";
import { signOut, useSession } from "@/lib/auth-client";

const stats = [
    {
        title: "Total Orders",
        value: "24",
        icon: ShoppingBag,
        color: "bg-orange-100 text-orange-600",
    },
    {
        title: "Completed",
        value: "18",
        icon: PackageCheck,
        color: "bg-green-100 text-green-600",
    },
    {
        title: "Pending",
        value: "03",
        icon: Clock,
        color: "bg-blue-100 text-blue-600",
    },
    {
        title: "Favorites",
        value: "08",
        icon: Heart,
        color: "bg-pink-100 text-pink-600",
    },
];

const recentOrders = [
    {
        id: "#PH-1024",
        name: "Margherita Pizza",
        date: "Dec 06, 2026",
        price: "$18.50",
        status: "Delivered",
        color: "bg-green-100 text-green-700",
    },
    {
        id: "#PH-1023",
        name: "Pepperoni Pizza",
        date: "Dec 04, 2026",
        price: "$22.00",
        status: "Preparing",
        color: "bg-orange-100 text-orange-700",
    },
    {
        id: "#PH-1022",
        name: "BBQ Chicken Pizza",
        date: "Dec 02, 2026",
        price: "$20.50",
        status: "Delivered",
        color: "bg-green-100 text-green-700",
    },
];

const navigation = [
    { label: "Overview", icon: LayoutDashboard, href: "/customer/dashboard" },
    { label: "My Orders", icon: ShoppingBag, href: "/customer/orders" },
    { label: "Favorites", icon: Heart, href: "/customer/favorites" },
    { label: "Addresses", icon: MapPin, href: "/customer/addresses" },
    { label: "My Profile", icon: User, href: "/customer/profile" },
    { label: "Settings", icon: Settings, href: "/customer/settings" },
];

export default function CustomerDashboard() {
    const router = useRouter();
    const { data: session } = useSession();
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const customerName = session?.user?.name || "Customer";

    // Logout user
    const handleLogout = async () => {
        setLoggingOut(true);

        try {
            const { error } = await signOut();

            if (error) {
                toast.error(error.message || "Logout failed.");
                return;
            }

            toast.success("Logged out successfully.");
            router.replace("/sign-in");
            router.refresh();
        } catch {
            toast.error("Something went wrong.");
        } finally {
            setLoggingOut(false);
        }
    };

    return (
        <main className="min-h-screen bg-[#FFF9F1] text-[#29221E]">

            {/* Mobile Header */}
            <header className="sticky top-0 z-30 flex items-center justify-between border-b border-orange-100 bg-white px-5 py-4 lg:hidden">
                <Link href="/" className="text-xl font-black">
                    Pizza<span className="text-orange-500">Hub</span>
                </Link>

                <button
                    onClick={() => setSidebarOpen(!sidebarOpen)}
                    className="rounded-lg p-2 hover:bg-orange-50"
                    aria-label="Toggle sidebar"
                >
                    {sidebarOpen ? <X /> : <Menu />}
                </button>
            </header>

            <div className="mx-auto flex min-h-screen max-w-[1600px]">

                {/* Sidebar */}
                <aside
                    className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-orange-100 bg-white p-6 transition-transform duration-300 lg:sticky lg:top-0 lg:h-screen lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
                        }`}
                >
                    <Link href="/" className="mb-12 text-2xl font-black">
                        Pizza<span className="text-orange-500">Hub</span>
                    </Link>

                    <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-gray-400">
                        Customer Menu
                    </p>

                    <nav className="flex-1 space-y-2">
                        {navigation.map((item) => {
                            const Icon = item.icon;
                            const active = item.label === "Overview";

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    onClick={() => setSidebarOpen(false)}
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active
                                            ? "bg-orange-500 text-white shadow-lg shadow-orange-500/20"
                                            : "text-gray-500 hover:bg-orange-50 hover:text-orange-600"
                                        }`}
                                >
                                    <Icon size={19} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="rounded-2xl bg-[#FFF5E9] p-4">
                        <div className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                            <Pizza size={21} />
                        </div>

                        <h3 className="font-bold">Hungry?</h3>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                            Explore delicious pizzas and order your favorite.
                        </p>

                        <Link
                            href="/menu"
                            className="mt-3 inline-flex items-center gap-1 text-sm font-bold text-orange-600"
                        >
                            Explore Menu <ArrowUpRight size={15} />
                        </Link>
                    </div>

                    <button
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="mt-6 flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                    >
                        <LogOut size={19} />
                        {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                </aside>

                {/* Mobile Overlay */}
                {sidebarOpen && (
                    <button
                        aria-label="Close sidebar"
                        onClick={() => setSidebarOpen(false)}
                        className="fixed inset-0 z-30 bg-black/40 lg:hidden"
                    />
                )}

                {/* Main Content */}
                <section className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">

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
                                Here&apos;s what&apos;s happening with your orders.
                            </p>
                        </div>

                        <Link
                            href="/customer/profile"
                            className="flex h-12 w-12 items-center justify-center rounded-full border border-orange-200 bg-white text-orange-600 shadow-sm"
                        >
                            <User size={21} />
                        </Link>
                    </div>

                    {/* Statistics */}
                    <div className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {stats.map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.title}
                                    className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm shadow-orange-950/[0.02]"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${stat.color}`}>
                                            <Icon size={21} />
                                        </div>
                                        <ArrowUpRight size={18} className="text-gray-300" />
                                    </div>

                                    <p className="mt-5 text-sm font-medium text-gray-500">
                                        {stat.title}
                                    </p>
                                    <h2 className="mt-1 text-3xl font-black">
                                        {stat.value}
                                    </h2>
                                </div>
                            );
                        })}
                    </div>

                    {/* Recent Orders */}
                    <div className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm shadow-orange-950/[0.02]">
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-5 py-5 sm:px-7">
                            <div>
                                <h2 className="text-lg font-black">Recent Orders</h2>
                                <p className="mt-1 text-xs text-gray-400">
                                    Your latest pizza orders
                                </p>
                            </div>

                            <Link
                                href="/customer/orders"
                                className="flex items-center gap-1 text-sm font-bold text-orange-600 hover:text-orange-700"
                            >
                                View All <ChevronRight size={17} />
                            </Link>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full min-w-[650px] text-left">
                                <thead className="bg-[#FFFAF4] text-xs uppercase tracking-wider text-gray-400">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Order</th>
                                        <th className="px-6 py-4 font-semibold">Item</th>
                                        <th className="px-6 py-4 font-semibold">Date</th>
                                        <th className="px-6 py-4 font-semibold">Amount</th>
                                        <th className="px-6 py-4 font-semibold">Status</th>
                                    </tr>
                                </thead>

                                <tbody className="divide-y divide-gray-100">
                                    {recentOrders.map((order) => (
                                        <tr key={order.id} className="transition hover:bg-orange-50/40">
                                            <td className="px-6 py-5 text-sm font-bold">
                                                {order.id}
                                            </td>
                                            <td className="px-6 py-5 text-sm font-semibold">
                                                {order.name}
                                            </td>
                                            <td className="px-6 py-5 text-sm text-gray-500">
                                                {order.date}
                                            </td>
                                            <td className="px-6 py-5 text-sm font-bold">
                                                {order.price}
                                            </td>
                                            <td className="px-6 py-5">
                                                <span className={`rounded-full px-3 py-1.5 text-xs font-bold ${order.color}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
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
        </main>
    );
}
