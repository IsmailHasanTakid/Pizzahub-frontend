
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
    ArrowLeft,
    CalendarDays,
    CheckCircle2,
    Clock,
    MapPin,
    Package,
    RefreshCw,
    Search,
    ShoppingBag,
    Store,
    X,
    XCircle,
    Star,
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import {
    formatDate,
    formatDateOnly,
    formatPrice,
} from "@/lib/format";
import type {
    OrderStatus,
    OrderItem,
    Pagination as PaginationType,
} from "@/lib/types";

const PAGE_SIZE = 10;

interface CustomerOrder {
    _id: string;
    items: OrderItem[];
    vendor?: {
        name?: string;
        image?: string;
        businessName?: string;
        email?: string;
    } | null;
    totalAmount?: number;
    subtotal?: number;
    deliveryDate?: string;
    deliveryAddress?: string;
    message?: string;
    phone?: string;
    status: OrderStatus;
    createdAt?: string;
}
interface CustomerReview {
    _id: string;
    orderId: string;
    menuItemId: string;
    rating: number;
    comment: string;
    vendorReply?: string;
    vendorRepliedAt?: string;
    createdAt?: string;
}

interface ReviewResponse {
    data: CustomerReview[];
}

interface OrdersResponse {
    data: CustomerOrder[];
    pagination: PaginationType;
}

const statusStyles: Record<OrderStatus, string> = {
    pending: "bg-amber-50 text-amber-700 border-amber-200",
    accepted: "bg-blue-50 text-blue-700 border-blue-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    cancelled: "bg-gray-100 text-gray-600 border-gray-200",
};

function StatusBadge({ status }: { status: OrderStatus }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold capitalize ${statusStyles[status]}`}
        >
            {status}
        </span>
    );
}

function LoadingCard() {
    return (
        <div className="animate-pulse rounded-2xl border border-gray-100 bg-white p-5">
            <div className="mb-4 h-5 w-36 rounded bg-gray-200" />
            <div className="mb-3 h-4 w-52 rounded bg-gray-100" />
            <div className="h-20 rounded-xl bg-gray-100" />
        </div>
    );
}

export default function CustomerOrdersPage() {
    const [orders, setOrders] = useState<CustomerOrder[]>([]);
    const [pagination, setPagination] = useState<PaginationType>({
        currentPage: 1,
        totalPages: 1,
        totalOrders: 0,
    });

    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [selectedOrder, setSelectedOrder] =
        useState<CustomerOrder | null>(null);

    const [cancelling, setCancelling] = useState(false);
    const [myReviews, setMyReviews] = useState<CustomerReview[]>([]);
    const [selectedReview, setSelectedReview] = useState<{
        order: CustomerOrder;
        item: OrderItem;
    } | null>(null);

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [submittingReview, setSubmittingReview] = useState(false);
    const fetchOrders = useCallback(
        async (showRefresh = false) => {
            try {
                if (showRefresh) {
                    setRefreshing(true);
                } else {
                    setLoading(true);
                }

                const response = await apiFetch<OrdersResponse>(
                    `/api/orders/my-orders?page=${page}&limit=${PAGE_SIZE}`
                );

                setOrders(response.data || []);
                setPagination(
                    response.pagination || {
                        currentPage: 1,
                        totalPages: 1,
                        totalOrders: 0,
                    }
                );
            } catch (error) {
                toast.error(
                    getErrorMessage(error, "Failed to load orders.")
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        [page]
    );


    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const fetchMyReviews = useCallback(async () => {
        try {
            const response = await apiFetch<ReviewResponse>(
                "/api/reviews/my"
            );

            setMyReviews(response.data || []);
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to load your reviews.")
            );
        }
    }, []);

    useEffect(() => {
        fetchMyReviews();
    }, [fetchMyReviews]);

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                order._id.toLowerCase().includes(searchText) ||
                order.items?.some((item) =>
                    item.itemName.toLowerCase().includes(searchText)
                ) ||
                order.vendor?.name?.toLowerCase().includes(searchText) ||
                order.vendor?.businessName?.toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "all" ||
                order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const cancelOrder = async () => {
        if (!selectedOrder) return;

        try {
            setCancelling(true);

            await apiFetch(
                `/api/orders/${selectedOrder._id}/cancel`,
                {
                    method: "PATCH",
                }
            );

            toast.success("Order cancelled successfully.");

            setSelectedOrder(null);
            await fetchOrders(true);
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to cancel order.")
            );
        } finally {
            setCancelling(false);
        }
    };
    const getItemReview = (orderId: string, menuItemId?: string) => {
        if (!menuItemId) return undefined;

        return myReviews.find(
            (review) =>
                review.orderId === orderId &&
                review.menuItemId === menuItemId
        );
    };
    const submitReview = async () => {
        if (!selectedReview) return;

        const { order, item } = selectedReview;

        if (!item.menuItemId) {
            toast.error("Menu item information is unavailable.");
            return;
        }

        if (comment.trim().length < 3 || comment.trim().length > 500) {
            toast.error("Review must be between 3 and 500 characters.");
            return;
        }

        try {
            setSubmittingReview(true);

            await apiFetch("/api/reviews", {
                method: "POST",
                body: {
                    orderId: order._id,
                    menuItemId: item.menuItemId,
                    rating,
                    comment: comment.trim(),
                },
            });

            toast.success("Review submitted successfully.");

            setSelectedReview(null);
            setRating(5);
            setComment("");

            await fetchMyReviews();
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to submit review.")
            );
        } finally {
            setSubmittingReview(false);
        }
    };
    const totalOrders = pagination.totalOrders ?? 0;

    return (
        <div className="min-h-screen bg-[#faf9f7]">
            {/* Header */}
            <header className="sticky top-0 z-30 border-b border-gray-100 bg-white">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
                    <Link
                        href="/customer/dashboard"
                        className="flex items-center gap-2 text-sm font-semibold text-gray-600 transition hover:text-orange-600"
                    >
                        <ArrowLeft size={18} />
                        Dashboard
                    </Link>

                    <div className="flex items-center gap-2">
                        <ShoppingBag
                            size={21}
                            className="text-orange-500"
                        />
                        <span className="text-lg font-extrabold text-gray-900">
                            PizzaHub
                        </span>
                    </div>

                    <button
                        onClick={() => fetchOrders(true)}
                        disabled={refreshing}
                        className="flex items-center gap-2 rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                    >
                        <RefreshCw
                            size={16}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        <span className="hidden sm:inline">Refresh</span>
                    </button>
                </div>
            </header>

            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Page Heading */}
                <div className="mb-8">
                    <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-orange-500">
                        Customer Dashboard
                    </p>

                    <h1 className="text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl">
                        My Orders
                    </h1>

                    <p className="mt-2 text-sm text-gray-500 sm:text-base">
                        Track and manage all your pizza orders in one place.
                    </p>
                </div>

                {/* Summary */}
                <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border border-orange-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Total Orders
                                </p>
                                <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
                                    {loading ? "..." : totalOrders}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-orange-50 p-3 text-orange-500">
                                <ShoppingBag size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-amber-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm font-medium text-gray-500">
                                    Pending Orders
                                </p>
                                <h2 className="mt-2 text-3xl font-extrabold text-gray-900">
                                    {loading
                                        ? "..."
                                        : orders.filter(
                                            (order) =>
                                                order.status === "pending"
                                        ).length}
                                </h2>
                                <p className="mt-1 text-xs text-gray-400">
                                    On this page
                                </p>
                            </div>

                            <div className="rounded-xl bg-amber-50 p-3 text-amber-500">
                                <Clock size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Orders Section */}
                <section className="overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm">
                    <div className="border-b border-gray-100 p-5 sm:p-6">
                        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                            <div>
                                <h2 className="text-lg font-bold text-gray-900">
                                    Order History
                                </h2>
                                <p className="mt-1 text-sm text-gray-500">
                                    Your recent purchases and their status.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-orange-50 px-3 py-1 text-xs font-semibold text-orange-600">
                                {totalOrders} Orders
                            </span>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            {/* Search */}
                            <div className="relative flex-1">
                                <Search
                                    size={18}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />
                                <input
                                    value={search}
                                    onChange={(e) =>
                                        setSearch(e.target.value)
                                    }
                                    placeholder="Search order or pizza..."
                                    className="w-full rounded-xl border border-gray-200 bg-gray-50 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100"
                                />
                            </div>

                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) =>
                                    setStatusFilter(e.target.value)
                                }
                                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm font-medium text-gray-700 outline-none focus:border-orange-400"
                            >
                                <option value="all">All Status</option>
                                <option value="pending">Pending</option>
                                <option value="accepted">Accepted</option>
                                <option value="rejected">Rejected</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>

                        <p className="mt-2 text-xs text-gray-400">
                            Search and status filters apply to the current page.
                        </p>
                    </div>

                    {/* Order List */}
                    <div className="space-y-4 p-4 sm:p-6">
                        {loading ? (
                            <>
                                <LoadingCard />
                                <LoadingCard />
                                <LoadingCard />
                            </>
                        ) : filteredOrders.length === 0 ? (
                            <div className="py-16 text-center">
                                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 text-orange-400">
                                    <Package size={30} />
                                </div>

                                <h3 className="text-lg font-bold text-gray-900">
                                    {orders.length === 0
                                        ? "No Orders Yet"
                                        : "No Matching Orders"}
                                </h3>

                                <p className="mx-auto mt-2 max-w-sm text-sm text-gray-500">
                                    {orders.length === 0
                                        ? "You haven't placed any orders yet. Explore our menu and find your favorite pizza."
                                        : "Try changing your search keyword or status filter."}
                                </p>

                                {orders.length === 0 && (
                                    <Link
                                        href="/menu"
                                        className="mt-5 inline-flex items-center rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                                    >
                                        Explore Menu
                                    </Link>
                                )}
                            </div>
                        ) : (
                            filteredOrders.map((order) => (
                                <article
                                    key={order._id}
                                    className="rounded-2xl border border-gray-100 p-4 transition hover:border-orange-100 hover:shadow-sm sm:p-5"
                                >
                                    {/* Order Top */}
                                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-sm font-bold text-gray-900">
                                                    Order #
                                                    {order._id.slice(-8).toUpperCase()}
                                                </span>
                                                <StatusBadge
                                                    status={order.status}
                                                />
                                            </div>

                                            <p className="mt-2 flex items-center gap-1.5 text-xs text-gray-400">
                                                <CalendarDays size={14} />
                                                Placed on{" "}
                                                {order.createdAt
                                                    ? formatDate(
                                                        order.createdAt
                                                    )
                                                    : "N/A"}
                                            </p>
                                        </div>

                                        <div className="sm:text-right">
                                            <p className="text-xs text-gray-400">
                                                Total Amount
                                            </p>
                                            <p className="mt-1 text-xl font-extrabold text-gray-900">
                                                {formatPrice(
                                                    order.totalAmount ??
                                                    order.subtotal ??
                                                    0
                                                )}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="my-4 border-t border-dashed border-gray-200" />

                                    {/* Items */}
                                    <div className="space-y-4">
                                        {order.items?.map((item, index) => {
                                            const existingReview = getItemReview(
                                                order._id,
                                                item.menuItemId
                                            );

                                            return (
                                                <div
                                                    key={`${item.menuItemId ?? item.itemName}-${index}`}
                                                    className="flex flex-col gap-3 sm:flex-row sm:items-center"
                                                >
                                                    <div className="flex min-w-0 flex-1 items-center gap-3">
                                                        <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-gray-100">
                                                            {item.images?.[0] ? (
                                                                <img
                                                                    src={item.images[0]}
                                                                    alt={item.itemName}
                                                                    className="h-full w-full object-cover"
                                                                />
                                                            ) : (
                                                                <div className="flex h-full items-center justify-center text-gray-300">
                                                                    <ShoppingBag size={23} />
                                                                </div>
                                                            )}
                                                        </div>

                                                        <div className="min-w-0 flex-1">
                                                            <h3 className="truncate text-sm font-bold text-gray-900">
                                                                {item.itemName}
                                                            </h3>

                                                            <p className="mt-1 text-xs text-gray-500">
                                                                Quantity: {item.quantity}
                                                            </p>

                                                            {order.status === "accepted" && (
                                                                <div className="mt-2">
                                                                    {existingReview ? (
                                                                        <div>
                                                                            <span className="inline-flex items-center gap-1 text-xs font-semibold text-green-600">
                                                                                <CheckCircle2 size={14} />
                                                                                Reviewed
                                                                            </span>

                                                                            <div className="mt-1 flex items-center gap-1">
                                                                                {Array.from(
                                                                                    { length: 5 },
                                                                                    (_, i) => (
                                                                                        <Star
                                                                                            key={i}
                                                                                            size={13}
                                                                                            className={
                                                                                                i < existingReview.rating
                                                                                                    ? "fill-amber-400 text-amber-400"
                                                                                                    : "text-gray-300"
                                                                                            }
                                                                                        />
                                                                                    )
                                                                                )}
                                                                            </div>

                                                                            {existingReview.vendorReply && (
                                                                                <p className="mt-2 text-xs text-gray-500">
                                                                                    Vendor Reply:{" "}
                                                                                    {existingReview.vendorReply}
                                                                                </p>
                                                                            )}
                                                                        </div>
                                                                    ) : item.menuItemId ? (
                                                                        <button
                                                                            onClick={() => {
                                                                                setSelectedReview({
                                                                                    order,
                                                                                    item,
                                                                                });
                                                                                setRating(5);
                                                                                setComment("");
                                                                            }}
                                                                            className="inline-flex items-center gap-1 rounded-lg bg-orange-50 px-3 py-1.5 text-xs font-bold text-orange-600 transition hover:bg-orange-100"
                                                                        >
                                                                            <Star size={14} />
                                                                            Write Review
                                                                        </button>
                                                                    ) : null}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <p className="shrink-0 text-sm font-bold text-gray-800 sm:text-right">
                                                        {formatPrice(item.price * item.quantity)}
                                                    </p>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Vendor */}
                                    <div className="mt-4 rounded-xl bg-gray-50 p-3">
                                        <div className="flex items-center gap-2">
                                            <Store
                                                size={16}
                                                className="text-orange-500"
                                            />
                                            <span className="text-xs font-semibold text-gray-500">
                                                Vendor
                                            </span>
                                        </div>

                                        <p className="mt-1 text-sm font-bold text-gray-800">
                                            {order.vendor?.businessName ||
                                                order.vendor?.name ||
                                                "Vendor information unavailable"}
                                        </p>

                                        {order.vendor?.email && (
                                            <p className="mt-1 text-xs text-gray-500">
                                                {order.vendor.email}
                                            </p>
                                        )}
                                    </div>

                                    {/* Delivery Info */}
                                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                                        <div className="flex items-start gap-2">
                                            <CalendarDays
                                                size={16}
                                                className="mt-0.5 shrink-0 text-gray-400"
                                            />
                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    Delivery Date
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-700">
                                                    {order.deliveryDate
                                                        ? formatDateOnly(
                                                            order.deliveryDate
                                                        )
                                                        : "Not specified"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-2">
                                            <MapPin
                                                size={16}
                                                className="mt-0.5 shrink-0 text-gray-400"
                                            />
                                            <div>
                                                <p className="text-xs text-gray-400">
                                                    Delivery Address
                                                </p>
                                                <p className="mt-1 text-sm font-semibold text-gray-700">
                                                    {order.deliveryAddress ||
                                                        "Not specified"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {order.message && (
                                        <div className="mt-3 rounded-xl border border-gray-100 p-3">
                                            <p className="text-xs font-semibold text-gray-400">
                                                Your Message
                                            </p>
                                            <p className="mt-1 text-sm text-gray-600">
                                                {order.message}
                                            </p>
                                        </div>
                                    )}

                                    {/* Actions */}
                                    <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                                        <p className="text-xs text-gray-400">
                                            {order.status === "pending"
                                                ? "Waiting for vendor confirmation"
                                                : order.status === "accepted"
                                                    ? "Your order has been accepted"
                                                    : order.status === "rejected"
                                                        ? "This order was rejected"
                                                        : "This order was cancelled"}
                                        </p>

                                        {order.status === "pending" && (
                                            <button
                                                onClick={() =>
                                                    setSelectedOrder(order)
                                                }
                                                className="rounded-xl border border-red-200 px-4 py-2 text-xs font-bold text-red-600 transition hover:bg-red-50"
                                            >
                                                Cancel Order
                                            </button>
                                        )}
                                    </div>
                                </article>
                            ))
                        )}
                    </div>

                    {/* Pagination */}
                    {!loading && pagination.totalPages > 1 && (
                        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-5 py-4 sm:flex-row">
                            <p className="text-xs text-gray-500">
                                Page {pagination.currentPage} of{" "}
                                {pagination.totalPages}
                            </p>

                            <div className="flex items-center gap-2">
                                <button
                                    disabled={page <= 1}
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.max(1, current - 1)
                                        )
                                    }
                                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Previous
                                </button>

                                <button
                                    disabled={page >= pagination.totalPages}
                                    onClick={() =>
                                        setPage((current) =>
                                            Math.min(
                                                pagination.totalPages,
                                                current + 1
                                            )
                                        )
                                    }
                                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
                                >
                                    Next
                                </button>
                            </div>
                        </div>
                    )}
                </section>
            </main>
            {/* Review Modal */}
            {selectedReview && (
                <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        {/* Header */}
                        <div className="mb-5 flex items-start justify-between">
                            <div>
                                <h3 className="text-xl font-extrabold text-gray-900">
                                    Write a Review
                                </h3>

                                <p className="mt-1 text-sm text-gray-500">
                                    Share your experience with{" "}
                                    {selectedReview.item.itemName}.
                                </p>
                            </div>

                            <button
                                onClick={() => setSelectedReview(null)}
                                disabled={submittingReview}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 disabled:opacity-50"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {/* Rating */}
                        <div className="mb-6">
                            <p className="mb-3 text-sm font-bold text-gray-700">
                                Your Rating
                            </p>

                            <div className="flex items-center gap-2">
                                {Array.from({ length: 5 }, (_, index) => {
                                    const starValue = index + 1;

                                    return (
                                        <button
                                            key={starValue}
                                            type="button"
                                            onClick={() => setRating(starValue)}
                                            disabled={submittingReview}
                                            aria-label={`Rate ${starValue} out of 5 stars`}
                                            className="transition hover:scale-110 disabled:cursor-not-allowed"
                                        >
                                            <Star
                                                size={32}
                                                className={
                                                    starValue <= rating
                                                        ? "fill-amber-400 text-amber-400"
                                                        : "text-gray-300"
                                                }
                                            />
                                        </button>
                                    );
                                })}
                            </div>

                            <p className="mt-2 text-xs font-semibold text-amber-600">
                                {rating} out of 5 stars
                            </p>
                        </div>

                        {/* Comment */}
                        <div>
                            <label
                                htmlFor="review-comment"
                                className="mb-2 block text-sm font-bold text-gray-700"
                            >
                                Your Review
                            </label>

                            <textarea
                                id="review-comment"
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                placeholder="How was your pizza? Share your experience..."
                                rows={5}
                                maxLength={500}
                                disabled={submittingReview}
                                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700 outline-none transition placeholder:text-gray-400 focus:border-orange-400 focus:bg-white focus:ring-2 focus:ring-orange-100 disabled:opacity-60"
                            />

                            <div className="mt-1 flex justify-between">
                                <p className="text-xs text-gray-400">
                                    Minimum 3 characters
                                </p>

                                <p className="text-xs text-gray-400">
                                    {comment.length}/500
                                </p>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setSelectedReview(null)}
                                disabled={submittingReview}
                                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                                Cancel
                            </button>

                            <button
                                onClick={submitReview}
                                disabled={
                                    submittingReview ||
                                    comment.trim().length < 3 ||
                                    comment.trim().length > 500
                                }
                                className="flex-1 rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {submittingReview
                                    ? "Submitting..."
                                    : "Submit Review"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Cancel Confirmation Modal */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6 backdrop-blur-sm">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
                        <div className="mb-5 flex items-start justify-between">
                            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-500">
                                <XCircle size={25} />
                            </div>

                            <button
                                onClick={() => setSelectedOrder(null)}
                                disabled={cancelling}
                                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <h3 className="text-xl font-extrabold text-gray-900">
                            Cancel This Order?
                        </h3>

                        <p className="mt-2 text-sm leading-6 text-gray-500">
                            Are you sure you want to cancel order #
                            {selectedOrder._id.slice(-8).toUpperCase()}?
                            This action cannot be undone.
                        </p>

                        <div className="mt-6 flex gap-3">
                            <button
                                onClick={() => setSelectedOrder(null)}
                                disabled={cancelling}
                                className="flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm font-bold text-gray-600 transition hover:bg-gray-50 disabled:opacity-50"
                            >
                                Keep Order
                            </button>

                            <button
                                onClick={cancelOrder}
                                disabled={cancelling}
                                className="flex-1 rounded-xl bg-red-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {cancelling
                                    ? "Cancelling..."
                                    : "Yes, Cancel"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
