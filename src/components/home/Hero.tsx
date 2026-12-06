
"use client";

import Link from "next/link";
import Image from "next/image";

import {
    ArrowUpRight,
    ArrowRight,
    Star,
    Clock3,
    Flame,
    Sparkles,
    MoveUpRight,
} from "lucide-react";

export function Hero() {
    return (
        <section className="relative isolate overflow-hidden bg-[#171311] text-white">

            {/* Background Effects */}
            <div className="pointer-events-none absolute inset-0 -z-10">
                <div className="absolute -left-40 top-10 h-96 w-96 rounded-full bg-red-700/20 blur-[130px]" />
                <div className="absolute -right-40 bottom-0 h-[500px] w-[500px] rounded-full bg-orange-500/15 blur-[150px]" />

                <div
                    className="absolute inset-0 opacity-[0.035]"
                    style={{
                        backgroundImage:
                            "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 180 180' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='.6'/%3E%3C/svg%3E\")",
                    }}
                />
            </div>

            <div className="mx-auto grid min-h-[680px] max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-2 lg:gap-8 lg:px-10 lg:py-24">

                {/* LEFT CONTENT */}
                <div className="relative z-10 max-w-2xl">

                    {/* Eyebrow */}
                    <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-orange-300/20 bg-orange-400/10 px-4 py-2">
                        <Sparkles size={15} className="text-orange-400" />

                        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-orange-200">
                            Crafted Fresh. Served With Passion.
                        </span>
                    </div>

                    {/* Heading */}
                    <h1 className="text-5xl font-black leading-[1.08] tracking-[-0.055em] sm:text-6xl lg:text-[76px]">
                        Not Just
                        <br />

                        <span className="relative inline-block">
                            Pizza.
                            <span className="absolute -bottom-1 left-0 h-1.5 w-3/4 rounded-full bg-gradient-to-r from-orange-500 to-red-600" />
                        </span>

                        <br />

                        <span className="bg-gradient-to-r from-orange-300 via-orange-500 to-red-500 bg-clip-text text-transparent">
                            Pure Passion.
                        </span>
                    </h1>

                    {/* Description */}
                    <p className="mt-8 max-w-lg text-base leading-8 text-stone-400 sm:text-lg">
                        Experience the art of authentic pizza.
                        Fresh ingredients, irresistible flavors,
                        and handcrafted goodness in every single slice.
                    </p>

                    {/* CTA Buttons */}
                    <div className="mt-10 flex flex-wrap items-center gap-4">

                        <Link
                            href="/menu"
                            className="group inline-flex items-center gap-3 rounded-xl bg-gradient-to-r from-orange-500 to-red-600 px-7 py-4 text-sm font-bold text-white shadow-[0_10px_40px_rgba(234,88,12,0.25)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_15px_50px_rgba(234,88,12,0.4)]"
                        >
                            Explore Our Menu

                            <ArrowUpRight
                                size={19}
                                className="transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1"
                            />
                        </Link>

                        <Link
                            href="/#how-it-works"
                            className="group inline-flex items-center gap-2 rounded-xl border border-white/15 px-6 py-4 text-sm font-semibold text-stone-200 transition-all duration-300 hover:border-orange-400/50 hover:bg-white/5"
                        >
                            Discover More

                            <ArrowRight
                                size={17}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>
                    </div>

                    {/* Trust Indicators */}
                    <div className="mt-14 flex flex-wrap items-center gap-x-8 gap-y-5 border-t border-white/10 pt-8">

                        <div>
                            <div className="flex items-center gap-1.5">
                                <Star size={16} className="fill-orange-400 text-orange-400" />
                                <span className="text-lg font-extrabold">Premium</span>
                            </div>

                            <p className="mt-1 text-xs text-stone-500">
                                Quality Ingredients
                            </p>
                        </div>

                        <div className="h-10 w-px bg-white/10" />

                        <div>
                            <div className="flex items-center gap-1.5">
                                <Flame size={17} className="text-orange-400" />
                                <span className="text-lg font-extrabold">Fresh</span>
                            </div>

                            <p className="mt-1 text-xs text-stone-500">
                                Made To Order
                            </p>
                        </div>

                        <div className="h-10 w-px bg-white/10" />

                        <div>
                            <div className="flex items-center gap-1.5">
                                <Clock3 size={17} className="text-orange-400" />
                                <span className="text-lg font-extrabold">Fast</span>
                            </div>

                            <p className="mt-1 text-xs text-stone-500">
                                Delivery Experience
                            </p>
                        </div>
                    </div>
                </div>

                {/* RIGHT IMAGE */}
                <div className="relative mx-auto flex w-full max-w-[570px] items-center justify-center lg:ml-auto">

                    {/* Decorative Rings */}
                    <div className="absolute h-[420px] w-[420px] rounded-full border border-orange-300/10 sm:h-[520px] sm:w-[520px]" />

                    <div className="absolute h-[350px] w-[350px] rounded-full border border-dashed border-orange-300/15 sm:h-[440px] sm:w-[440px]" />

                    {/* Glow */}
                    <div className="absolute h-72 w-72 rounded-full bg-orange-500/20 blur-[100px] sm:h-96 sm:w-96" />

                    {/* Pizza Image */}
                    <div className="relative aspect-square w-full max-w-[520px] animate-[float_6s_ease-in-out_infinite]">

                        <Image
                            src="/images/pizza-hero.png"
                            alt="Freshly baked premium pepperoni pizza"
                            fill
                            priority
                            sizes="(max-width: 768px) 100vw, 50vw"
                            className="object-contain drop-shadow-[0_30px_45px_rgba(0,0,0,0.55)]"
                        />

                    </div>

                    {/* Floating Rating Card */}
                    <div className="absolute left-0 top-[16%] rounded-2xl border border-white/10 bg-[#29211d]/90 p-4 shadow-2xl backdrop-blur-xl sm:left-[-2%]">

                        <div className="flex items-center gap-2">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-400/15">
                                <Star
                                    size={18}
                                    className="fill-orange-400 text-orange-400"
                                />
                            </div>

                            <div>
                                <p className="text-sm font-bold">Great Taste</p>
                                <p className="text-[10px] text-stone-400">
                                    Made with passion
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Floating Fresh Card */}
                    <div className="absolute bottom-[13%] right-0 rounded-2xl border border-white/10 bg-[#29211d]/90 p-4 shadow-2xl backdrop-blur-xl sm:right-[-2%]">

                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-500/15">
                                <Flame size={21} className="text-orange-400" />
                            </div>

                            <div>
                                <p className="text-sm font-bold">
                                    Oven Fresh
                                </p>
                                <p className="text-[10px] text-stone-400">
                                    Every single order
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Small Decorative Label */}
                    <div className="absolute right-[5%] top-[5%] hidden rotate-12 sm:block">
                        <div className="flex h-20 w-20 items-center justify-center rounded-full border border-orange-400/30 bg-orange-500/10 text-center">
                            <span className="text-[10px] font-black uppercase leading-4 tracking-widest text-orange-300">
                                Taste
                                <br />
                                The
                                <br />
                                Difference
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Accent */}
            <div className="absolute bottom-0 left-0 h-px w-full bg-gradient-to-r from-transparent via-orange-500/50 to-transparent" />

            <style jsx>{`
                @keyframes float {
                    0%, 100% {
                        transform: translateY(0px);
                    }
                    50% {
                        transform: translateY(-14px);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    :global(.animate-\\[float_6s_ease-in-out_infinite\\]) {
                        animation: none;
                    }
                }
            `}</style>
        </section>
    );
}
