import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
    page: number;
    totalPages: number;
    disabled?: boolean;
    onChange: (page: number) => void;
}

const buttonClass =
    "inline-flex items-center gap-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm font-bold text-stone-600 transition hover:border-orange-300 hover:text-orange-600 disabled:pointer-events-none disabled:opacity-50";

export default function Pagination({
    page,
    totalPages,
    disabled,
    onChange,
}: PaginationProps) {
    if (totalPages <= 1) return null;

    return (
        <div className="mt-8 flex items-center justify-center gap-3">
            <button
                type="button"
                className={buttonClass}
                disabled={disabled || page <= 1}
                onClick={() => onChange(page - 1)}
            >
                <ChevronLeft size={16} /> Prev
            </button>

            <span className="text-sm font-semibold text-stone-500">
                Page {page} of {totalPages}
            </span>

            <button
                type="button"
                className={buttonClass}
                disabled={disabled || page >= totalPages}
                onClick={() => onChange(page + 1)}
            >
                Next <ChevronRight size={16} />
            </button>
        </div>
    );
}