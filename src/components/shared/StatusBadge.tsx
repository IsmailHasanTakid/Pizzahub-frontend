
const STYLES: Record<string, string> = {
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    accepted: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    paid: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    pending: "bg-amber-50 text-amber-700 ring-amber-200",
    rejected: "bg-red-50 text-red-700 ring-red-200",
    failed: "bg-red-50 text-red-700 ring-red-200",
    inactive: "bg-stone-100 text-stone-600 ring-stone-200",
    cancelled: "bg-stone-100 text-stone-600 ring-stone-200",
};

export default function StatusBadge({ status }: { status: string }) {
    return (
        <span
            className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-bold capitalize ring-1 ring-inset ${STYLES[status] ?? STYLES.inactive
                }`}
        >
            {status}
        </span>
    );
}
