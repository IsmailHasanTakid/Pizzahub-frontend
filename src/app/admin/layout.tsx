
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
    Settings,
    ShieldCheck,
    Users,
    X,
    ChevronRight,
} from "lucide-react";
import { toast } from "react-toastify";

import { signOut, useSession } from "@/lib/auth-client";

const NAV = [
    { label: "Overview", href: "/admin/dashboard", icon: LayoutDashboard },
    { label: "Manage Users", href: "/admin/users", icon: Users },
    { label: "Manage Menu Items", href: "/admin/menu-items", icon: Pizza },
    { label: "Transactions", href: "/admin/transactions", icon: CreditCard },
    { label: "Profile Settings", href: "/admin/settings", icon: Settings },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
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

        if (role !== "admin") {
            router.replace(role === "vendor" ? "/vendor/dashboard" : "/customer/dashboard");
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

    if (isPending || !user || role !== "admin") {
        return (
            <div className="flex min-h-screen items-center justify-center bg-[#F5F7FF]">
                <Loader2 size={36} className="animate-spin text-indigo-600" />
            </div>
        );
    }

    const title = NAV.find((item) => item.href === pathname)?.label ?? "Admin Dashboard";
    const name = user.name || "Administrator";

    const SidebarContent = () => (
        <div className="flex h-full flex-col bg-white">

            {/* Brand */}
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-indigo-100/80 bg-gradient-to-r from-[#F5F5FF] via-[#F8FAFF] to-[#EFF8FF] px-5 sm:px-6">
                <Link href="/" className="group flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 via-blue-600 to-sky-500 text-white shadow-lg shadow-indigo-200 transition duration-300 group-hover:scale-105">
                        <ShieldCheck size={23} strokeWidth={2.3} />
                    </div>

                    <div>
                        <h1 className="text-xl font-black tracking-tight text-slate-900">
                            Pizza<span className="text-indigo-600">Hub</span>
                        </h1>
                        <p className="mt-0.5 text-[9px] font-extrabold uppercase tracking-[2.5px] text-indigo-500">
                            Admin Portal
                        </p>
                    </div>
                </Link>

                <button
                    onClick={() => setOpen(false)}
                    className="rounded-xl p-2 text-slate-400 transition hover:bg-indigo-50 hover:text-indigo-600 lg:hidden"
                    aria-label="Close menu"
                >
                    <X size={20} />
                </button>
            </div>

            {/* Navigation */}
            <nav className="min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain px-3 py-5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:px-4 sm:py-7">
                <div className="mb-5 flex items-center justify-between px-3">
                    <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-slate-400">
                        Control Panel
                    </p>
                    <span className="rounded-md border border-indigo-100 bg-indigo-50 px-2 py-1 text-[9px] font-bold text-indigo-600">
                        ADMIN
                    </span>
                </div>

                {NAV.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;

                    return (
                        <Link
                            key={item.href}
                            href={item.href}
                            className={`group relative flex items-center justify-between gap-3 overflow-hidden rounded-xl border px-4 py-3.5 transition-all duration-300 ${active
                                ? "border-indigo-500/80 bg-gradient-to-r from-indigo-600 via-blue-600 to-sky-500 text-white shadow-lg shadow-indigo-200/70"
                                : "border-transparent text-slate-600 hover:border-indigo-100 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-sky-50 hover:text-indigo-600"
                                }`}
                        >
                            <span className="flex min-w-0 items-center gap-3">
                                <Icon
                                    size={19}
                                    strokeWidth={active ? 2.5 : 2}
                                    className={`shrink-0 transition-transform duration-200 ${active
                                        ? "text-white"
                                        : "text-slate-400 group-hover:scale-110 group-hover:text-indigo-500"
                                        }`}
                                />

                                <span className="truncate text-[13px] font-bold">
                                    {item.label}
                                </span>
                            </span>

                            {active && (
                                <ChevronRight size={17} className="shrink-0 text-white" />
                            )}
                        </Link>
                    );
                })}
            </nav>

            {/* Bottom Section */}
            <div className="shrink-0 border-t border-indigo-100/80 bg-gradient-to-b from-white to-[#F7F8FF] p-3 sm:p-4">
                <Link
                    href="/"
                    className="flex items-center gap-3 rounded-xl px-4 py-3 text-[13px] font-bold text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600"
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

                <p className="mt-4 text-center text-[10px] font-medium text-slate-400">
                    © 2026 PizzaHub. All rights reserved.
                </p>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F5F7FF] text-slate-800">

            {/* Centered Dashboard Container */}
            <div className="mx-auto flex min-h-screen w-full max-w-7xl items-start">

                {/* Desktop Sidebar */}
                <aside className="sticky top-24 hidden h-[calc(100dvh-6rem)] w-64 shrink-0 border-r border-indigo-100/80 bg-white shadow-[4px_0_24px_rgba(79,70,229,0.035)] lg:block">
                    <SidebarContent />
                </aside>

                {/* Main Workspace */}
                <div className="relative min-w-0 flex-1 bg-gradient-to-br from-[#FCFCFF] via-[#F8FAFF] to-[#F0F7FF]">

                    {/* Mobile Header */}
                    <header className="sticky top-0 z-30 flex h-16 items-center border-b border-indigo-100/80 bg-white/95 px-4 shadow-sm shadow-indigo-950/[0.025] backdrop-blur-xl lg:hidden">
                        <button
                            onClick={() => setOpen(true)}
                            className="rounded-xl border border-indigo-100 bg-white p-2 text-slate-600 shadow-sm transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600"
                            aria-label="Open menu"
                        >
                            <Menu size={23} />
                        </button>
                    </header>

                    {/* Mobile Sidebar Overlay */}
                    {open && (
                        <div className="fixed inset-0 z-50 lg:hidden">
                            <button
                                onClick={() => setOpen(false)}
                                className="absolute inset-0 bg-indigo-950/30 backdrop-blur-[3px]"
                                aria-label="Close sidebar overlay"
                            />

                            <aside className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] animate-in slide-in-from-left duration-200 shadow-2xl shadow-indigo-950/20">
                                <SidebarContent />
                            </aside>
                        </div>
                    )}

                    {/* Main Content */}
                    <main className="min-h-screen min-w-0 w-full px-3 py-5 sm:px-5 sm:py-6 lg:px-7 lg:py-8">
                        <div className="mx-auto w-full max-w-7xl">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </div>
    );
}
