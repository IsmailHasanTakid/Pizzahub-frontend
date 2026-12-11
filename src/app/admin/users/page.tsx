"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
    ChevronLeft,
    ChevronRight,
    Eye,
    Loader2,
    Search,
    ShieldBan,
    ShieldCheck,
    Users,
    X,
} from "lucide-react";
import { toast } from "react-toastify";

import { adminApi } from "@/lib/adminApi";
import { getErrorMessage } from "@/lib/api";
import type { AdminUser, AdminUserDetail, Role } from "@/types/admin";

const FILTERS: { label: string; value: "" | Role }[] = [
    { label: "All", value: "" },
    { label: "Customers", value: "customer" },
    { label: "Vendors", value: "vendor" },
    { label: "Admins", value: "admin" },
];

const ROLE_STYLE: Record<Role, string> = {
    customer: "bg-sky-50 text-sky-700",
    vendor: "bg-orange-50 text-orange-600",
    admin: "bg-slate-100 text-slate-700",
};

const formatDate = (date?: string) =>
    date
        ? new Date(date).toLocaleDateString("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        })
        : "—";

export default function AdminUsersPage() {
    const [users, setUsers] = useState<AdminUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchInput, setSearchInput] = useState("");
    const [search, setSearch] = useState("");
    const [role, setRole] = useState<"" | Role>("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [total, setTotal] = useState(0);

    const [busyId, setBusyId] = useState<string | null>(null);
    const [blockTarget, setBlockTarget] = useState<AdminUser | null>(null);

    const [detail, setDetail] = useState<AdminUserDetail | null>(null);
    const [detailLoading, setDetailLoading] = useState(false);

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
            const res = await adminApi.users({
                page,
                search,
                role: role || undefined,
            });

            if (current !== requestId.current) return;

            setUsers(res.data);
            setTotalPages(Math.max(res.pagination.totalPages, 1));
            setTotal(res.pagination.totalUsers);
        } catch (err) {
            if (current !== requestId.current) return;
            setError(getErrorMessage(err, "Failed to load users."));
        } finally {
            if (current === requestId.current) setLoading(false);
        }
    }, [page, search, role]);

    useEffect(() => {
        load();
    }, [load]);

    const toggleBlock = async (user: AdminUser) => {
        setBusyId(user._id);
        try {
            if (user.isBlocked) {
                await adminApi.unblockUser(user._id);
                toast.success(`${user.name} has been unblocked.`);
            } else {
                await adminApi.blockUser(user._id);
                toast.success(`${user.name} has been blocked.`);
            }
            await load();
        } catch (err) {
            toast.error(getErrorMessage(err, "Action failed."));
        } finally {
            setBusyId(null);
        }
    };

    const confirmBlock = async () => {
        if (!blockTarget) return;
        const target = blockTarget;
        setBlockTarget(null);
        await toggleBlock(target);
    };

    const openDetail = async (id: string) => {
        setDetail(null);
        setDetailLoading(true);
        try {
            const res = await adminApi.user(id);
            setDetail(res.data);
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to load user details."));
        } finally {
            setDetailLoading(false);
        }
    };

    const detailOpen = detailLoading || detail !== null;

    return (
        <div className="space-y-5">
            {/* Header */}
            <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Manage Users
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Search, review and block or unblock platform users.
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
                        placeholder="Search by name, email or business..."
                        maxLength={100}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                    />
                </div>

                <div className="flex flex-wrap gap-2">
                    {FILTERS.map((f) => (
                        <button
                            key={f.label}
                            onClick={() => {
                                setRole(f.value);
                                setPage(1);
                            }}
                            className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${role === f.value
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
                                <div className="h-10 w-10 rounded-full bg-slate-200" />
                                <div className="flex-1 space-y-2">
                                    <div className="h-3 w-1/3 rounded bg-slate-200" />
                                    <div className="h-3 w-1/4 rounded bg-slate-100" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : users.length === 0 ? (
                    <div className="flex flex-col items-center gap-2 px-4 py-16 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-orange-50 text-orange-500">
                            <Users size={26} />
                        </div>
                        <p className="font-bold text-slate-800">No users found</p>
                        <p className="text-sm text-slate-500">Try changing the search or filter.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-left text-sm">
                            <thead className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-extrabold uppercase tracking-wider text-slate-400">
                                <tr>
                                    <th className="px-4 py-3">User</th>
                                    <th className="px-4 py-3">Role</th>
                                    <th className="px-4 py-3">Plan</th>
                                    <th className="px-4 py-3">Status</th>
                                    <th className="px-4 py-3">Joined</th>
                                    <th className="px-4 py-3 text-right">Actions</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {users.map((u) => {
                                    const busy = busyId === u._id;

                                    return (
                                        <tr key={u._id} className="transition hover:bg-orange-50/30">
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-3">
                                                    <Avatar name={u.name} image={u.image} />
                                                    <div className="min-w-0">
                                                        <p className="max-w-44 truncate font-bold text-slate-800">
                                                            {u.name}
                                                        </p>
                                                        <p className="max-w-44 truncate text-xs text-slate-400">
                                                            {u.email}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-md px-2.5 py-1 text-xs font-bold capitalize ${ROLE_STYLE[u.role]}`}
                                                >
                                                    {u.role}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 capitalize text-slate-600">
                                                {u.role === "vendor" ? u.subscriptionPlan ?? "free" : "—"}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-3 py-1 text-[11px] font-bold ring-1 ${u.isBlocked
                                                        ? "bg-red-50 text-red-700 ring-red-200"
                                                        : "bg-emerald-50 text-emerald-700 ring-emerald-200"
                                                        }`}
                                                >
                                                    {u.isBlocked ? "Blocked" : "Active"}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3 text-slate-600">
                                                {formatDate(u.createdAt)}
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex items-center justify-end gap-2">
                                                    {busy ? (
                                                        <Loader2 size={18} className="animate-spin text-orange-500" />
                                                    ) : (
                                                        <>
                                                            <button
                                                                onClick={() => openDetail(u._id)}
                                                                aria-label={`View ${u.name}`}
                                                                className="rounded-lg p-2 text-slate-400 transition hover:bg-orange-50 hover:text-orange-600"
                                                            >
                                                                <Eye size={16} />
                                                            </button>

                                                            {u.role !== "admin" &&
                                                                (u.isBlocked ? (
                                                                    <button
                                                                        onClick={() => toggleBlock(u)}
                                                                        className="flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700 transition hover:bg-emerald-100"
                                                                    >
                                                                        <ShieldCheck size={14} />
                                                                        Unblock
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        onClick={() => setBlockTarget(u)}
                                                                        className="flex items-center gap-1.5 rounded-lg bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
                                                                    >
                                                                        <ShieldBan size={14} />
                                                                        Block
                                                                    </button>
                                                                ))}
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
                {!loading && !error && users.length > 0 && (
                    <div className="flex items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
                        <p className="text-xs font-semibold text-slate-500">
                            Page {page} of {totalPages} · {total} users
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

            {/* Block confirm modal */}
            {blockTarget && (
                <Modal onClose={() => setBlockTarget(null)}>
                    <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                        <ShieldBan size={22} />
                    </div>
                    <h3 className="text-lg font-black text-slate-900">Block this user?</h3>
                    <p className="mt-2 text-sm text-slate-500">
                        <span className="font-bold text-slate-700">{blockTarget.name}</span> will no
                        longer be able to sign in or use protected features until you unblock them.
                    </p>
                    <div className="mt-6 flex gap-3">
                        <button
                            onClick={() => setBlockTarget(null)}
                            className="flex-1 rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={confirmBlock}
                            className="flex-1 rounded-xl bg-red-600 py-2.5 text-sm font-bold text-white transition hover:bg-red-700"
                        >
                            Block
                        </button>
                    </div>
                </Modal>
            )}

            {/* Details modal */}
            {detailOpen && (
                <Modal onClose={() => setDetail(null)} wide>
                    <button
                        onClick={() => setDetail(null)}
                        aria-label="Close"
                        className="absolute right-4 top-4 rounded-xl p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-800"
                    >
                        <X size={18} />
                    </button>

                    {detailLoading || !detail ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 size={30} className="animate-spin text-orange-500" />
                        </div>
                    ) : (
                        <>
                            <div className="flex items-center gap-4">
                                <Avatar name={detail.name} image={detail.image} large />
                                <div className="min-w-0">
                                    <h3 className="truncate text-lg font-black text-slate-900">
                                        {detail.name}
                                    </h3>
                                    <p className="truncate text-sm text-slate-500">{detail.email}</p>
                                </div>
                            </div>

                            <dl className="mt-6 grid grid-cols-2 gap-3 text-sm">
                                <Info label="Role" value={detail.role} capitalize />
                                <Info label="Status" value={detail.isBlocked ? "Blocked" : "Active"} />
                                {detail.role === "vendor" && (
                                    <>
                                        <Info label="Business" value={detail.businessName || "—"} />
                                        <Info label="Plan" value={detail.subscriptionPlan ?? "free"} capitalize />
                                        <Info label="Plan Expires" value={formatDate(detail.subscriptionExpiresAt)} />
                                        <Info label="Menu Items" value={String(detail.activity.totalMenuItems)} />
                                    </>
                                )}
                                {detail.role === "customer" && (
                                    <Info label="Total Orders" value={String(detail.activity.totalOrders)} />
                                )}
                                <Info label="Email Verified" value={detail.emailVerified ? "Yes" : "No"} />
                                <Info label="Joined" value={formatDate(detail.createdAt)} />
                            </dl>
                        </>
                    )}
                </Modal>
            )}
        </div>
    );
}

function Avatar({ name, image, large }: { name: string; image?: string; large?: boolean }) {
    const size = large ? "h-14 w-14 text-lg" : "h-10 w-10 text-sm";

    return image ? (
        <img src={image} alt={name} className={`${size} shrink-0 rounded-full object-cover`} />
    ) : (
        <div
            className={`${size} flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-red-500 to-orange-400 font-black text-white`}
        >
            {name.charAt(0).toUpperCase()}
        </div>
    );
}

function Modal({
    children,
    onClose,
    wide,
}: {
    children: React.ReactNode;
    onClose: () => void;
    wide?: boolean;
}) {
    return (
        <div
            className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
                className={`relative max-h-[90dvh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl ${wide ? "max-w-md" : "max-w-sm"
                    }`}
            >
                {children}
            </div>
        </div>
    );
}

function Info({
    label,
    value,
    capitalize,
}: {
    label: string;
    value: string;
    capitalize?: boolean;
}) {
    return (
        <div className="rounded-xl bg-slate-50 p-3">
            <dt className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                {label}
            </dt>
            <dd className={`mt-1 truncate font-bold text-slate-800 ${capitalize ? "capitalize" : ""}`}>
                {value}
            </dd>
        </div>
    );
}