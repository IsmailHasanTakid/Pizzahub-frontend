
"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
    ShoppingCart,
    Pizza,
    ChevronRight,
} from "lucide-react";
import { getCart } from "@/lib/cart";

import { signOut, useSession } from "@/lib/auth-client";
import { toast } from "react-toastify";

const navigation = [
    {
        label: "Overview",
        href: "/customer/dashboard",
        icon: LayoutDashboard,
    },
    {
        label: "My Orders",
        href: "/customer/orders",
        icon: ShoppingBag,
    },
    {
        label: "My Cart",
        href: "/customer/cart",
        icon: ShoppingCart,
    },
    {
        label: "Favorites",
        href: "/customer/favorites",
        icon: Heart,
    },
    {
        label: "Addresses",
        href: "/customer/addresses",
        icon: MapPin,
    },
    {
        label: "My Profile",
        href: "/customer/profile",
        icon: User,
    },
    {
        label: "Settings",
        href: "/customer/settings",
        icon: Settings,
    },
];

export default function CustomerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();
    const { data: session } = useSession();

    const [mobileOpen, setMobileOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const user = session?.user;
    const [cartCount, setCartCount] = useState(0);


    useEffect(() => {
        const updateCartCount = () => {
            const cart = getCart();

            const count = cart.reduce(
                (total, item) => total + item.quantity,
                0
            );

            setCartCount(count);
        };

        updateCartCount();

        window.addEventListener("cart-updated", updateCartCount);
        window.addEventListener("storage", updateCartCount);

        return () => {
            window.removeEventListener("cart-updated", updateCartCount);
            window.removeEventListener("storage", updateCartCount);
        };
    }, []);


    const handleLogout = async () => {
        try {
            setLoggingOut(true);

            await signOut();

            toast.success("Logged out successfully.");
            router.replace("/sign-in");
        } catch {
            toast.error("Failed to log out. Please try again.");
        } finally {
            setLoggingOut(false);
        }
    };

    const isActive = (href: string) => {
        if (href === "/customer/dashboard") {
            return pathname === href;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-white">
            {/* Brand */}
            <div className="flex h-20 items-center justify-between border-b border-stone-100 px-6">
                <Link
                    href="/customer/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3"
                >
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500 text-white shadow-lg shadow-orange-200">
                        <Pizza size={24} />
                    </div>

                    <div>
                        <h1 className="text-xl font-extrabold tracking-tight text-gray-900">
                            PizzaHub
                        </h1>
                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-orange-500">
                            Customer Portal
                        </p>
                    </div>
                </Link>

                <button
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 lg:hidden"
                    aria-label="Close menu"
                >
                    <X size={21} />
                </button>
            </div>

            {/* User Information */}
            <div className="mx-4 mt-5 rounded-2xl bg-orange-50 p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-200 text-orange-700">
                        {user?.image ? (
                            <img
                                src={user.image}
                                alt="Profile"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <User size={21} />
                        )}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-gray-900">
                            {user?.name || "Customer"}
                        </p>
                        <p className="truncate text-xs text-gray-500">
                            {user?.email || "Welcome to PizzaHub"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
                <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[1.5px] text-gray-400">
                    Main Menu
                </p>

                {navigation.map((item) => {
                    const Icon = item.icon;
                    const active = isActive(item.href);

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setMobileOpen(false)}
                            className={`group flex items-center justify-between rounded-xl px-4 py-3 transition-all duration-200 ${active
                                ? "bg-orange-500 text-white shadow-lg shadow-orange-100"
                                : "text-gray-600 hover:bg-orange-50 hover:text-orange-600"
                                }`}
                        >
                            <span className="flex items-center gap-3">
                                <Icon size={19} />


                                <span className="flex items-center gap-2 text-sm font-semibold">
                                    {item.label}

                                    {item.href === "/cart" && cartCount > 0 && (
                                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-600">
                                            {cartCount}
                                        </span>
                                    )}
                                </span>

                            </span>

                            {active && (
                                <ChevronRight size={17} />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Section */}
            <div className="border-t border-stone-100 p-4">
                <div className="mb-4 rounded-xl bg-gray-50 p-3">
                    <div className="flex items-center gap-2 text-orange-500">
                        <Pizza size={17} />
                        <span className="text-xs font-bold text-gray-700">
                            Craving something delicious?
                        </span>
                    </div>

                    <Link
                        href="/menu"
                        onClick={() => setMobileOpen(false)}
                        className="mt-2 block text-xs font-semibold text-orange-600 hover:text-orange-700"
                    >
                        Explore Menu →
                    </Link>
                </div>

                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50 disabled:opacity-50"
                >
                    <LogOut size={19} />
                    {loggingOut ? "Logging out..." : "Logout"}
                </button>

                <p className="mt-4 text-center text-[10px] text-gray-400">
                    © 2026 PizzaHub. All rights reserved.
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#faf9f7]">
            {/* Desktop Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-stone-100 lg:block">
                <SidebarContent />
            </aside>

            {/* Mobile Header */}
            <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-stone-100 bg-white px-4 lg:hidden">
                <button
                    onClick={() => setMobileOpen(true)}
                    className="rounded-xl p-2 text-gray-700 transition hover:bg-gray-100"
                    aria-label="Open menu"
                >
                    <Menu size={23} />
                </button>

                <Link
                    href="/customer/dashboard"
                    className="flex items-center gap-2"
                >
                    <Pizza size={23} className="text-orange-500" />
                    <span className="text-lg font-extrabold text-gray-900">
                        PizzaHub
                    </span>
                </Link>

                <div className="h-9 w-9 overflow-hidden rounded-full bg-orange-100">
                    {user?.image ? (
                        <img
                            src={user.image}
                            alt="Profile"
                            className="h-full w-full object-cover"
                        />
                    ) : (
                        <div className="flex h-full items-center justify-center text-orange-600">
                            <User size={18} />
                        </div>
                    )}
                </div>
            </header>

            {/* Mobile Sidebar Overlay */}
            {mobileOpen && (
                <div className="fixed inset-0 z-50 lg:hidden">
                    <button
                        onClick={() => setMobileOpen(false)}
                        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
                        aria-label="Close sidebar overlay"
                    />

                    <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] animate-in slide-in-from-left duration-200">
                        <SidebarContent />
                    </aside>
                </div>
            )}

            {/* Main Content */}
            <main className="min-h-screen min-w-0 lg:ml-64">
                {children}
            </main>
        </div>
    );
}
