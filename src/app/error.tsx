"use client";

import { useEffect } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Home, RefreshCw, TriangleAlert } from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export default function ErrorPage({
    error,
    reset,
}: {
    error: Error & { digest?: string };
    reset: () => void;
}) {
    const reduce = useReducedMotion();

    // Log the real error for developers (visitors never see the technical details)
    useEffect(() => {
        console.error("Page error:", error);
    }, [error]);

    return (
        <main className="relative isolate flex min-h-[calc(100svh-5rem)] items-center justify-center overflow-hidden bg-[#FFF8EE] px-4 py-14">
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-red-300/25 blur-3xl" />
                <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-orange-300/25 blur-3xl" />
            </div>

            <motion.div
                initial={reduce ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
                className="w-full max-w-md text-center"
            >
                <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-orange-500 to-red-600 text-white shadow-xl shadow-orange-400/40 ring-8 ring-orange-100">
                    <TriangleAlert size={36} strokeWidth={2.2} />
                </span>

                <h1 className="mt-6 text-balance text-2xl font-black leading-tight tracking-tight text-stone-900 sm:text-3xl">
                    Something went wrong
                </h1>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500 sm:text-[15px]">
                    We hit an unexpected problem while loading this page. Please try
                    again, or head back to the homepage.
                </p>

                {/* Only a short reference code is shown, never the raw error */}
                {error.digest && (
                    <p className="mt-3 text-[11px] font-semibold text-stone-400">
                        Reference: <span className="font-mono">{error.digest}</span>
                    </p>
                )}

                <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                    <button
                        type="button"
                        onClick={reset}
                        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_-10px_rgba(234,88,12,0.6)] transition-all duration-300 hover:-translate-y-0.5 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                    >
                        <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                        <RefreshCw size={16} className="relative" />
                        <span className="relative">Try again</span>
                    </button>

                    <Link
                        href="/"
                        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-6 py-3.5 text-sm font-bold text-stone-800 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 hover:text-orange-600 hover:shadow-md"
                    >
                        <Home size={16} />
                        Back to Home
                    </Link>
                </div>
            </motion.div>
        </main>
    );
}