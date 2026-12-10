import type { LucideIcon } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
    label: string;
    value: number | string;
    icon: LucideIcon;
    hint?: string;
    tone?: string;
    loading?: boolean;
}

export default function StatCard({
    label,
    value,
    icon: Icon,
    hint,
    tone = "bg-orange-50 text-orange-600",
    loading = false,
}: StatCardProps) {
    return (
        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-stone-500">{label}</p>
                <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${tone}`}>
                    <Icon size={20} />
                </div>
            </div>

            {loading ? (
                <Skeleton className="mt-4 h-8 w-20" />
            ) : (
                <h3 className="mt-4 text-3xl font-black tracking-tight">{value}</h3>
            )}

            {hint && <p className="mt-2 text-xs text-stone-400">{hint}</p>}
        </div>
    );
}