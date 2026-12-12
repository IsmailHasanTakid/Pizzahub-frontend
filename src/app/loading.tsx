import { Pizza } from "lucide-react";

export default function Loading() {
    return (
        <div
            role="status"
            aria-live="polite"
            className="flex min-h-[calc(100svh-5rem)] flex-col items-center justify-center gap-5 bg-[#FFF8EE] px-4"
        >
            <div className="relative flex h-20 w-20 items-center justify-center">
                {/* Soft pulsing ring */}
                <span className="absolute inset-0 animate-ping rounded-full bg-orange-300/40" />

                <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-xl shadow-orange-400/40">
                    <Pizza className="h-8 w-8 animate-spin [animation-duration:2.4s]" strokeWidth={2.2} />
                </span>
            </div>

            <p className="text-sm font-bold text-stone-500">
                Loading something delicious...
            </p>

            <span className="sr-only">Loading</span>
        </div>
    );
}