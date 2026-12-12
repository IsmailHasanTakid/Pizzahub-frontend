"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, Home, LayoutDashboard, Pizza } from "lucide-react";

import { useSession } from "@/lib/auth-client";
import { roleHome } from "@/lib/roleHome";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const REDIRECT_SECONDS = 8;

export default function NotFound() {
    const router = useRouter();
    const reduce = useReducedMotion();
    const { data: session } = useSession();

    const user = session?.user as { role?: string } | undefined;
    const isLoggedIn = Boolean(user);

    const [secondsLeft, setSecondsLeft] = useState(REDIRECT_SECONDS);
    const [paused, setPaused] = useState(false);

    // Count down, then send the visitor to the homepage
    useEffect(() => {
        if (paused) return;

        if (secondsLeft <= 0) {
            router.replace("/");
            return;
        }

        const timer = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
        return () => clearTimeout(timer);
    }, [secondsLeft, paused, router]);

    const progress = ((REDIRECT_SECONDS - secondsLeft) / REDIRECT_SECONDS) * 100;

    return (
        <main className="relative isolate flex min-h-[calc(100svh-5rem)] items-center justify-center overflow-hidden bg-[#FFF8EE] px-4 py-14">
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -left-24 top-0 h-80 w-80 rounded-full bg-orange-300/30 blur-3xl" />
                <div className="absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-red-300/20 blur-3xl" />

                {/* Dotted grid that fades out toward the edges */}
                <div
                    className="absolute inset-0 opacity-[0.45]"
                    style={{
                        backgroundImage: "radial-gradient(#f9731630 1px, transparent 1px)",
                        backgroundSize: "24px 24px",
                        maskImage:
                            "radial-gradient(ellipse at center, black 30%, transparent 78%)",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at center, black 30%, transparent 78%)",
                    }}
                />
            </div>

            <motion.div
                initial={reduce ? false : { opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE }}
                className="w-full max-w-lg text-center"
            >
                {/* 4 (pizza) 4 */}
                <div className="flex items-center justify-center gap-2 sm:gap-4" aria-hidden="true">
                    <span className="bg-gradient-to-br from-orange-500 to-red-600 bg-clip-text text-8xl font-black leading-none tracking-tighter text-transparent sm:text-9xl">
                        4
                    </span>

                    <motion.span
                        animate={reduce ? undefined : { rotate: 360 }}
                        transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
                        className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-orange-400 to-red-500 text-white shadow-xl shadow-orange-400/40 ring-8 ring-orange-100 sm:h-28 sm:w-28"
                    >
                        <Pizza className="h-10 w-10 sm:h-14 sm:w-14" strokeWidth={2} />
                    </motion.span>

                    <span className="bg-gradient-to-br from-orange-500 to-red-600 bg-clip-text text-8xl font-black leading-none tracking-tighter text-transparent sm:text-9xl">
                        4
                    </span>
                </div>

                <h1 className="mt-6 text-balance text-2xl font-black leading-tight tracking-tight text-stone-900 sm:text-3xl">
                    This slice is missing
                </h1>

                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-stone-500 sm:text-[15px]">
                    The page you are looking for does not exist or may have been moved.
                </p>

                {/* Buttons */}
                <div className="mt-7 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center">
                    <Link
                        href="/"
                        className="group relative inline-flex items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-600 px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_36px_-10px_rgba(234,88,12,0.6)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_18px_46px_-10px_rgba(234,88,12,0.75)] focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-400/40"
                    >
                        <span className="pointer-events-none absolute inset-y-0 -left-full w-1/2 -skew-x-12 bg-white/25 transition-all duration-700 group-hover:left-[130%]" />
                        <Home size={17} className="relative" />
                        <span className="relative">Back to Home</span>
                    </Link>

                    {isLoggedIn && (
                        <Link
                            href={roleHome(user?.role)}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-orange-200 bg-white px-6 py-3.5 text-sm font-bold text-stone-800 transition-all duration-300 hover:-translate-y-0.5 hover:border-orange-400 hover:text-orange-600 hover:shadow-md"
                        >
                            <LayoutDashboard size={17} />
                            My Dashboard
                        </Link>
                    )}

                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3.5 text-sm font-semibold text-stone-500 transition hover:bg-orange-100/70 hover:text-orange-700"
                    >
                        <ArrowLeft size={16} />
                        Go back
                    </button>
                </div>

                {/* Auto-redirect notice */}
                <div className="mx-auto mt-8 max-w-xs">
                    {paused ? (
                        <p className="text-xs font-medium text-stone-400">
                            Automatic redirect cancelled.
                        </p>
                    ) : (
                        <>
                            <p
                                role="status"
                                aria-live="polite"
                                className="text-xs font-medium text-stone-500"
                            >
                                Taking you home in{" "}
                                <span className="font-black text-orange-600">{secondsLeft}</span>s
                            </p>

                            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-orange-100">
                                <motion.div
                                    animate={{ width: `${progress}%` }}
                                    transition={{ duration: reduce ? 0 : 0.9, ease: "linear" }}
                                    className="h-full rounded-full bg-gradient-to-r from-orange-500 to-red-600"
                                />
                            </div>

                            <button
                                type="button"
                                onClick={() => setPaused(true)}
                                className="mt-3 text-xs font-bold text-orange-600 underline-offset-4 hover:underline"
                            >
                                Stay here
                            </button>
                        </>
                    )}
                </div>
            </motion.div>
        </main>
    );
}