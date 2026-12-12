
"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
    CreditCard,
    Home,
    LayoutDashboard,
    Loader2,
    LogOut,
    Menu,
    Pizza,
    PlusCircle,
    Settings,
    ShoppingBag,
    Star,
    X,
} from "lucide-react";
import { toast } from "react-toastify";

import { signOut, useSession } from "@/lib/auth-client";

const NAV = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu Items", href: "/vendor/menu", icon: Pizza },
    { label: "Add Menu Item", href: "/vendor/menu/add", icon: PlusCircle },
    { label: "Customer Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Profile Settings", href: "/vendor/settings", icon: Settings },
];

export default function VendorLayout({ children }: { children: ReactNode }) {
    const { data: session, isPending } = useSession();
    const router = useRouter();
    const pathname = usePathname();
    const [open, setOpen] = useState(false);

    const user = session?.user as
        | { name?: string; image?: string | null; role?: string }
        | undefined;

    const role = user?.role;
    const isLoggedIn = Boolean(user);

    // Role guard
    useEffect(() => {
        if (isPending) return;

        if (!isLoggedIn) {
            router.replace("/sign-in");
            return;
        }

        if (role !== "vendor") {
            router.replace(role === "admin" ? "/admin/dashboard" : "/customer/dashboard");
        }
    }, [isPending, isLoggedIn, role, router]);

    // Close mobile menu on navigation
    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    if (isPending || !user || role !== "vendor") {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
                <Loader2 size={36} className="animate-spin text-orange-500" />
            </div>
        );
    }

    const title = NAV.find((item) => item.href === pathname)?.label ?? "Vendor Dashboard";
    const name = user.name || "Pizza Vendor";

    return (
        <div className="min-h-screen overflow-x-clip bg-[#f8f8fa] text-slate-800">

            {/* Mobile Overlay */}
            {open && (
                <div
                    className="fixed inset-x-0 top-16 bottom-0 z-40 bg-slate-950/60 backdrop-blur-sm lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed left-0 top-16 bottom-0 z-50 flex h-[calc(100dvh-4rem)] w-[min(18rem,85vw)] flex-col border-r border-slate-200/80 bg-white shadow-[8px_0_35px_rgba(15,23,42,0.04)] transition-transform duration-300 lg:w-64 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                {/* Brand */}
                <div className="relative flex h-20 shrink-0 items-center justify-between border-b border-slate-100 px-4 sm:px-5">
                    <Link href="/" className="group flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 via-orange-600 to-orange-400 text-white shadow-lg shadow-orange-200 transition-transform duration-300 group-hover:scale-105">
                            <Pizza size={23} strokeWidth={2.3} />
                        </div>

                        <div className="min-w-0">
                            <h1 className="text-xl font-black tracking-tight text-slate-900">
                                Pizza<span className="text-orange-600">Hub</span>
                            </h1>
                            <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[2.5px] text-slate-400">
                                Vendor Portal
                            </p>
                        </div>
                    </Link>

                    <button
                        onClick={() => setOpen(false)}
                        className="shrink-0 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800 lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                {/* Navigation */}
                <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden px-3 py-5 sm:px-4 sm:py-7">
                    <div className="mb-5 flex items-center justify-between px-3">
                        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-slate-400">
                            Workspace
                        </p>
                        <span className="rounded-md bg-orange-50 px-2 py-1 text-[9px] font-bold text-orange-600">
                            VENDOR
                        </span>
                    </div>

                    {NAV.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`group relative flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3.5 text-[13px] font-bold transition-all duration-200 ${active
                                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-orange-200/70"
                                    : "text-slate-500 hover:bg-orange-50 hover:text-orange-600"
                                    }`}
                            >
                                {active && (
                                    <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-white/90" />
                                )}

                                <Icon
                                    size={19}
                                    strokeWidth={active ? 2.5 : 2}
                                    className={`shrink-0 transition-transform duration-200 ${active
                                        ? "text-white"
                                        : "text-slate-400 group-hover:scale-110 group-hover:text-orange-500"
                                        }`}
                                />

                                <span className="min-w-0">{item.label}</span>

                                {active && (
                                    <span className="ml-auto h-1.5 w-1.5 shrink-0 rounded-full bg-white shadow-[0_0_8px_rgba(255,255,255,0.9)]" />
                                )}
                            </Link>
                        );
                    })}
                </nav>

                {/* Bottom Section */}
                <div className="shrink-0 border-t border-slate-100 p-3 sm:p-4">
                    <div className="mb-3 rounded-2xl bg-gradient-to-br from-orange-50 to-red-50 p-3.5">
                        <div className="mb-2 flex items-center gap-2">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm">
                                <Pizza size={16} />
                            </div>
                            <div className="min-w-0">
                                <p className="text-xs font-extrabold text-slate-800">
                                    Your Workspace
                                </p>
                                <p className="text-[10px] text-slate-500">
                                    Manage your pizza business
                                </p>
                            </div>
                        </div>
                        <div className="h-1.5 overflow-hidden rounded-full bg-white">
                            <div className="h-full w-full rounded-full bg-gradient-to-r from-red-500 to-orange-400" />
                        </div>
                    </div>

                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-bold text-slate-500 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                        <Home size={18} />
                        Back to Website
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-bold text-slate-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Workspace */}
            <div className="min-h-screen min-w-0 lg:pl-64">

                {/* Top Header */}
                <header className="relative z-10 flex h-16 items-center justify-between gap-2 border-b border-slate-200/80 bg-white/90 px-3 shadow-[0_2px_15px_rgba(15,23,42,0.025)] backdrop-blur-xl sm:h-20 sm:px-6 lg:px-8">

                    <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                        <button
                            onClick={() => setOpen(true)}
                            className="shrink-0 rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 sm:p-2.5 lg:hidden"
                            aria-label="Open menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div className="min-w-0">
                            <div className="mb-0.5 hidden items-center gap-2 sm:flex">
                                <span className="h-1.5 w-1.5 rounded-full bg-orange-500" />
                                <p className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-slate-400">
                                    Vendor Workspace
                                </p>
                            </div>

                            <h2 className="truncate text-base font-black tracking-tight text-slate-900 sm:text-xl">
                                {title}
                            </h2>
                        </div>
                    </div>

                    {/* User Profile */}
                    <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="max-w-36 truncate text-sm font-extrabold text-slate-800">
                                {name}
                            </p>
                            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                Vendor Account
                            </p>
                        </div>

                        {user.image ? (
                            <img
                                src={user.image}
                                alt={name}
                                className="h-9 w-9 shrink-0 rounded-full border-2 border-white object-cover shadow-md ring-2 ring-orange-100 sm:h-10 sm:w-10"
                            />
                        ) : (
                            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-white bg-gradient-to-br from-red-500 to-orange-400 text-sm font-black text-white shadow-md ring-2 ring-orange-100 sm:h-10 sm:w-10">
                                {name.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                </header>
                {/* Page Content */}
                <main className="min-w-0 p-3 sm:p-4 md:p-5 lg:p-6">
                    <div className="mx-auto w-full max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>
        </div>
    );
}
