"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    Check,
    ChevronLeft,
    ChevronRight,
    Loader2,
    Pizza,
    Power,
    Search,
    Trash2,
    X,
} from "lucide-react";
import { toast } from "react-toastify";

import { adminApi } from "@/lib/adminApi";
import { getErrorMessage } from "@/lib/api";
import type { AdminMenuItem, MenuStatus } from "@/types/admin";

const FILTERS: { label: string; value: "" | MenuStatus }[] = [
    { label: "All", value: "" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Inactive", value: "inactive" },
];

const STATUS_STYLE: Record<MenuStatus, string> = {
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
    inactive: "bg-slate-100 text-slate-600 ring-slate-200",
};

export default function AdminMenuItemsPage() {
    const [items, setItems] = useState<AdminMenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<"" | MenuStatus>("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [busyId, setBusyId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<AdminMenuItem | null>(null);

    const requestId = useRef(0);

    // Search debounce (300ms)
    useEffect(() => {
        const t = setTimeout(() => {
            setSearch(searchInput.trim());
            setPage(1);
        }, 300);
        return () => clearTimeout(t);
    }, [searchInput]);

    const load = useCallback(async () => {
        const current = ++requestId.current;
        setLoading(true);
        setError("");

        try {
            const res = await adminApi.menuItems({
                page,
                search,
                status: status || undefined,
            });

            if (current !== requestId.current) return;

            setItems(res.data);
            setTotalPages(Math.max(res.pagination.totalPages, 1));
            setTotal(res.pagination.totalMenuItems);
        } catch (err) {
            if (current !== requestId.current) return;
            setError(getErrorMessage(err, "Failed to load menu items."));
        } finally {
            if (current === requestId.current) setLoading(false);
        }
    }, [page, search, status]);

    useEffect(() => {
        load();
    }, [load]);

    const runAction = async (
        id: string,
        action: () => Promise<unknown>,
        successMsg: string
    ) => {
        setBusyId(id);
        try {
            await action();
            toast.success(successMsg);
            await load();
        } catch (err) {
            toast.error(getErrorMessage(err, "Action failed."));
        } finally {
            setBusyId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;
        const target = deleteTarget;
        setDeleteTarget(null);

        if (items.length === 1 && page > 1) setPage((p) => p - 1);

        await runAction(
            target._id,
            () => adminApi.deleteItem(target._id),
            "Menu item deleted."
        );
    };

    return (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Manage Menu Items
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Review vendor submissions and control what customers can see.
                </p>
            </div>

            {/* Filters */}
            <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm sm:p-4">
                <div className="relative">
                    <Search
                        size={18}
                        className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="Search by item name..."
                        maxLength={100}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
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
                                <div className="h-14 w-14 rounded-xl bg-slate-200" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-1/3 rounded bg-slate-200" />
                                    <div className="h-3 w-1/4 rounded bg-slate-100" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                            <Pizza size={26} />
                        </div>
                        <p className="font-bold text-slate-800">No menu items found</p>
                        <p className="text-sm text-slate-500">
                            Try changing the search or filter.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                <tr>
                                    <th className="px-4 py-3">Item</th>
                                    <th className="px-4 py-3">Vendor</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {items.map((item) => {
                                    const busy = busyId === item._id;

                                    return (
                                        <tr key={item._id} className="transition hover:bg-orange-50/30">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    {item.images?.[0] ? (
                                                        <img
                                                            src={item.images[0]}
                                                            alt={item.itemName}
                                                            className="h-14 w-14 shrink-0 rounded-xl object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-400">
                                                            <Pizza size={22} />
                                                        </div>
                                                    )}
                                                    <div className="min-w-0">
                                                        <p className="max-w-52 truncate font-bold text-slate-800">
                                                            {item.itemName}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {item.category} · {item.location}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <p className="max-w-40 truncate font-semibold text-slate-700">
                                                    {item.vendor?.businessName || item.vendor?.name || "Unknown vendor"}
                                                </p>
                                                {item.vendor?.email && (
                                                    <p className="max-w-40 truncate text-xs text-slate-400">
                                                        {item.vendor.email}
                                                    </p>
                                                )}
                                            </td>

                                            <td className="px-4 py-3 font-bold text-slate-800">
                                                ${item.price}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-[11px] font-bold capitalize ring-1 ${STATUS_STYLE[item.status]}`}
                                                >
                                                    {item.status}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    {busy ? (
                                                        <Loader2 size={18} className="animate-spin text-orange-500" />
                                                    ) : (
                                                        <>
                                                            {item.status === "pending" && (
                                                                <>
                                                                    <ActionBtn
                                                                        tone="green"
                                                                        icon={<Check size={14} />}
                                                                        label="Approve"
                                                                        onClick={() =>
                                                                            runAction(item._id, () => adminApi.approveItem(item._id), "Item approved.")
                                                                        }
                                                                    />
                                                                    <ActionBtn
                                                                        tone="red"
                                                                        icon={<X size={14} />}
                                                                        label="Reject"
                                                                        onClick={() =>
                                                                            runAction(item._id, () => adminApi.rejectItem(item._id), "Item rejected.")
                                                                        }
                                                                    />
                                                                </>
                                                            )}

                                                            {item.status === "approved" && (
                                                                <ActionBtn
                                                                    tone="slate"
                                                                    icon={<Power size={14} />}
                                                                    label="Deactivate"
                                                                    onClick={() =>
                                                                        runAction(item._id, () => adminApi.setItemStatus(item._id, "inactive"), "Item deactivated.")
                                                                    }
                                                                />
                                                            )}

                                                            {item.status === "inactive" && (
                                                                <ActionBtn
                                                                    tone="green"
                                                                    icon={<Power size={14} />}
                                                                    label="Activate"
                                                                    onClick={() =>
                                                                        runAction(item._id, () => adminApi.setItemStatus(item._id, "approved"), "Item activated.")
                                                                    }
                                                                />
                                                            )}

                                                            <button
                                                                onClick={() => setDeleteTarget(item)}
                                                                aria-label={`Delete ${item.itemName}`}
                                                                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {!loading && !error && items.length > 0 && (
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
                        <p className="text-xs font-semibold text-slate-500">
                            Page {page} of {totalPages} · {total} items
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

            {/* Delete confirm modal */}
            {deleteTarget && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
                    onClick={() => setDeleteTarget(null)}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                            <Trash2 size={22} />
                        </div>
                        <h3 className="text-lg font-black text-slate-900">Delete this item?</h3>
                        <p className="mt-2 text-sm text-slate-500">
                            <span className="font-bold text-slate-700">{deleteTarget.itemName}</span>{" "}
                            will be permanently removed. This cannot be undone.
                        </p>
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setDeleteTarget(null)}
                                className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

function ActionBtn({
    tone,
    icon,
    label,
    onClick,
}: {
    tone: "green" | "red" | "slate";
    icon: React.ReactNode;
    label: string;
    onClick: () => void;
}) {
    const tones = {
        green: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100",
        red: "bg-red-50 text-red-700 hover:bg-red-100",
        slate: "bg-slate-100 text-slate-700 hover:bg-slate-200",
    };

    return (
        <button
            onClick={onClick}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${tones[tone]}`}
        >
            {icon}
            {label}
        </button>
    );
}