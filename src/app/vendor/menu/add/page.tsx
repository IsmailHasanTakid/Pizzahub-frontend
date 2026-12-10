
"use client";

import { useRouter } from "next/navigation";
import { ArrowLeft, ChefHat, Plus, Sparkles } from "lucide-react";
import MenuItemForm from "@/components/vendor/MenuItemForm";

export default function AddMenuItemPage() {
    const router = useRouter();

    return (
        <div className="relative min-h-screen w-full min-w-0 overflow-hidden bg-[#faf9f7] px-3 py-5 sm:px-6 sm:py-6 lg:px-8">

            {/* Background Decorations */}
            <div className="pointer-events-none absolute -right-20 -top-10 h-60 w-60 rounded-full bg-orange-200/30 blur-[90px] sm:right-0 sm:top-0 sm:h-80 sm:w-80 sm:blur-[100px]" />

            <div className="pointer-events-none absolute -bottom-10 -left-20 h-56 w-56 rounded-full bg-amber-100/40 blur-[90px] sm:bottom-20 sm:left-0 sm:h-72 sm:w-72 sm:blur-[100px]" />

            <div className="relative z-10 w-full min-w-0">

                {/* Back Navigation */}
                <button
                    onClick={() => router.push("/vendor/menu")}
                    className="group mb-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-semibold text-stone-600 shadow-sm transition-all hover:border-orange-200 hover:bg-orange-50 hover:text-orange-600 sm:mb-6 sm:text-sm"
                >
                    <ArrowLeft
                        size={16}
                        className="transition-transform group-hover:-translate-x-1"
                    />
                    Back to Menu
                </button>

                {/* Hero Section */}
                <section className="relative mb-6 overflow-hidden rounded-2xl bg-gradient-to-br from-[#171717] via-[#29201b] to-[#572b16] p-5 shadow-[0_20px_60px_-20px_rgba(120,53,15,0.35)] sm:mb-8 sm:rounded-3xl sm:p-8 lg:rounded-[28px] lg:p-10">

                    {/* Decorative Shapes */}
                    <div className="pointer-events-none absolute -right-16 -top-24 h-56 w-56 rounded-full border-[28px] border-white/[0.04] sm:h-72 sm:w-72 sm:border-[35px]" />

                    <div className="pointer-events-none absolute -bottom-28 right-10 h-56 w-56 rounded-full bg-orange-500/10 blur-3xl sm:right-40 sm:h-64 sm:w-64" />

                    <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center md:gap-8">

                        <div className="min-w-0 max-w-2xl">

                            <div className="mb-4 inline-flex max-w-full items-center gap-2 rounded-full border border-orange-400/20 bg-orange-400/10 px-3 py-2 text-[9px] font-extrabold uppercase tracking-[0.16em] text-orange-300 sm:mb-5 sm:px-3.5 sm:text-[10px] sm:tracking-[0.2em]">
                                <Sparkles size={13} className="shrink-0" />
                                Menu Management
                            </div>

                            <h1 className="text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                                Create Something
                                <span className="mt-1 block bg-gradient-to-r from-orange-300 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                                    Delicious.
                                </span>
                            </h1>

                            <p className="mt-4 max-w-lg text-xs leading-6 text-stone-300 sm:text-sm sm:leading-7 md:text-base">
                                Add a new item to your menu. Share its details,
                                upload beautiful images, and make it available
                                for your customers.
                            </p>

                            <div className="mt-6 flex flex-col gap-3 min-[420px]:flex-row sm:mt-7">

                                <div className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-2.5 text-xs font-semibold text-stone-200 backdrop-blur-md min-[420px]:justify-start">
                                    <ChefHat size={15} className="shrink-0 text-orange-400" />
                                    Your Kitchen
                                </div>

                                <div className="flex min-h-10 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.07] px-4 py-2.5 text-xs font-semibold text-stone-200 backdrop-blur-md min-[420px]:justify-start">
                                    <Plus size={15} className="shrink-0 text-orange-400" />
                                    New Menu Item
                                </div>
                            </div>
                        </div>

                        {/* Hero Icon */}
                        <div className="mx-auto flex shrink-0 md:mx-0">

                            <div className="relative flex h-28 w-28 items-center justify-center rounded-3xl border border-white/10 bg-white/[0.06] shadow-2xl backdrop-blur-xl sm:h-36 sm:w-36 sm:rounded-[32px] lg:h-44 lg:w-44">

                                <div className="absolute inset-2.5 rounded-2xl border border-orange-400/10 sm:inset-3 sm:rounded-[25px]" />

                                <ChefHat
                                    size={58}
                                    strokeWidth={1.2}
                                    className="text-orange-300 drop-shadow-[0_0_25px_rgba(251,146,60,0.35)] sm:h-[76px] sm:w-[76px]"
                                />

                                <div className="absolute -right-2 -top-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg shadow-orange-900/30 sm:h-11 sm:w-11 sm:rounded-2xl">
                                    <Plus size={20} />
                                </div>
                            </div>
                        </div>

                    </div>
                </section>

                {/* Form Section */}
                <div className="grid w-full min-w-0 grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1fr)_280px] xl:gap-6">

                    {/* Main Form */}
                    <div className="min-w-0 overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-[0_12px_40px_-20px_rgba(0,0,0,0.16)] sm:rounded-[26px]">

                        <div className="border-b border-stone-100 bg-gradient-to-r from-orange-50/80 via-white to-white px-4 py-5 sm:px-8 sm:py-6">

                            <div className="flex items-center gap-3">

                                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-orange-100 text-orange-600 sm:h-11 sm:w-11 sm:rounded-2xl">
                                    <Plus size={21} strokeWidth={2.5} />
                                </div>

                                <div className="min-w-0">
                                    <h2 className="text-base font-extrabold tracking-tight text-stone-900 sm:text-lg">
                                        Menu Item Details
                                    </h2>

                                    <p className="mt-1 text-[11px] text-stone-500 sm:text-xs">
                                        Complete the information below.
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="min-w-0 p-4 sm:p-8 lg:p-9">
                            <MenuItemForm
                                onSuccess={() => router.push("/vendor/menu")}
                                onCancel={() => router.push("/vendor/menu")}
                            />
                        </div>
                    </div>

                    {/* Helpful Side Panel */}
                    <aside className="flex min-w-0 flex-col gap-4 sm:gap-5">

                        {/* Tips Card */}
                        <div className="rounded-2xl border border-orange-100 bg-gradient-to-br from-orange-50 to-amber-50 p-5 sm:rounded-[24px] sm:p-6">

                            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-orange-600 shadow-sm sm:h-12 sm:w-12 sm:rounded-2xl">
                                <Sparkles size={22} />
                            </div>

                            <h3 className="text-base font-extrabold text-stone-900">
                                Make It Special
                            </h3>

                            <p className="mt-2 text-xs leading-6 text-stone-600 sm:text-sm">
                                A great menu item starts with clear details
                                and an attractive presentation.
                            </p>

                            <div className="mt-5 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 xl:grid-cols-1">

                                {[
                                    "Use a clear item name",
                                    "Add an attractive description",
                                    "Upload a high-quality image",
                                    "Set the correct price",
                                ].map((tip, index) => (
                                    <div
                                        key={index}
                                        className="flex min-w-0 items-start gap-2.5"
                                    >
                                        <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500 text-[10px] font-bold text-white">
                                            {index + 1}
                                        </span>

                                        <p className="text-xs font-medium leading-5 text-stone-700">
                                            {tip}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Workspace Information */}
                        <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:rounded-[24px] sm:p-6">

                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 shrink-0 rounded-full bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.5)]" />

                                <h3 className="text-sm font-extrabold text-stone-900">
                                    Vendor Workspace
                                </h3>
                            </div>

                            <p className="mt-3 text-xs leading-6 text-stone-500">
                                Your new menu item will be managed from your
                                vendor workspace after successful creation.
                            </p>
                        </div>
                    </aside>
                </div>
            </div>
        </div>
    );
}
