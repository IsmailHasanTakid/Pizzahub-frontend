
import Link from "next/link";
import {
    ArrowLeft,
    CreditCard,
    ShieldCheck,
    XCircle,
} from "lucide-react";

export default function PaymentCancelPage() {
    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f8faf9] px-4 py-12">
            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-80 w-80 rounded-full bg-stone-200/40 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-32 -right-32 h-80 w-80 rounded-full bg-amber-100/40 blur-3xl" />

            <div className="relative w-full max-w-lg">
                {/* Brand */}
                <div className="mb-8 text-center">
                    <h2 className="text-2xl font-black tracking-tight text-stone-900">
                        PIZZA<span className="text-green-600">HUB</span>
                    </h2>
                </div>

                {/* Card */}
                <div className="rounded-[2rem] border border-stone-200 bg-white px-6 py-10 text-center shadow-[0_20px_60px_-20px_rgba(0,0,0,0.12)] sm:px-12">
                    <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50 text-amber-600">
                        <XCircle size={45} strokeWidth={1.7} />
                    </div>

                    <span className="inline-flex items-center gap-2 rounded-full bg-amber-50 px-4 py-2 text-xs font-bold uppercase tracking-wider text-amber-700">
                        Payment Cancelled
                    </span>

                    <h1 className="mt-5 text-3xl font-black tracking-tight text-stone-900 sm:text-4xl">
                        No Worries!
                    </h1>

                    <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-stone-500">
                        Your payment was cancelled before completion.
                        No charge was made. You can return and upgrade
                        to Premium whenever you're ready.
                    </p>

                    {/* Information */}
                    <div className="mt-8 rounded-2xl border border-stone-100 bg-stone-50 p-4 text-left">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-stone-600 shadow-sm">
                                <CreditCard size={20} />
                            </div>

                            <div>
                                <p className="text-sm font-bold text-stone-800">
                                    No payment completed
                                </p>
                                <p className="mt-1 text-xs text-stone-500">
                                    Your current subscription remains unchanged.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Actions */}
                    <Link
                        href="/vendor/subscription"
                        className="group mt-8 flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-6 py-4 text-sm font-bold text-white shadow-lg shadow-green-600/20 transition hover:-translate-y-0.5 hover:bg-green-700"
                    >
                        Try Again
                        <ArrowLeft
                            size={18}
                            className="transition-transform group-hover:-translate-x-1"
                        />
                    </Link>

                    <Link
                        href="/vendor/dashboard"
                        className="mt-4 inline-flex items-center justify-center text-sm font-semibold text-stone-500 transition hover:text-stone-900"
                    >
                        Back to Dashboard
                    </Link>
                </div>

                {/* Footer */}
                <p className="mt-7 text-center text-xs text-stone-400">
                    <ShieldCheck size={13} className="mr-1 inline-block" />
                    Secure payment experience powered by Stripe
                </p>
            </div>
        </main>
    );
}
