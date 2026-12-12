import Link from "next/link";
import { Pizza } from "lucide-react";

export function Logo() {
    return (
        <Link
            href="/"
            aria-label="PizzaHub Home"
            className="group inline-flex items-center gap-2.5 rounded-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/60"
        >
            <span className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-lg shadow-orange-500/30 ring-1 ring-white/30 transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                {/* Shine that sweeps across on hover */}
                <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/35 transition-all duration-700 group-hover:left-[130%]" />
                <Pizza size={21} strokeWidth={2.3} className="relative" />
            </span>

            <span className="text-[22px] font-black leading-none tracking-tight text-stone-900">
                Pizza<span className="text-orange-500">Hub</span>
            </span>
        </Link>
    );
}