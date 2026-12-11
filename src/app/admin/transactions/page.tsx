"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    CreditCard,
    DollarSign,
    Receipt,
} from "lucide-react";

import { adminApi } from "@/lib/adminApi";
import { getErrorMessage } from "@/lib/api";
import type { AdminTransaction } from "@/types/admin";

const FILTERS = [
    { label: "All", value: "" },
    { label: "Paid", value: "paid" },
    { label: "Failed", value: "failed" },
];

const STATUS_STYLE: Record<string, string> = {
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    failed: "bg-red-50 text-red-700 ring-red-200",
};

const formatMoney = (amount: number, currency: string) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: (currency || "usd").toUpperCase(),
    }).format(amount);

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

export default function AdminTransactionsPage() {
    const [rows, setRows] = useState<AdminTransaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [status, setStatus] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);
    const [revenue, setRevenue] = useState(0);

    const requestId = useRef(0);

    const load = useCallback(async () => {
        const current = ++requestId.current;
        setLoading(true);
        setError("");

        try {
            const res = await adminApi.transactions({
                page,
                status: status || undefined,
            });

            if (current !== requestId.current) return;

            setRows(res.data);
            setTotalPages(Math.max(res.pagination.totalPages, 1));
            setTotal(res.pagination.totalTransactions);
            setRevenue(res.totalRevenue);
        } catch (err) {
            if (current !== requestId.current) return;
            setError(getErrorMessage(err, "Failed to load transactions."));
        } finally {
            if (current === requestId.current) setLoading(false);
        }
    }, [page, status]);

    useEffect(() => {
        load();
    }, [load]);

    return (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Transactions
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Vendor subscription payments. This page is read-only.
                </p>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <SummaryCard
                    icon={<DollarSign size={20} />}
                    label="Total Revenue (paid)"
                    value={loading && !revenue ? "—" : String(revenue)}
                    money
                />
                <SummaryCard
                    icon={<Receipt size={20} />}
                    label={status ? `${status} transactions` : "All transactions"}
                    value={loading && !total ? "—" : String(total)}
                />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
                {FILTERS.map((f) => (
                    <button
                        key={f.label}
                        onClick={() => {
                            setStatus(f.value);
                            setPage(1);
                        }}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${status === f.value
                            ? "bg-gradient-to-r from-red-600 to-orange-500 text-white shadow-md shadow-orange-200"
                            : "bg-slate-100 text-slate-600 hover:bg-orange-50 hover:text-orange-600"
                            }`}
                    >
                        {f.label}
                    </button>
                ))}
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm">
                {error ? (
                    <div className="flex flex-col items-center gap-3 px-4 py-16 text-center">
                        <p className="text-sm font-semibold text-red-600">{error}</p>
                        <button
                            onClick={load}
                            className="rounded-xl bg-orange-500 px-5 py-2 text-sm font-bold text-white transition hover:bg-orange-600"
                        >
                            Try again
                        </button>
                    </div>
                ) : loading ? (
                    <div className="divide-y divide-slate-100">
                        {Array.from({ length: 6 }).map((_, i) => (
                            <div key={i} className="flex animate-pulse items-center gap-4 p-4">
                                <div className="h-10 w-10 rounded-full bg-slate-200" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-1/3 rounded bg-slate-200" />
                                    <div className="h-3 w-1/4 rounded bg-slate-100" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : rows.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                            <CreditCard size={26} />
                        </div>
                        <p className="font-bold text-slate-800">No transactions found</p>
                        <p className="text-sm text-slate-500">
                            Payments will appear here once vendors upgrade to Premium.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[760px] text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                <tr>
                                    <th className="px-4 py-3">Vendor</th>
                                    <th className="px-4 py-3">Plan</th>
                                    <th className="px-4 py-3">Amount</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Date</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {rows.map((t) => {
                                    const vendorName =
                                        t.vendor?.businessName || t.vendor?.name || "Unknown vendor";

                                    return (
                                        <tr key={t._id} className="transition hover:bg-orange-50/30">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    {t.vendor?.image ? (
                                                        <img
                                                            src={t.vendor.image}
                                                            alt={vendorName}
                                                            className="h-10 w-10 shrink-0 rounded-full object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-400 text-sm font-black text-white">
                                                            {vendorName.charAt(0).toUpperCase()}
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="max-w-44 truncate font-bold text-slate-800">
                                                            {vendorName}
                                                        </p>
                                                        {t.vendor?.email && (
                                                            <p className="max-w-44 truncate text-xs text-slate-400">
                                                                {t.vendor.email}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <span className="rounded-md bg-orange-50 px-2.5 py-1 text-xs font-bold capitalize text-orange-600">
                                                    {t.plan}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 font-bold text-slate-800">
                                                {formatMoney(t.amount, t.currency)}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ring-1 ${STATUS_STYLE[t.status] ??
                                                        "bg-slate-100 text-slate-600 ring-slate-200"
                                                        }`}
                                                >
                                                    {t.status}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 text-slate-600">
                                                {formatDate(t.createdAt)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && !error && rows.length > 0 && (
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
                        <p className="text-xs font-semibold text-slate-500">
                            Page {page} of {totalPages} · {total} transactions
                        </p>
                        <div className="flex gap-2">
                            <button
                                disabled={page <= 1}
                                onClick={() => setPage((p) => p - 1)}
                                aria-label="Previous page"
                                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronLeft size={16} />
                            </button>
                            <button
                                disabled={page >= totalPages}
                                onClick={() => setPage((p) => p + 1)}
                                aria-label="Next page"
                                className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-orange-50 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                                <ChevronRight size={16} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

function SummaryCard({
    icon,
    label,
    value,
    money,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    money?: boolean;
}) {
    const display =
        money && value !== "—" ? formatMoney(Number(value), "usd") : value;

    return (
        <div className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 text-white shadow-lg shadow-orange-200">
                {icon}
            </div>
            <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider capitalize text-slate-400">
                    {label}
                </p>
                <p className="truncate text-2xl font-black text-slate-900">{display}</p>
            </div>
        </div>
    );
}