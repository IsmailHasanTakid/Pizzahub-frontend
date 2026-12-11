"use client";

import { useCallback, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import {
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    Legend,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import {
    Clock,
    CreditCard,
    Pizza,
    Store,
    UserRound,
    Users,
} from "lucide-react";

import { adminApi } from "@/lib/adminApi";
import { getErrorMessage } from "@/lib/api";
import type { AdminStats } from "@/types/admin";

export default function AdminOverviewPage() {
    const [stats, setStats] = useState<AdminStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const load = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const res = await adminApi.stats();
            setStats(res.data);
        } catch (err) {
            setError(getErrorMessage(err, "Failed to load statistics."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        load();
    }, [load]);

    if (error) {
        return (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200/80 bg-white px-4 py-16 text-center shadow-sm">
                <p className="text-sm font-semibold text-red-600">{error}</p>
                <button
                    onClick={load}
                    className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-bold text-white transition hover:bg-orange-600"
                >
                    Try again
                </button>
            </div>
        );
    }

    const userData = stats
        ? [
            { name: "Vendors", value: stats.users.vendors, color: "#ea580c" },
            { name: "Customers", value: stats.users.customers, color: "#dc2626" },
            { name: "Admins", value: stats.users.admins, color: "#64748b" },
        ].filter((d) => d.value > 0)
        : [];

    const menuData = stats
        ? [
            { name: "Pending", value: stats.menuItems.pending, color: "#f59e0b" },
            { name: "Approved", value: stats.menuItems.approved, color: "#10b981" },
            { name: "Rejected", value: stats.menuItems.rejected, color: "#ef4444" },
            { name: "Inactive", value: stats.menuItems.inactive, color: "#94a3b8" },
        ]
        : [];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Platform Overview
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    A quick look at users, menu items and payments across PizzaHub.
                </p>
            </div>

            {/* Stat cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard
                    loading={loading}
                    icon={<Users size={20} />}
                    label="Total Users"
                    value={stats?.users.total}
                />
                <StatCard
                    loading={loading}
                    icon={<Store size={20} />}
                    label="Total Vendors"
                    value={stats?.users.vendors}
                />
                <StatCard
                    loading={loading}
                    icon={<UserRound size={20} />}
                    label="Total Customers"
                    value={stats?.users.customers}
                />
                <StatCard
                    loading={loading}
                    icon={<Pizza size={20} />}
                    label="Total Menu Items"
                    value={stats?.menuItems.total}
                />
                <StatCard
                    loading={loading}
                    icon={<Clock size={20} />}
                    label="Pending Menu Items"
                    value={stats?.menuItems.pending}
                    href="/admin/menu-items"
                    highlight={(stats?.menuItems.pending ?? 0) > 0}
                />
                <StatCard
                    loading={loading}
                    icon={<CreditCard size={20} />}
                    label="Total Transactions"
                    value={stats?.transactions.total}
                    href="/admin/transactions"
                />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
                <ChartCard title="Users by Role" subtitle="Vendors vs customers">
                    {loading ? (
                        <ChartSkeleton />
                    ) : userData.length === 0 ? (
                        <EmptyChart />
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={userData}
                                    dataKey="value"
                                    nameKey="name"
                                    innerRadius={55}
                                    outerRadius={90}
                                    paddingAngle={3}
                                >
                                    {userData.map((d) => (
                                        <Cell key={d.name} fill={d.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend />
                            </PieChart>
                        </ResponsiveContainer>
                    )}
                </ChartCard>

                <ChartCard title="Menu Items by Status" subtitle="Moderation pipeline">
                    {loading ? (
                        <ChartSkeleton />
                    ) : (stats?.menuItems.total ?? 0) === 0 ? (
                        <EmptyChart />
                    ) : (
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={menuData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                                <XAxis dataKey="name" tickLine={false} axisLine={false} fontSize={12} />
                                <YAxis allowDecimals={false} tickLine={false} axisLine={false} fontSize={12} />
                                <Tooltip cursor={{ fill: "#fff7ed" }} />
                                <Bar dataKey="value" name="Items" radius={[8, 8, 0, 0]}>
                                    {menuData.map((d) => (
                                        <Cell key={d.name} fill={d.color} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </ChartCard>
            </div>
        </div>
    );
}

function StatCard({
    icon,
    label,
    value,
    loading,
    href,
    highlight,
}: {
    icon: ReactNode;
    label: string;
    value?: number;
    loading: boolean;
    href?: string;
    highlight?: boolean;
}) {
    const body = (
        <div
            className={`flex items-center gap-4 rounded-2xl border bg-white p-4 shadow-sm transition ${highlight ? "border-amber-300 ring-4 ring-amber-50" : "border-slate-200/80"
                } ${href ? "hover:-translate-y-0.5 hover:shadow-md" : ""}`}
        >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-lg shadow-orange-200">
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                    {label}
                </p>
                {loading ? (
                    <div className="mt-1.5 h-7 w-14 animate-pulse rounded bg-slate-200" />
                ) : (
                    <p className="text-2xl font-black text-slate-900">{value ?? 0}</p>
                )}
            </div>
        </div>
    );

    return href ? <Link href={href}>{body}</Link> : body;
}

function ChartCard({
    title,
    subtitle,
    children,
}: {
    title: string;
    subtitle: string;
    children: ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <h2 className="font-black text-slate-900">{title}</h2>
            <p className="text-xs text-slate-500">{subtitle}</p>
            <div className="mt-4 h-72 w-full">{children}</div>
        </div>
    );
}

function ChartSkeleton() {
    return <div className="h-full w-full animate-pulse rounded-xl bg-slate-100" />;
}

function EmptyChart() {
    return (
        <div className="flex h-full items-center justify-center rounded-xl bg-slate-50 text-sm font-semibold text-slate-400">
            No data to show yet
        </div>
    );
}