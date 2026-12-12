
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
        label: "Profile Settings",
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
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-orange-100/80 bg-gradient-to-r from-[#FFFCF7] to-orange-50/60 px-5 sm:px-6">
                <Link
                    href="/customer/dashboard"
                    onClick={() => setMobileOpen(false)}
                    className="group flex items-center gap-3"
                >

                    <div>
                        <h1 className="text-xl font-black tracking-tight text-stone-900">
                            Pizza<span className="text-orange-600">Hub</span>
                        </h1>

                        <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[2.5px] text-orange-500">
                            Customer Portal
                        </p>
                    </div>
                </Link>

                <button
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl p-2 text-stone-400 transition hover:bg-orange-100 hover:text-orange-600 lg:hidden"
                    aria-label="Close menu"
                >
                    <X size={21} />
                </button>
            </div>

            {/* User Information */}
            <div className="mx-4 mt-5 rounded-2xl border border-orange-100/80 bg-gradient-to-br from-orange-50 via-[#FFFAF4] to-white p-4 shadow-sm shadow-orange-950/[0.025]">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-orange-100 text-orange-600 shadow-sm ring-1 ring-orange-200">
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
                        <p className="truncate text-sm font-extrabold text-stone-900">
                            {user?.name || "Customer"}
                        </p>

                        <p className="mt-0.5 truncate text-xs text-stone-500">
                            {user?.email || "Welcome to PizzaHub"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <p className="mb-4 px-3 text-[10px] font-extrabold uppercase tracking-[2px] text-stone-400">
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
                            className={`group relative flex items-center justify-between overflow-hidden rounded-xl border px-4 py-3.5 transition-all duration-300 ${active
                                ? "border-orange-500/80 bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200/60"
                                : "border-transparent text-stone-600 hover:border-orange-100 hover:bg-orange-50/80 hover:text-orange-600"
                                }`}
                        >
                            <span className="flex items-center gap-3">
                                <Icon
                                    size={19}
                                    strokeWidth={active ? 2.5 : 2}
                                    className={`shrink-0 transition-transform duration-200 ${active
                                        ? "text-white"
                                        : "text-stone-400 group-hover:scale-110 group-hover:text-orange-500"
                                        }`}
                                />

                                <span className="flex items-center gap-2 text-sm font-bold">
                                    {item.label}

                                    {item.href === "/customer/cart" && cartCount > 0 && (
                                        <span className="rounded-full bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-600">
                                            {cartCount}
                                        </span>
                                    )}
                                </span>
                            </span>

                            {active && (
                                <ChevronRight
                                    size={17}
                                    className="text-white"
                                />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Section */}
            <div className="shrink-0 border-t border-orange-100/80 bg-gradient-to-b from-white to-[#FFFCF7] p-4">

                <div className="mb-4 rounded-2xl border border-orange-100/80 bg-white p-3.5 shadow-sm shadow-orange-950/[0.02] transition hover:border-orange-200 hover:shadow-md">

                    <Link
                        href="/menu"
                        onClick={() => setMobileOpen(false)}
                        className="mt-2 block text-xs font-bold text-orange-600 transition hover:text-red-600"
                    >
                        Explore Menu →
                    </Link>
                </div>

                <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-bold text-red-500 transition duration-200 hover:border-red-100 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                >
                    <LogOut size={19} />
                    {loggingOut ? "Logging out..." : "Logout"}
                </button>

                <p className="mt-4 text-center text-[10px] font-medium text-stone-400">
                    © 2026 PizzaHub. All rights reserved.
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#FFF8EE] text-stone-800">

            {/* Centered Dashboard Container */}
            <div className="mx-auto flex min-h-screen w-full max-w-7xl items-start">

                {/* Desktop Sidebar */}
                <aside className="sticky top-20 hidden h-[calc(100dvh-5rem)] w-64 shrink-0 border-r border-orange-100/80 bg-white shadow-[4px_0_24px_rgba(120,53,15,0.035)] lg:block">
                    <SidebarContent />
                </aside>

                {/* Main Workspace */}
                <div className="relative min-w-0 flex-1 bg-gradient-to-br from-[#FFFCF7] via-[#FFF9F1] to-[#FFF8EE]">

                    {/* Mobile Header */}
                    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-orange-100/80 bg-[#FFFCF7]/95 px-4 shadow-sm shadow-orange-950/[0.025] backdrop-blur-xl lg:hidden">
                        <button
                            onClick={() => setMobileOpen(true)}
                            className="rounded-xl border border-orange-100 bg-white p-2 text-stone-600 shadow-sm transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600"
                            aria-label="Open menu"
                        >
                            <Menu size={23} />
                        </button>
                    </header>

                    {/* Mobile Sidebar Overlay */}
                    {mobileOpen && (
                        <div className="fixed inset-0 z-50 lg:hidden">
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="absolute inset-0 bg-stone-950/40 backdrop-blur-[3px]"
                                aria-label="Close sidebar overlay"
                            />

                            <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] animate-in slide-in-from-left duration-200 shadow-2xl shadow-stone-950/20">
                                <SidebarContent />
                            </aside>
                        </div>
                    )}

                    {/* Main Content */}
                    <main className="min-h-screen min-w-0 w-full">
                        {children}
                    </main>

                </div>
            </div>
        </div>
    );
}
