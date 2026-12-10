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
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import { MENU_CATEGORIES } from "@/lib/constants";
import { formatDate, formatPrice } from "@/lib/format";
import { btnOutline, btnPrimary, inputClass } from "@/lib/ui";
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

                const result = await apiFetch<MenuResponse>(`/api/menu?${params.toString()}`);

                if (!active) return;

                setItems(result.data);
                setPagination(result.pagination);
                setStatusCounts(result.statusCounts ?? {});
            } catch (error) {
                if (active) toast.error(getErrorMessage(error, "Failed to load menu items."));
            } finally {
                if (active) setLoading(false);
            }
        })();

        return () => {
            active = false;
        };
    }, [page, debouncedSearch, category, status, sort, reloadKey]);

    const totalAll = Object.values(statusCounts ?? {}).reduce((sum, n) => sum + (n ?? 0), 0);
    const hasFilters = Boolean(search) || category !== "All" || status !== "All";

    const clearFilters = () => {
        setSearch("");
        setCategory("All");
        setStatus("All");
        setPage(1);
    };

    const toggleAvailability = async (item: MenuItem) => {
        if (item.status !== "approved" && item.status !== "inactive") return;

        const nextStatus: MenuStatus = item.status === "approved" ? "inactive" : "approved";

        try {
            setTogglingId(item._id);

            await apiFetch(`/api/menu/${item._id}`, {
                method: "PATCH",
                body: { status: nextStatus },
            });

            setItems((previous) =>
                previous.map((entry) =>
                    entry._id === item._id ? { ...entry, status: nextStatus } : entry
                )
            );

            toast.success(nextStatus === "approved" ? "Item is now available." : "Item is now unavailable.");
        } catch (error) {
            toast.error(getErrorMessage(error, "Availability update failed."));
        } finally {
            setTogglingId(null);
        }
    };

    const confirmDelete = async () => {
        if (!deleteTarget) return;

        try {
            setDeleting(true);

            await apiFetch(`/api/menu/${deleteTarget._id}`, { method: "DELETE" });

            toast.success("Menu item deleted successfully!");
            setDeleteTarget(null);

            if (items.length === 1 && page > 1) setPage((current) => current - 1);
            else refresh();
        } catch (error) {
            toast.error(getErrorMessage(error, "Failed to delete menu item."));
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div>
            {/* Heading */}
            <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                        Menu Management
                    </span>
                    <h1 className="mt-3 text-3xl font-black tracking-tight">My Menu Items</h1>
                    <p className="mt-2 text-sm text-stone-500">
                        Manage your items, prices and availability.
                    </p>
                </div>

                <div className="flex gap-3">
                    <button onClick={refresh} disabled={loading} className={btnOutline} title="Refresh">
                        <RefreshCw size={17} className={loading ? "animate-spin" : ""} />
                    </button>
                    <Link href="/vendor/menu/add" className={btnPrimary}>
                        <Plus size={18} /> Add Menu Item
                    </Link>
                </div>
            </div>

            {/* Stats */}
            <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard label="Total Items" value={totalAll} icon={Package} loading={loading && !pagination} />
                <StatCard
                    label="Approved"
                    value={statusCounts?.approved ?? 0}
                    icon={CheckCircle2}
                    tone="bg-emerald-50 text-emerald-600"
                    loading={loading && !pagination}
                />
                <StatCard
                    label="Pending Review"
                    value={statusCounts?.pending ?? 0}
                    icon={Clock}
                    tone="bg-amber-50 text-amber-600"
                    loading={loading && !pagination}
                />
                <StatCard
                    label="Rejected"
                    value={statusCounts?.rejected ?? 0}
                    icon={XCircle}
                    tone="bg-red-50 text-red-600"
                    loading={loading && !pagination}
                />
            </div>

            {/* Filters */}
            <div className="mb-7 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-[1fr_200px_160px_190px]">
                    <div className="relative">
                        <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by item name..."
                            className={`${inputClass} pl-11`}
                        />
                    </div>

                    <select
                        value={category}
                        onChange={(e) => {
                            setCategory(e.target.value);
                            setPage(1);
                        }}
                        className={inputClass}
                    >
                        <option value="All">All Categories</option>
                        {MENU_CATEGORIES.map((item) => (
                            <option key={item} value={item}>
                                {item}
                            </option>
                        ))}
                    </select>

                    <select
                        value={status}
                        onChange={(e) => {
                            setStatus(e.target.value);
                            setPage(1);
                        }}
                        className={inputClass}
                    >
                        <option value="All">All Status</option>
                        <option value="approved">Approved</option>
                        <option value="pending">Pending</option>
                        <option value="rejected">Rejected</option>
                        <option value="inactive">Inactive</option>
                    </select>

                    <select
                        value={sort}
                        onChange={(e) => {
                            setSort(e.target.value);
                            setPage(1);
                        }}
                        className={inputClass}
                    >
                        <option value="newest">Newest first</option>
                        <option value="oldest">Oldest first</option>
                        <option value="price_asc">Price: Low to High</option>
                        <option value="price_desc">Price: High to Low</option>
                    </select>
                </div>

                <div className="mt-3 flex items-center justify-between text-xs text-stone-400">
                    <span>
                        {pagination ? `${pagination.totalItems ?? 0} item(s) found` : "Loading..."}
                    </span>

                    {hasFilters && (
                        <button onClick={clearFilters} className="font-semibold text-orange-600 hover:text-orange-700">
                            Clear filters
                        </button>
                    )}
                </div>
            </div>

            {/* List */}
            {loading ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div key={index} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
                            <Skeleton className="aspect-[4/3] w-full rounded-none" />
                            <div className="space-y-3 p-5">
                                <Skeleton className="h-5 w-2/3" />
                                <Skeleton className="h-4 w-1/3" />
                                <Skeleton className="h-10 w-full" />
                            </div>
                        </div>
                    ))}
                </div>
            ) : items.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-20 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                        <Pizza size={32} />
                    </div>
                    <h3 className="mt-5 text-xl font-black">
                        {hasFilters ? "No items match your filters" : "Your menu is empty"}
                    </h3>
                    <p className="mx-auto mt-2 max-w-sm text-sm text-stone-400">
                        {hasFilters
                            ? "Try a different search or clear the filters."
                            : "Start building your menu by adding your first item."}
                    </p>
                    {!hasFilters && (
                        <Link href="/vendor/menu/add" className={`${btnPrimary} mt-6`}>
                            <Plus size={18} /> Add Your First Item
                        </Link>
                    )}
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    {items.map((item) => (
                        <article
                            key={item._id}
                            className="group flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                        >
                            <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
                                {item.images?.[0] ? (
                                    <img
                                        src={item.images[0]}
                                        alt={item.itemName}
                                        className="h-full w-full object-cover transition duration-700 group-hover:scale-105"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center text-stone-300">
                                        <Pizza size={45} />
                                    </div>
                                )}

                                <div className="absolute right-3 top-3">
                                    <StatusBadge status={item.status} />
                                </div>

                                <span className="absolute bottom-3 left-3 max-w-[80%] truncate rounded-lg bg-black/60 px-2.5 py-1 text-xs font-bold text-white backdrop-blur">
                                    {item.category}
                                </span>
                            </div>

                            <div className="flex flex-1 flex-col p-5">
                                <div className="flex items-start justify-between gap-3">
                                    <div className="min-w-0">
                                        <h3 className="truncate text-lg font-black">{item.itemName}</h3>
                                        <p className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-400">
                                            <MapPin size={13} />
                                            <span className="truncate">{item.location}</span>
                                        </p>
                                    </div>
                                    <p className="shrink-0 text-lg font-black text-red-600">
                                        {formatPrice(item.price)}
                                    </p>
                                </div>

                                <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-stone-500">
                                    {item.description}
                                </p>

                                <div className="mt-auto flex items-center justify-between border-t border-stone-100 pt-4">
                                    <button
                                        onClick={() => toggleAvailability(item)}
                                        disabled={
                                            togglingId === item._id ||
                                            (item.status !== "approved" && item.status !== "inactive")
                                        }
                                        className="flex items-center gap-1.5 text-xs font-bold text-stone-500 transition hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                                    >
                                        {togglingId === item._id ? (
                                            <Loader2 size={15} className="animate-spin" />
                                        ) : (
                                            <Power size={15} />
                                        )}
                                        {item.status === "approved"
                                            ? "Deactivate"
                                            : item.status === "inactive"
                                                ? "Activate"
                                                : "Not available"}
                                    </button>

                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => setViewItem(item)}
                                            title="View details"
                                            className="rounded-xl bg-stone-100 p-2.5 text-stone-600 transition hover:bg-stone-200"
                                        >
                                            <Eye size={16} />
                                        </button>
                                        <button
                                            onClick={() => setEditItem(item)}
                                            title="Edit"
                                            className="rounded-xl bg-blue-50 p-2.5 text-blue-600 transition hover:bg-blue-100"
                                        >
                                            <Pencil size={16} />
                                        </button>
                                        <button
                                            onClick={() => setDeleteTarget(item)}
                                            title="Delete"
                                            className="rounded-xl bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}

            <Pagination
                page={page}
                totalPages={pagination?.totalPages ?? 1}
                disabled={loading}
                onChange={setPage}
            />

            {/* Details dialog */}
            <Dialog open={Boolean(viewItem)} onOpenChange={(open) => !open && setViewItem(null)}>
                <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
                    {viewItem && (
                        <>
                            <DialogHeader>
                                <DialogTitle>{viewItem.itemName}</DialogTitle>
                                <DialogDescription>
                                    {viewItem.category} · {viewItem.location}
                                </DialogDescription>
                            </DialogHeader>

                            {viewItem.images?.length > 0 && (
                                <div className="grid grid-cols-2 gap-3">
                                    {viewItem.images.map((url) => (
                                        <img
                                            key={url}
                                            src={url}
                                            alt={viewItem.itemName}
                                            className="aspect-[4/3] w-full rounded-xl object-cover"
                                        />
                                    ))}
                                </div>
                            )}

                            <p className="text-sm leading-6 text-stone-600">{viewItem.description}</p>

                            <div className="grid grid-cols-3 gap-3 rounded-xl bg-stone-50 p-4 text-center">
                                <div>
                                    <p className="text-[11px] font-bold uppercase text-stone-400">Price</p>
                                    <p className="mt-1 font-black text-red-600">{formatPrice(viewItem.price)}</p>
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase text-stone-400">Status</p>
                                    <div className="mt-1">
                                        <StatusBadge status={viewItem.status} />
                                    </div>
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase text-stone-400">Added</p>
                                    <p className="mt-1 text-sm font-semibold">{formatDate(viewItem.createdAt)}</p>
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Edit dialog */}
            <Dialog open={Boolean(editItem)} onOpenChange={(open) => !open && setEditItem(null)}>
                <DialogContent className="max-h-[92vh] max-w-2xl overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Edit Menu Item</DialogTitle>
                        <DialogDescription>Update the details of your item.</DialogDescription>
                    </DialogHeader>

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

            {/* Delete confirmation */}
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