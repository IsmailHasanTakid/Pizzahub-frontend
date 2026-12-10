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
        <div className="min-h-screen bg-[#faf9f6] text-stone-800">
            {open && (
                <div
                    className="fixed inset-0 z-40 bg-stone-950/50 lg:hidden"
                    onClick={() => setOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-stone-200 bg-white transition-transform duration-300 lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"
                    }`}
            >
                <div className="flex h-20 items-center justify-between border-b border-stone-100 px-6">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-red-600 to-orange-500 text-white">
                            <Pizza size={22} />
                        </div>
                        <div>
                            <h1 className="text-xl font-black tracking-tight">
                                Pizza<span className="text-red-600">Hub</span>
                            </h1>
                            <p className="text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                                Vendor Portal
                            </p>
                        </div>
                    </Link>

                    <button
                        onClick={() => setOpen(false)}
                        className="rounded-lg p-2 text-stone-500 hover:bg-stone-100 lg:hidden"
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                        Workspace
                    </p>

                    {NAV.map((item) => {
                        const Icon = item.icon;
                        const active = pathname === item.href;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active
                                    ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-lg shadow-orange-200"
                                    : "text-stone-500 hover:bg-orange-50 hover:text-orange-600"
                                    }`}
                            >
                                <Icon size={19} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="space-y-1 border-t border-stone-100 p-4">
                    <Link
                        href="/"
                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-500 transition hover:bg-orange-50 hover:text-orange-600"
                    >
                        <Home size={19} />
                        Back to Website
                    </Link>

                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main */}
            <div className="lg:pl-64">
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur-xl md:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setOpen(true)}
                            className="rounded-xl border border-stone-200 p-2.5 text-stone-600 lg:hidden"
                            aria-label="Open menu"
                        >
                            <Menu size={20} />
                        </button>

                        <div>
                            <p className="text-xs font-medium text-stone-400">Vendor Workspace</p>
                            <h2 className="text-lg font-bold">{title}</h2>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-bold">{name}</p>
                            <p className="text-xs text-stone-400">Vendor Account</p>
                        </div>

                        {user.image ? (
                            <img
                                src={user.image}
                                alt={name}
                                className="h-10 w-10 rounded-full object-cover"
                            />
                        ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-600">
                                {name.charAt(0).toUpperCase()}
                            </div>
                        )}
                    </div>
                </header>

                <main className="p-5 md:p-8">{children}</main>
            </div>
        </div>
    );
}