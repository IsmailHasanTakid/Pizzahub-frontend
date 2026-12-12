
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    CheckCircle2,
    Clock,
    Eye,
    Loader2,
    MapPin,
    Package,
    Pencil,
    Pizza,
    Plus,
    Power,
    RefreshCw,
    Search,
    Trash2,
    XCircle,
    SlidersHorizontal,
    ArrowUpRight,
    Sparkles,
    Utensils,
    Image as ImageIcon,
    Filter,
    RotateCcw,
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { inputClass } from "@/lib/ui";
import type { MenuItem, MenuStatus, Pagination as PaginationType } from "@/lib/types";
import MenuItemForm from "@/components/vendor/MenuItemForm";
import StatCard from "@/components/vendor/StatCard";
import StatusBadge from "@/components/shared/StatusBadge";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import Pagination from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const PAGE_SIZE = 9;

interface MenuResponse {
    data: MenuItem[];
    pagination: PaginationType;
    statusCounts?: Partial<Record<MenuStatus, number>>;
}

export default function VendorMenuPage() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [pagination, setPagination] = useState<PaginationType | null>(null);
    const [statusCounts, setStatusCounts] = useState<MenuResponse["statusCounts"]>({});
    const [loading, setLoading] = useState(true);
    const [reloadKey, setReloadKey] = useState(0);

    const [search, setSearch] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [status, setStatus] = useState("All");
    const [sort, setSort] = useState("newest");
    const [page, setPage] = useState(1);

    const [viewItem, setViewItem] = useState<MenuItem | null>(null);
    const [editItem, setEditItem] = useState<MenuItem | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<MenuItem | null>(null);
    const [deleting, setDeleting] = useState(false);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    const refresh = () => setReloadKey((key) => key + 1);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search.trim());
            setPage(1);
        }, 400);

        return () => clearTimeout(timer);
    }, [search]);

    // Load items from the server with filters
    useEffect(() => {
        let active = true;
        setLoading(true);

        (async () => {
            try {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(PAGE_SIZE),
                    sort,
                });

                if (debouncedSearch) params.set("search", debouncedSearch);
                if (category !== "All") params.set("category", category);
                if (status !== "All") params.set("status", status);

                const result = await apiFetch<MenuResponse>(
                    `/api/menu?${params.toString()}`
                );

                if (!active) return;

                setItems(result.data);
                setPagination(result.pagination);
                setStatusCounts(result.statusCounts ?? {});
            } catch (error) {
                if (active) {
                    toast.error(
                        getErrorMessage(error, "Failed to load menu items.")
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        })();

        return () => {
            active = false;
        };
    }, [page, debouncedSearch, category, status, sort, reloadKey]);

    const totalAll = Object.values(statusCounts ?? {}).reduce(
        (sum, n) => sum + (n ?? 0),
        0
    );

    const hasFilters =
        Boolean(search) || category !== "All" || status !== "All";

    const clearFilters = () => {
        setSearch("");
        setCategory("All");
        setStatus("All");
        setPage(1);
    };

    const toggleAvailability = async (item: MenuItem) => {
        if (item.status !== "approved" && item.status !== "inactive") return;

        const nextStatus: MenuStatus =
            item.status === "approved" ? "inactive" : "approved";

        try {
            setTogglingId(item._id);

            await apiFetch(`/api/menu/${item._id}`, {
                method: "PATCH",
                body: { status: nextStatus },
            });

            setItems((previous) =>
                previous.map((entry) =>
                    entry._id === item._id
                        ? { ...entry, status: nextStatus }
                        : entry
                )
            );

            toast.success(
                nextStatus === "approved"
                    ? "Item is now available."
                    : "Item is now unavailable."
            );
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Availability update failed.")
            );
        } finally {
            setTogglingId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setDeleting(true);

            await apiFetch(`/api/menu/${deleteTarget._id}`, {
                method: "DELETE",
            });

            toast.success("Menu item deleted successfully!");
            setDeleteTarget(null);

            if (items.length === 1 && page > 1) {
                setPage((current) => current - 1);
            } else {
                refresh();
            }
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to delete menu item.")
            );
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="w-full min-w-0 space-y-7 pb-8 sm:space-y-9 sm:pb-10">

            {/* ================= HERO HEADER ================= */}
            <section className="relative isolate overflow-hidden rounded-2xl bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 shadow-xl shadow-indigo-950/10 sm:rounded-3xl lg:rounded-[2rem]">

                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_rgba(99,102,241,0.30),_transparent_55%)]" />
                <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(6,182,212,0.16),_transparent_50%)]" />

                <div className="absolute -right-24 -top-36 -z-10 h-72 w-72 rounded-full border-[35px] border-indigo-400/10 sm:h-96 sm:w-96 sm:border-[45px]" />
                <div className="absolute -bottom-32 left-1/3 -z-10 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-6 p-5 sm:gap-7 sm:p-8 md:p-9 lg:flex-row lg:items-center lg:p-11">

                    <div className="min-w-0 max-w-xl">

                        <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-2 text-[9px] font-black uppercase tracking-[0.14em] text-indigo-200 sm:mb-5 sm:px-4 sm:text-[10px] sm:tracking-[0.18em]">
                            <Utensils size={13} className="shrink-0" />
                            <span>Vendor Workspace</span>
                            <span className="h-1 w-1 shrink-0 rounded-full bg-cyan-400" />
                            <span>Menu Management</span>
                        </div>

                        <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                            Your Menu,
                            <span className="mt-1 block bg-gradient-to-r from-indigo-300 via-blue-300 to-cyan-300 bg-clip-text text-transparent">
                                Your Signature.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-lg text-xs leading-6 text-slate-300/75 sm:text-sm sm:leading-7 md:text-base">
                            Manage your delicious creations, control availability,
                            update prices and keep your menu looking its best.
                        </p>

                        <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row sm:mt-7">

                            <Link
                                href="/vendor/menu/add"
                                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-950/30 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-900/40 sm:px-6"
                            >
                                <Plus size={18} />
                                Add Menu Item
                                <ArrowUpRight
                                    size={16}
                                    className="transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                                />
                            </Link>

                            <button
                                onClick={refresh}
                                disabled={loading}
                                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-5 py-3 text-sm font-semibold text-slate-200 backdrop-blur transition hover:bg-white/10 disabled:opacity-50"
                            >
                                <RefreshCw
                                    size={16}
                                    className={loading ? "animate-spin" : ""}
                                />
                                Refresh
                            </button>
                        </div>
                    </div>

                    {/* Hero Illustration */}
                    <div className="relative mx-auto flex shrink-0 items-center justify-center py-3 sm:py-5 lg:mx-0 lg:py-0">

                        <div className="absolute h-40 w-40 rounded-full bg-indigo-500/15 blur-3xl sm:h-64 sm:w-64" />

                        <div className="relative flex h-36 w-36 items-center justify-center rounded-full border border-indigo-300/20 bg-gradient-to-br from-indigo-400/15 to-cyan-400/5 shadow-2xl shadow-indigo-950/20 sm:h-52 sm:w-52">

                            <div className="flex h-24 w-24 items-center justify-center rounded-full border border-cyan-300/20 bg-gradient-to-br from-indigo-400/20 to-cyan-400/10 sm:h-36 sm:w-36">
                                <Pizza
                                    size={65}
                                    strokeWidth={1.1}
                                    className="text-cyan-200 drop-shadow-[0_10px_25px_rgba(34,211,238,0.25)] sm:h-[90px] sm:w-[90px]"
                                />
                            </div>

                            <div className="absolute -right-2 top-3 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-slate-800 text-cyan-300 shadow-xl sm:top-7 sm:h-12 sm:w-12 sm:rounded-2xl">
                                <Sparkles size={19} />
                            </div>

                            <div className="absolute -bottom-1 left-0 flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-slate-800 text-emerald-400 shadow-xl sm:-bottom-2 sm:h-12 sm:w-12 sm:rounded-2xl">
                                <CheckCircle2 size={19} />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="h-1 w-full bg-gradient-to-r from-indigo-500 via-blue-500 to-cyan-400" />
            </section>

            {/* ================= STATISTICS ================= */}
            <section>
                <div className="mb-5 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-end min-[480px]:justify-between">

                    <div>
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                            <Package size={15} />
                            Menu Insights
                        </div>

                        <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                            Menu Overview
                        </h2>

                        <p className="mt-1 text-xs leading-6 text-slate-500 sm:text-sm">
                            Monitor your menu inventory and item approval status.
                        </p>
                    </div>

                    <div className="w-fit rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-500 shadow-sm">
                        <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
                        Inventory Summary
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-4 sm:gap-5">

                    <div className="rounded-2xl border border-indigo-100 bg-gradient-to-br from-white to-indigo-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-indigo-900/5">
                        <StatCard
                            label="Total Items"
                            value={totalAll}
                            icon={Package}
                            loading={loading && !pagination}
                        />
                    </div>

                    <div className="rounded-2xl border border-emerald-100 bg-gradient-to-br from-white to-emerald-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-900/5">
                        <StatCard
                            label="Approved"
                            value={statusCounts?.approved ?? 0}
                            icon={CheckCircle2}
                            tone="bg-emerald-50 text-emerald-600"
                            loading={loading && !pagination}
                        />
                    </div>

                    <div className="rounded-2xl border border-amber-100 bg-gradient-to-br from-white to-amber-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-amber-900/5">
                        <StatCard
                            label="Pending Review"
                            value={statusCounts?.pending ?? 0}
                            icon={Clock}
                            tone="bg-amber-50 text-amber-600"
                            loading={loading && !pagination}
                        />
                    </div>

                    <div className="rounded-2xl border border-rose-100 bg-gradient-to-br from-white to-rose-50/70 p-1 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-rose-900/5">
                        <StatCard
                            label="Rejected"
                            value={statusCounts?.rejected ?? 0}
                            icon={XCircle}
                            tone="bg-rose-50 text-rose-600"
                            loading={loading && !pagination}
                        />
                    </div>
                </div>
            </section>

            {/* ================= SEARCH AND FILTERS ================= */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm shadow-slate-900/[0.02] sm:rounded-3xl">

                <div className="flex items-center gap-3 border-b border-slate-100 px-4 py-4 sm:px-6 sm:py-5">

                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                        <SlidersHorizontal size={19} />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-sm font-black text-slate-900 sm:text-base">
                            Find Your Menu Items
                        </h2>

                        <p className="mt-0.5 text-[11px] text-slate-400 sm:text-xs">
                            Search, filter and organize your menu.
                        </p>
                    </div>
                </div>

                <div className="p-4 sm:p-6">

                    <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 xl:grid-cols-[1.5fr_1fr_1fr_1fr]">

                        {/* Search */}
                        <div className="min-w-0">
                            <label className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                <Search size={13} />
                                Search Items
                            </label>

                            <div className="group relative">
                                <Search
                                    size={18}
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 transition group-focus-within:text-indigo-500"
                                />

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search by item name..."
                                    className={`${inputClass} h-12 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50/70 pl-11 transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10`}
                                />
                            </div>
                        </div>

                        {/* Category */}
                        <div className="min-w-0">
                            <label className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                <Pizza size={13} />
                                Category
                            </label>

                            <select
                                value={category}
                                onChange={(e) => {
                                    setCategory(e.target.value);
                                    setPage(1);
                                }}
                                className={`${inputClass} h-12 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50/70 transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10`}
                            >
                                <option value="All">All Categories</option>

                                {MENU_CATEGORIES.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Status */}
                        <div className="min-w-0">
                            <label className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                <Filter size={13} />
                                Item Status
                            </label>

                            <select
                                value={status}
                                onChange={(e) => {
                                    setStatus(e.target.value);
                                    setPage(1);
                                }}
                                className={`${inputClass} h-12 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50/70 transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10`}
                            >
                                <option value="All">All Status</option>
                                <option value="approved">Approved</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        {/* Sort */}
                        <div className="min-w-0">
                            <label className="mb-2 flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-500">
                                <SlidersHorizontal size={13} />
                                Sort By
                            </label>

                            <select
                                value={sort}
                                onChange={(e) => {
                                    setSort(e.target.value);
                                    setPage(1);
                                }}
                                className={`${inputClass} h-12 w-full min-w-0 rounded-xl border-slate-200 bg-slate-50/70 transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-500/10`}
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="price_asc">Price: Low to High</option>
                                <option value="price_desc">Price: High to Low</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">

                        <div className="flex min-w-0 flex-wrap items-center gap-2 text-xs">

                            <span className="rounded-lg bg-indigo-50 px-3 py-2 font-bold text-indigo-600">
                                {pagination
                                    ? `${pagination.totalItems ?? 0} item(s) found`
                                    : "Loading..."}
                            </span>

                            {category !== "All" && (
                                <span className="rounded-lg bg-slate-100 px-3 py-2 font-semibold text-slate-600">
                                    {category}
                                </span>
                            )}

                            {status !== "All" && (
                                <span className="rounded-lg bg-slate-100 px-3 py-2 font-semibold capitalize text-slate-600">
                                    {status}
                                </span>
                            )}
                        </div>

                        {hasFilters && (
                            <button
                                onClick={clearFilters}
                                className="inline-flex w-fit shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold text-rose-500 transition hover:bg-rose-50 hover:text-rose-600"
                            >
                                <RotateCcw size={14} />
                                Clear All Filters
                            </button>
                        )}
                    </div>
                </div>
            </section>

            {/* ================= MENU ITEMS ================= */}
            <section className="min-w-0">

                <div className="mb-5 flex flex-col gap-3 min-[480px]:flex-row min-[480px]:items-end min-[480px]:justify-between">

                    <div className="min-w-0">
                        <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-indigo-600">
                            <Utensils size={15} />
                            Your Collection
                        </div>

                        <h2 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                            My Menu Items
                        </h2>

                        <p className="mt-1 text-xs leading-6 text-slate-500 sm:text-sm">
                            Manage your food products and their availability.
                        </p>
                    </div>

                    <span className="w-fit rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-bold text-slate-500 shadow-sm">
                        {items.length} Items on this page
                    </span>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 sm:gap-6">
                        {Array.from({ length: 6 }).map((_, index) => (
                            <div
                                key={index}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm sm:rounded-3xl"
                            >
                                <Skeleton className="aspect-[4/3] w-full rounded-none" />

                                <div className="space-y-4 p-4 sm:p-5">
                                    <Skeleton className="h-5 w-2/3" />
                                    <Skeleton className="h-4 w-1/3" />
                                    <Skeleton className="h-10 w-full rounded-xl" />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : items.length === 0 ? (
                    <div className="relative overflow-hidden rounded-2xl border border-dashed border-indigo-200 bg-gradient-to-br from-white via-indigo-50/50 to-cyan-50/50 px-4 py-14 text-center sm:rounded-3xl sm:px-5 sm:py-20">

                        <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-indigo-200/20 blur-3xl" />
                        <div className="absolute -bottom-16 -left-16 h-48 w-48 rounded-full bg-cyan-200/20 blur-3xl" />

                        <div className="relative">

                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-100 to-cyan-100 text-indigo-600 shadow-lg shadow-indigo-900/5 sm:h-20 sm:w-20 sm:rounded-3xl">
                                <Pizza size={35} strokeWidth={1.5} />
                            </div>

                            <h3 className="mt-6 text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                                {hasFilters
                                    ? "No Matching Items"
                                    : "Your Menu Is Waiting!"}
                            </h3>

                            <p className="mx-auto mt-3 max-w-sm text-xs leading-7 text-slate-500 sm:text-sm">
                                {hasFilters
                                    ? "We couldn't find any items matching your current filters. Try adjusting your search or clearing the filters."
                                    : "Start building your food collection. Add your first delicious creation and make it available to customers."}
                            </p>

                            {!hasFilters && (
                                <Link
                                    href="/vendor/menu/add"
                                    className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <Plus size={18} />
                                    Add Your First Item
                                </Link>
                            )}

                            {hasFilters && (
                                <button
                                    onClick={clearFilters}
                                    className="mt-7 inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-indigo-600"
                                >
                                    <RotateCcw size={16} />
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 sm:gap-6">

                        {items.map((item) => (
                            <article
                                key={item._id}
                                className="group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/10 sm:rounded-3xl sm:hover:-translate-y-2 sm:hover:shadow-2xl"
                            >

                                {/* Image */}
                                <div className="relative aspect-[4/3] overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200">

                                    {item.images?.[0] ? (
                                        <img
                                            src={item.images[0]}
                                            alt={item.itemName}
                                            className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                        />
                                    ) : (
                                        <div className="flex h-full flex-col items-center justify-center text-slate-300">
                                            <ImageIcon size={45} strokeWidth={1.3} />
                                            <span className="mt-2 text-xs font-semibold">
                                                No Image Available
                                            </span>
                                        </div>
                                    )}

                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-slate-950/10 opacity-70 transition group-hover:opacity-90" />

                                    {/* Status */}
                                    <div className="absolute right-3 top-3 sm:right-4 sm:top-4">
                                        <div className="rounded-xl border border-white/20 bg-white/90 p-1 shadow-lg backdrop-blur-md">
                                            <StatusBadge status={item.status} />
                                        </div>
                                    </div>

                                    {/* Category */}
                                    <span className="absolute bottom-3 left-3 inline-flex max-w-[75%] items-center gap-2 truncate rounded-xl border border-white/20 bg-slate-950/45 px-3 py-2 text-[11px] font-bold text-white shadow-lg backdrop-blur-md sm:bottom-4 sm:left-4 sm:text-xs">
                                        <Pizza size={13} className="shrink-0 text-cyan-300" />
                                        <span className="truncate">{item.category}</span>
                                    </span>

                                    {/* Image action */}
                                    <button
                                        onClick={() => setViewItem(item)}
                                        title="View details"
                                        aria-label={`View ${item.itemName} details`}
                                        className="absolute bottom-3 right-3 flex h-10 w-10 translate-y-0 items-center justify-center rounded-xl border border-white/20 bg-white/20 text-white opacity-100 shadow-lg backdrop-blur-md transition duration-300 hover:bg-white hover:text-indigo-600 sm:bottom-4 sm:right-4 sm:translate-y-3 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100"
                                    >
                                        <Eye size={18} />
                                    </button>
                                </div>

                                {/* Card Content */}
                                <div className="flex flex-1 flex-col p-4 sm:p-5">

                                    <div className="flex flex-col gap-3 min-[420px]:flex-row min-[420px]:items-start min-[420px]:justify-between">

                                        <div className="min-w-0 flex-1">
                                            <h3 className="truncate text-base font-black tracking-tight text-slate-900 transition group-hover:text-indigo-600 sm:text-lg">
                                                {item.itemName}
                                            </h3>

                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-400">
                                                <MapPin
                                                    size={13}
                                                    className="shrink-0 text-indigo-500"
                                                />
                                                <span className="truncate">
                                                    {item.location}
                                                </span>
                                            </p>
                                        </div>

                                        <div className="w-fit shrink-0 rounded-xl border border-indigo-100 bg-indigo-50/80 px-3 py-2 min-[420px]:text-right">
                                            <span className="block text-[9px] font-bold uppercase tracking-wider text-indigo-400">
                                                Price
                                            </span>

                                            <p className="mt-0.5 text-lg font-black text-indigo-600">
                                                {formatPrice(item.price)}
                                            </p>
                                        </div>
                                    </div>

                                    <p className="mt-4 line-clamp-2 min-h-10 text-xs leading-6 text-slate-500">
                                        {item.description}
                                    </p>

                                    {/* Actions */}
                                    <div className="mt-auto border-t border-slate-100 pt-4">

                                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">

                                            <button
                                                onClick={() => toggleAvailability(item)}
                                                disabled={
                                                    togglingId === item._id ||
                                                    (item.status !== "approved" &&
                                                        item.status !== "inactive")
                                                }
                                                className={`inline-flex min-h-10 items-center gap-2 rounded-xl px-3 py-2.5 text-[11px] font-bold transition disabled:cursor-not-allowed disabled:opacity-40 sm:text-xs ${item.status === "approved"
                                                    ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                    : item.status === "inactive"
                                                        ? "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                                        : "bg-slate-50 text-slate-400"
                                                    }`}
                                            >
                                                {togglingId === item._id ? (
                                                    <Loader2
                                                        size={15}
                                                        className="animate-spin"
                                                    />
                                                ) : (
                                                    <Power size={15} />
                                                )}

                                                {item.status === "approved"
                                                    ? "Deactivate"
                                                    : item.status === "inactive"
                                                        ? "Activate"
                                                        : "Not available"}
                                            </button>

                                            <span className="text-[10px] font-medium text-slate-400">
                                                Menu Item
                                            </span>
                                        </div>

                                        <div className="grid grid-cols-3 gap-1.5 sm:gap-2">

                                            <button
                                                onClick={() => setViewItem(item)}
                                                title="View details"
                                                className="flex min-h-10 items-center justify-center gap-1 rounded-xl border border-slate-200 bg-slate-50 py-2.5 text-[11px] font-bold text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-600 sm:gap-1.5 sm:text-xs"
                                            >
                                                <Eye size={14} />
                                                View
                                            </button>

                                            <button
                                                onClick={() => setEditItem(item)}
                                                title="Edit"
                                                className="flex min-h-10 items-center justify-center gap-1 rounded-xl border border-blue-100 bg-blue-50 py-2.5 text-[11px] font-bold text-blue-600 transition hover:border-blue-200 hover:bg-blue-100 sm:gap-1.5 sm:text-xs"
                                            >
                                                <Pencil size={14} />
                                                Edit
                                            </button>

                                            <button
                                                onClick={() => setDeleteTarget(item)}
                                                title="Delete"
                                                className="flex min-h-10 items-center justify-center gap-1 rounded-xl border border-rose-100 bg-rose-50 py-2.5 text-[11px] font-bold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 sm:gap-1.5 sm:text-xs"
                                            >
                                                <Trash2 size={14} />
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>

            {/* ================= PAGINATION ================= */}
            <div className="min-w-0 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
                <div className="min-w-0">
                    <Pagination
                        page={page}
                        totalPages={pagination?.totalPages ?? 1}
                        disabled={loading}
                        onChange={setPage}
                    />
                </div>
            </div>

            {/* ================= DETAILS DIALOG ================= */}
            <Dialog
                open={Boolean(viewItem)}
                onOpenChange={(open) => !open && setViewItem(null)}
            >
                <DialogContent className="max-h-[90dvh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto overflow-x-hidden rounded-2xl border-slate-200 p-0 sm:w-full sm:rounded-3xl">

                    {viewItem && (
                        <>
                            <div className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-slate-900 px-4 py-6 text-white sm:px-6 sm:py-7">

                                <div className="absolute -right-10 -top-20 h-48 w-48 rounded-full bg-indigo-500/20 blur-3xl" />
                                <div className="absolute -bottom-20 left-1/3 h-40 w-40 rounded-full bg-cyan-500/10 blur-3xl" />

                                <DialogHeader className="relative">

                                    <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-indigo-300/20 bg-indigo-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-indigo-200">
                                        <Pizza size={13} />
                                        Menu Item Details
                                    </div>

                                    <DialogTitle className="break-words text-xl font-black text-white sm:text-2xl">
                                        {viewItem.itemName}
                                    </DialogTitle>

                                    <DialogDescription className="mt-2 break-words text-xs text-slate-300 sm:text-sm">
                                        {viewItem.category} · {viewItem.location}
                                    </DialogDescription>
                                </DialogHeader>
                            </div>

                            <div className="space-y-5 p-4 sm:space-y-6 sm:p-6">

                                {viewItem.images?.length > 0 && (
                                    <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2">
                                        {viewItem.images.map((url) => (
                                            <img
                                                key={url}
                                                src={url}
                                                alt={viewItem.itemName}
                                                className="aspect-[4/3] w-full rounded-xl border border-slate-100 object-cover shadow-sm transition hover:scale-[1.02] sm:rounded-2xl"
                                            />
                                        ))}
                                    </div>
                                )}

                                <div>
                                    <h4 className="mb-2 text-xs font-black uppercase tracking-wider text-slate-400">
                                        Description
                                    </h4>

                                    <p className="break-words text-xs leading-7 text-slate-600 sm:text-sm">
                                        {viewItem.description}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:grid-cols-3">

                                    <div className="rounded-2xl border border-indigo-100 bg-indigo-50/70 p-4">
                                        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600">
                                            <Package size={17} />
                                        </div>

                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Price
                                        </p>

                                        <p className="mt-1 text-lg font-black text-indigo-600">
                                            {formatPrice(viewItem.price)}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
                                        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
                                            <CheckCircle2 size={17} />
                                        </div>

                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Status
                                        </p>

                                        <div className="mt-2">
                                            <StatusBadge status={viewItem.status} />
                                        </div>
                                    </div>

                                    <div className="rounded-2xl border border-sky-100 bg-sky-50/70 p-4 min-[420px]:col-span-2 sm:col-span-1">
                                        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-sky-100 text-sky-600">
                                            <Clock size={17} />
                                        </div>

                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Added
                                        </p>

                                        <p className="mt-1 text-sm font-bold text-slate-700">
                                            {formatDate(viewItem.createdAt)}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* ================= EDIT DIALOG ================= */}
            <Dialog
                open={Boolean(editItem)}
                onOpenChange={(open) => !open && setEditItem(null)}
            >
                <DialogContent className="max-h-[92dvh] w-[calc(100%-1rem)] max-w-2xl overflow-y-auto overflow-x-hidden rounded-2xl border-slate-200 p-4 sm:w-full sm:rounded-3xl sm:p-6">

                    <div className="mb-2">

                        <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:h-12 sm:w-12 sm:rounded-2xl">
                            <Pencil size={22} />
                        </div>

                        <DialogHeader>
                            <DialogTitle className="text-lg font-black text-slate-900 sm:text-xl">
                                Edit Menu Item
                            </DialogTitle>

                            <DialogDescription className="mt-1 text-xs leading-6 text-slate-500 sm:text-sm">
                                Update your product information, images and pricing.
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    {editItem && (
                        <MenuItemForm
                            key={editItem._id}
                            initial={editItem}
                            onCancel={() => setEditItem(null)}
                            onSuccess={() => {
                                setEditItem(null);
                                refresh();
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            {/* ================= DELETE CONFIRMATION ================= */}
            <ConfirmDialog
                open={Boolean(deleteTarget)}
                title="Delete this menu item?"
                description={`"${deleteTarget?.itemName ?? ""}" will be permanently removed. This cannot be undone.`}
                confirmLabel="Delete"
                destructive
                loading={deleting}
                onConfirm={confirmDelete}
                onCancel={() => setDeleteTarget(null)}
            />
        </div>
    );
}
