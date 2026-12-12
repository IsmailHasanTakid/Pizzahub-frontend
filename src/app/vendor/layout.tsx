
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
    ChevronRight,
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
            <div className="flex min-h-screen items-center justify-center bg-slate-50">
                <Loader2 size={36} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    const title = NAV.find((item) => item.href === pathname)?.label ?? "Vendor Dashboard";
    const name = user.name || "Pizza Vendor";

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-white">

            {/* Vendor Information */}
            <div className="mx-4 mt-5 rounded-2xl border border-indigo-100/80 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4 shadow-sm shadow-indigo-950/[0.025]">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-indigo-100 text-indigo-600 shadow-sm ring-1 ring-indigo-200">
                        {user.image ? (
                            <img
                                src={user.image}
                                alt="Profile"
                                className="h-full w-full object-cover"
                            />
                        ) : (
                            <span className="text-base font-black">
                                {name.charAt(0).toUpperCase()}
                            </span>
                        )}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-extrabold text-slate-900">
                            {name}
                        </p>
                        <p className="mt-0.5 text-xs font-medium text-slate-500">
                            Vendor Account
                        </p>
                    </div>
                </div>

                <div className="mt-3 flex items-center gap-2 border-t border-indigo-100/80 pt-3">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">
                        Business Workspace
                    </span>
                </div>
            </div>

            {/* Navigation */}
            <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                <p className="mb-4 px-3 text-[10px] font-extrabold uppercase tracking-[2px] text-slate-400">
                    Workspace Menu
                </p>

                {NAV.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            onClick={() => setOpen(false)}
                            className={`group relative flex items-center justify-between overflow-hidden rounded-xl border px-4 py-3.5 transition-all duration-300 ${active
                                ? "border-indigo-500/80 bg-gradient-to-r from-indigo-600 to-blue-600 text-white shadow-lg shadow-indigo-200/60"
                                : "border-transparent text-slate-600 hover:border-indigo-100 hover:bg-indigo-50/80 hover:text-indigo-700"
                                }`}
                        >
                            <span className="flex items-center gap-3">
                                <Icon
                                    size={19}
                                    strokeWidth={active ? 2.5 : 2}
                                    className={`shrink-0 transition-transform duration-200 ${active
                                        ? "text-white"
                                        : "text-slate-400 group-hover:scale-110 group-hover:text-indigo-600"
                                        }`}
                                />

                                <span className="text-sm font-bold">
                                    {item.label}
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
            <div className="shrink-0 border-t border-slate-100 bg-gradient-to-b from-white to-slate-50 p-4">

                <div className="mb-4 rounded-2xl border border-indigo-100/80 bg-white p-3.5 shadow-sm shadow-indigo-950/[0.02] transition hover:border-indigo-200 hover:shadow-md">
                    <div className="flex items-center gap-2">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-sm">
                            <Pizza size={17} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs font-extrabold text-slate-800">
                                Your Business
                            </p>
                            <p className="text-[10px] text-slate-500">
                                Manage your pizza business
                            </p>
                        </div>
                    </div>
                </div>


                <button
                    onClick={handleLogout}
                    className="flex w-full items-center gap-3 rounded-xl border border-transparent px-4 py-3 text-sm font-bold text-red-500 transition hover:border-red-100 hover:bg-red-50 hover:text-red-600"
                >
                    <LogOut size={19} />
                    Logout
                </button>

                <p className="mt-4 text-center text-[10px] font-medium text-slate-400">
                    © 2026 PizzaHub. All rights reserved.
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-slate-50 text-slate-800">

            {/* Centered Dashboard Container */}
            <div className="mx-auto flex min-h-screen w-full max-w-7xl items-start">

                {/* Desktop Sidebar */}
                <aside className="sticky top-20 hidden h-[calc(100dvh-5rem)] w-64 shrink-0 border-r border-slate-200/80 bg-white shadow-[4px_0_24px_rgba(15,23,42,0.035)] lg:block">
                    <SidebarContent />
                </aside>

                {/* Main Workspace */}
                <div className="relative min-w-0 flex-1 bg-gradient-to-br from-white via-slate-50 to-indigo-50/30">

                    {/* Mobile Header */}
                    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200/80 bg-white/95 px-4 shadow-sm shadow-slate-950/[0.025] backdrop-blur-xl lg:hidden">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setOpen(true)}
                                className="rounded-xl border border-slate-200 bg-white p-2 text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                                aria-label="Open menu"
                            >
                                <Menu size={23} />
                            </button>

                            <div className="min-w-0">
                                <p className="text-[9px] font-extrabold uppercase tracking-[1.5px] text-indigo-500">
                                    Vendor Workspace
                                </p>
                                <h2 className="truncate text-sm font-black text-slate-900">
                                    {title}
                                </h2>
                            </div>
                        </div>

                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-gradient-to-br from-indigo-600 to-cyan-500 text-sm font-black text-white shadow-sm ring-2 ring-indigo-100">
                            {user.image ? (
                                <img
                                    src={user.image}
                                    alt={name}
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                name.charAt(0).toUpperCase()
                            )}
                        </div>
                    </header>

                    {/* Mobile Sidebar Overlay */}
                    {open && (
                        <div className="fixed inset-0 z-50 lg:hidden">
                            <button
                                onClick={() => setOpen(false)}
                                className="absolute inset-0 bg-slate-950/45 backdrop-blur-[3px]"
                                aria-label="Close sidebar overlay"
                            />

                            <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] animate-in slide-in-from-left duration-200 shadow-2xl shadow-slate-950/20">
                                <SidebarContent />
                            </aside>
                        </div>
                    )}

                    {/* Desktop Page Header */}
                    <header className="sticky top-0 z-20 hidden h-20 items-center justify-between border-b border-slate-200/80 bg-white/90 px-6 shadow-sm shadow-slate-950/[0.02] backdrop-blur-xl lg:flex lg:px-8">
                        <div className="min-w-0">
                            <div className="mb-1 flex items-center gap-2">
                                <span className="h-1.5 w-1.5 rounded-full bg-cyan-500" />
                                <p className="text-[10px] font-extrabold uppercase tracking-[1.8px] text-slate-400">
                                    Vendor Workspace
                                </p>
                            </div>

                            <h2 className="truncate text-xl font-black tracking-tight text-slate-900">
                                {title}
                            </h2>
                        </div>


                    </header>

                    {/* Main Content */}
                    <main className="min-h-screen min-w-0 w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-8 lg:py-8">
                        {children}
                    </main>
                </div>
            </div>
        </div>
    );
}
