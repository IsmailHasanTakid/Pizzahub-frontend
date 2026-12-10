
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    MessageSquare,
    RefreshCw,
    Search,
    Star,
    Send,
    UserRound,
    MessageCircle,
    CheckCircle2,
    Clock,
    Filter,
} from "lucide-react";
import { toast } from "react-toastify";

import { apiFetch, getErrorMessage } from "@/lib/api";
import { formatDate } from "@/lib/format";
import { btnOutline, inputClass } from "@/lib/ui";
import StatCard from "@/components/vendor/StatCard";
import Pagination from "@/components/shared/Pagination";
import { Skeleton } from "@/components/ui/skeleton";

const PAGE_SIZE = 10;

type Review = {
    _id: string;
    itemName: string;
    rating: number;
    comment: string;
    vendorReply: string;
    createdAt: string;
    vendorRepliedAt?: string;
    customer: {
        name?: string;
        email?: string;
        image?: string;
    } | null;
};

type ReviewStats = {
    averageRating: number;
    totalReviews: number;
};

type ReviewPagination = {
    currentPage: number;
    totalPages: number;
    totalReviews: number;
    limit: number;
};

export default function VendorReviewsPage() {
    const [reviews, setReviews] = useState<Review[]>([]);
    const [stats, setStats] = useState<ReviewStats | null>(null);
    const [pagination, setPagination] = useState<ReviewPagination | null>(null);

    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("all");
    const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [reloadKey, setReloadKey] = useState(0);

    // Fetch vendor reviews
    useEffect(() => {
        let active = true;
        setLoading(true);

        (async () => {
            try {
                const params = new URLSearchParams({
                    page: String(page),
                    limit: String(PAGE_SIZE),
                });

                const result = await apiFetch<{
                    data: Review[];
                    stats: ReviewStats;
                    pagination: ReviewPagination;
                }>(`/api/reviews/vendor?${params.toString()}`);

                if (!active) return;

                setReviews(result.data);
                setStats(result.stats);
                setPagination(result.pagination);
            } catch (error) {
                if (active) {
                    toast.error(
                        getErrorMessage(error, "Failed to load reviews.")
                    );
                }
            } finally {
                if (active) setLoading(false);
            }
        })();

        return () => {
            active = false;
        };
    }, [page, reloadKey]);

    // Search and rating filter on current page
    const visibleReviews = useMemo(() => {
        const text = search.trim().toLowerCase();

        return reviews.filter((review) => {
            const matchesSearch =
                !text ||
                [
                    review.itemName,
                    review.customer?.name ?? "",
                    review.customer?.email ?? "",
                    review.comment,
                    review.vendorReply,
                ]
                    .join(" ")
                    .toLowerCase()
                    .includes(text);

            const matchesRating =
                ratingFilter === "all" ||
                review.rating === Number(ratingFilter);

            return matchesSearch && matchesRating;
        });
    }, [reviews, search, ratingFilter]);

    // Submit vendor reply
    const handleReply = async (review: Review) => {
        const reply = replyDrafts[review._id]?.trim() || "";

        if (reply.length < 2) {
            toast.error("Reply must be at least 2 characters.");
            return;
        }

        if (reply.length > 500) {
            toast.error("Reply cannot exceed 500 characters.");
            return;
        }

        try {
            setUpdatingId(review._id);

            await apiFetch(`/api/reviews/${review._id}/reply`, {
                method: "PATCH",
                body: { reply },
            });

            setReviews((previous) =>
                previous.map((item) =>
                    item._id === review._id
                        ? {
                            ...item,
                            vendorReply: reply,
                            vendorRepliedAt: new Date().toISOString(),
                        }
                        : item
                )
            );

            setReplyDrafts((previous) => ({
                ...previous,
                [review._id]: "",
            }));

            toast.success("Reply submitted successfully!");
        } catch (error) {
            toast.error(
                getErrorMessage(error, "Failed to submit reply.")
            );
        } finally {
            setUpdatingId(null);
        }
    };

    return (
        <div className="w-full min-w-0 space-y-6 pb-6 sm:space-y-8 sm:pb-10">

            {/* Heading */}
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="min-w-0">
                    <h1 className="text-2xl font-black tracking-tight sm:text-3xl">
                        Customer Reviews
                    </h1>
                    <p className="mt-2 text-sm leading-6 text-stone-500">
                        Read customer feedback and respond to their reviews.
                    </p>
                </div>

                <button
                    onClick={() => setReloadKey((key) => key + 1)}
                    disabled={loading}
                    className={`${btnOutline} w-full justify-center sm:w-auto`}
                >
                    <RefreshCw
                        size={17}
                        className={loading ? "animate-spin" : ""}
                    />
                    Refresh
                </button>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 sm:gap-5">
                <StatCard
                    label="Average Rating"
                    value={stats?.averageRating ?? 0}
                    icon={Star}
                    tone="bg-amber-50 text-amber-500"
                    loading={!stats}
                />

                <StatCard
                    label="Total Reviews"
                    value={stats?.totalReviews ?? 0}
                    icon={MessageSquare}
                    tone="bg-orange-50 text-orange-600"
                    loading={!stats}
                />
            </div>

            {/* Reviews Section */}
            <section className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">

                {/* Filters */}
                <div className="border-b border-stone-100 p-4 sm:p-5 md:p-6">
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">

                        <div className="relative min-w-0">
                            <Search
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search customer, item or review..."
                                className={`${inputClass} w-full min-w-0 pl-11`}
                            />
                        </div>

                        <div className="relative min-w-0">
                            <Filter
                                size={17}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                            />
                            <select
                                value={ratingFilter}
                                onChange={(e) => setRatingFilter(e.target.value)}
                                className={`${inputClass} w-full appearance-none pl-11`}
                            >
                                <option value="all">All Ratings</option>
                                <option value="5">5 Stars</option>
                                <option value="4">4 Stars</option>
                                <option value="3">3 Stars</option>
                                <option value="2">2 Stars</option>
                                <option value="1">1 Star</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* Loading */}
                {loading ? (
                    <div className="space-y-4 p-4 sm:p-5 md:p-6">
                        {Array.from({ length: 3 }).map((_, index) => (
                            <Skeleton
                                key={index}
                                className="h-64 w-full rounded-xl"
                            />
                        ))}
                    </div>
                ) : visibleReviews.length === 0 ? (

                    /* Empty State */
                    <div className="px-5 py-16 text-center sm:py-20">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                            <MessageSquare size={30} />
                        </div>

                        <h3 className="mt-5 text-lg font-bold">
                            No reviews found
                        </h3>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-400">
                            {reviews.length === 0
                                ? "You haven't received any customer reviews yet."
                                : "Try changing your search or rating filter."}
                        </p>
                    </div>
                ) : (

                    /* Review List */
                    <div className="divide-y divide-stone-100">
                        {visibleReviews.map((review) => {
                            const customerName =
                                review.customer?.name || "Customer";

                            const replied = Boolean(review.vendorReply?.trim());

                            return (
                                <article
                                    key={review._id}
                                    className="min-w-0 p-4 transition hover:bg-stone-50/50 sm:p-5 md:p-6"
                                >
                                    {/* Customer Information */}
                                    <div className="flex min-w-0 items-start justify-between gap-3">
                                        <div className="flex min-w-0 items-center gap-3">
                                            {review.customer?.image ? (
                                                <img
                                                    src={review.customer.image}
                                                    alt={customerName}
                                                    className="h-11 w-11 shrink-0 rounded-full object-cover"
                                                />
                                            ) : (
                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-500">
                                                    <UserRound size={21} />
                                                </div>
                                            )}

                                            <div className="min-w-0">
                                                <h3 className="truncate text-sm font-bold text-stone-900">
                                                    {customerName}
                                                </h3>
                                                <p className="mt-1 truncate text-xs text-stone-400">
                                                    {review.customer?.email || "Customer"}
                                                </p>
                                            </div>
                                        </div>

                                        <span
                                            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold ${replied
                                                ? "bg-emerald-50 text-emerald-600"
                                                : "bg-amber-50 text-amber-600"
                                                }`}
                                        >
                                            {replied ? (
                                                <CheckCircle2 size={13} />
                                            ) : (
                                                <Clock size={13} />
                                            )}
                                            {replied ? "Replied" : "Awaiting Reply"}
                                        </span>
                                    </div>

                                    {/* Review Details */}
                                    <div className="mt-5 rounded-xl bg-stone-50 p-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                            <div className="flex items-center gap-1">
                                                {Array.from({ length: 5 }).map((_, index) => (
                                                    <Star
                                                        key={index}
                                                        size={16}
                                                        className={
                                                            index < review.rating
                                                                ? "fill-amber-400 text-amber-400"
                                                                : "text-stone-300"
                                                        }
                                                    />
                                                ))}
                                                <span className="ml-1 text-xs font-bold text-stone-600">
                                                    {review.rating}.0
                                                </span>
                                            </div>

                                            <span className="text-xs text-stone-400">
                                                {formatDate(review.createdAt)}
                                            </span>
                                        </div>

                                        <div className="mt-3">
                                            <p className="text-[11px] font-bold uppercase tracking-wider text-stone-400">
                                                Menu Item
                                            </p>
                                            <p className="mt-1 text-sm font-bold text-stone-800">
                                                {review.itemName}
                                            </p>
                                        </div>

                                        <p className="mt-3 break-words text-sm leading-7 text-stone-600">
                                            {review.comment}
                                        </p>
                                    </div>

                                    {/* Existing Vendor Reply */}
                                    {replied && (
                                        <div className="mt-4 rounded-xl border border-green-100 bg-green-50/70 p-4">
                                            <div className="flex items-center gap-2 text-xs font-bold text-green-800">
                                                <MessageCircle size={15} />
                                                Your Response
                                            </div>

                                            <p className="mt-2 break-words text-sm leading-6 text-green-900">
                                                {review.vendorReply}
                                            </p>

                                            {review.vendorRepliedAt && (
                                                <p className="mt-2 text-[11px] text-green-700">
                                                    Replied on {formatDate(review.vendorRepliedAt)}
                                                </p>
                                            )}
                                        </div>
                                    )}

                                    {/* Reply Form */}
                                    <div className="mt-5">
                                        <label className="mb-2 block text-xs font-bold uppercase tracking-wider text-stone-400">
                                            {replied ? "Update Your Reply" : "Write a Reply"}
                                        </label>

                                        <textarea
                                            value={replyDrafts[review._id] ?? ""}
                                            onChange={(e) =>
                                                setReplyDrafts((previous) => ({
                                                    ...previous,
                                                    [review._id]: e.target.value,
                                                }))
                                            }
                                            maxLength={500}
                                            rows={3}
                                            placeholder="Write a thoughtful response to your customer..."
                                            className={`${inputClass} w-full resize-y`}
                                        />

                                        <div className="mt-2 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                            <p className="text-[11px] text-stone-400">
                                                {(replyDrafts[review._id] ?? "").length}/500 characters
                                            </p>

                                            <button
                                                onClick={() => handleReply(review)}
                                                disabled={
                                                    updatingId === review._id ||
                                                    (replyDrafts[review._id] ?? "").trim().length < 2
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {updatingId === review._id ? (
                                                    <RefreshCw size={15} className="animate-spin" />
                                                ) : (
                                                    <Send size={15} />
                                                )}
                                                {replied ? "Update Reply" : "Send Reply"}
                                            </button>
                                        </div>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                <div className="min-w-0 overflow-hidden px-3 pb-5 sm:px-5 sm:pb-6">
                    <Pagination
                        page={page}
                        totalPages={pagination?.totalPages ?? 1}
                        disabled={loading}
                        onChange={setPage}
                    />
                </div>
            </section>
        </div>
    );
}
