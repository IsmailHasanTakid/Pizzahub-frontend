"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    ArrowRight,
    Loader2,
    BadgeCheck,
} from "lucide-react";
import { toast } from "react-toastify";

import { roleHome } from "@/lib/roleHome";
import { signIn, useSession } from "@/lib/auth-client";

const inputWrap =
    "group flex items-center gap-3 rounded-xl border border-slate-200/80 bg-slate-100/80 px-4 transition-all duration-200 hover:border-slate-300 focus-within:border-sky-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-400/10";

const inputIcon =
    "shrink-0 text-slate-400 transition-colors group-focus-within:text-sky-500";

const inputBase =
    "w-full bg-transparent py-3.5 text-sm font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400";
function GoogleLogo() {
    return (
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path
                fill="#EA4335"
                d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
            />
            <path
                fill="#4285F4"
                d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"
            />
            <path
                fill="#FBBC05"
                d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"
            />
            <path
                fill="#34A853"
                d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"
            />
        </svg>
    );
}

export default function SignInPage() {
    const router = useRouter();
    const { data: session, isPending, refetch } = useSession();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // A logged-in user has no business on this page
    useEffect(() => {
        if (!isPending && session?.user) {
            router.replace(roleHome((session.user as { role?: string }).role));
        }
    }, [isPending, session, router]);
    // Email and Password Login
    const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setLoading(true);

        try {
            const { data, error } = await signIn.email({ email, password });

            if (error) {
                toast.error(error.message || "Invalid email or password.");
                return;
            }

            await refetch();

            const role = (data?.user as { role?: string } | undefined)?.role;

            toast.success("Welcome back!");
            router.replace(roleHome(role));
            router.refresh();
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Google Login
    const handleGoogleLogin = async () => {
        try {
            await signIn.social({
                provider: "google",
                callbackURL: "/auth/redirect",
            });
        } catch {
            toast.error("Google login failed. Please try again.");
        }
    };


    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-white px-4 py-8 sm:py-12">

            {/* Background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-32 -top-32 h-96 w-96 rounded-full bg-sky-300/40 blur-[100px]" />

                <div className="absolute -right-32 top-20 h-96 w-96 rounded-full bg-cyan-200/50 blur-[100px]" />

                <div className="absolute -bottom-40 left-1/4 h-96 w-96 rounded-full bg-white/90 blur-[100px]" />

                <div className="absolute -bottom-20 -left-20 h-64 w-[500px] rounded-full bg-white/70 blur-3xl" />

                <div className="absolute -bottom-28 right-[-100px] h-72 w-[550px] rounded-full bg-white/80 blur-3xl" />

                <div className="absolute left-1/2 top-1/2 h-[650px] w-[650px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />
            </div>

            {/* Main Card */}
            <div className="relative z-10 mx-auto w-full max-w-5xl">

                <div className="overflow-hidden rounded-[30px] border border-white/70 bg-white/65 shadow-[0_25px_80px_-20px_rgba(15,75,110,0.20)] backdrop-blur-2xl">

                    <form onSubmit={handleSignIn}>

                        <div className="grid lg:grid-cols-[1.2fr_0.8fr]">

                            {/* LEFT SIDE - LOGIN FIELDS */}
                            <section className="px-5 py-9 sm:px-9 sm:py-12 lg:px-10">

                                {/* Logo */}
                                <Link
                                    href="/"
                                    className="mb-10 inline-flex items-center gap-2.5"
                                >
                                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-500 text-xl font-black text-white shadow-lg shadow-sky-500/25">
                                        P
                                    </span>

                                    <span className="text-xl font-black tracking-tight text-slate-900">
                                        Pizza<span className="text-sky-500">Hub</span>
                                    </span>
                                </Link>

                                {/* Heading */}
                                <div className="mb-9">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                                        Sign in to your account
                                    </h1>

                                    <p className="mt-3 max-w-md text-sm leading-relaxed text-slate-500">
                                        Welcome back! Login to order your favorite pizzas and manage your account.
                                    </p>
                                </div>

                                <div className="space-y-6">

                                    {/* Email */}
                                    <div>
                                        <label
                                            htmlFor="email"
                                            className="mb-2 block text-[13px] font-semibold text-slate-700"
                                        >
                                            Email Address
                                        </label>

                                        <div className={inputWrap}>
                                            <Mail size={18} className={inputIcon} />

                                            <input
                                                id="email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                placeholder="you@example.com"
                                                required
                                                autoComplete="email"
                                                className={inputBase}
                                            />
                                        </div>
                                    </div>

                                    {/* Password */}
                                    <div>
                                        <label
                                            htmlFor="password"
                                            className="mb-2 block text-[13px] font-semibold text-slate-700"
                                        >
                                            Password
                                        </label>

                                        <div className={inputWrap}>
                                            <Lock size={18} className={inputIcon} />

                                            <input
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="Enter your password"
                                                required
                                                autoComplete="current-password"
                                                className={inputBase}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword(!showPassword)}
                                                className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/40"
                                                aria-label={
                                                    showPassword
                                                        ? "Hide password"
                                                        : "Show password"
                                                }
                                            >
                                                {showPassword ? (
                                                    <EyeOff size={18} />
                                                ) : (
                                                    <Eye size={18} />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Forgot Password */}
                                    <div className="flex justify-end">
                                        <Link
                                            href="/forgot-password"
                                            className="text-xs font-bold text-sky-700 transition hover:text-sky-900 hover:underline"
                                        >
                                            Forgot password?
                                        </Link>
                                    </div>

                                </div>
                            </section>

                            {/* RIGHT SIDE - LOGIN ACTIONS */}
                            <aside className="relative flex flex-col justify-center border-t border-slate-200/70 bg-white/35 px-5 py-9 sm:px-9 lg:border-l lg:border-t-0 lg:px-8">

                                <div className="mx-auto w-full max-w-sm">

                                    {/* Welcome Icon */}
                                    <div className="mb-6 flex justify-center">
                                        <div className="flex h-[72px] w-[72px] items-center justify-center rounded-[24px] border border-white bg-white/80 text-slate-800 shadow-[0_8px_25px_rgba(15,23,42,0.10)]">
                                            <ArrowRight size={32} strokeWidth={2} />
                                        </div>
                                    </div>

                                    {/* Welcome Heading */}
                                    <div className="mb-8 text-center">
                                        <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
                                            Welcome Back!
                                        </h2>

                                        <p className="mt-2 text-sm leading-relaxed text-slate-500">
                                            Sign in to continue your PizzaHub experience.
                                        </p>
                                    </div>

                                    {/* Sign In Button */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 py-4 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-black hover:to-slate-900 hover:shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Signing In...
                                            </>
                                        ) : (
                                            <>
                                                Sign In
                                                <ArrowRight
                                                    size={18}
                                                    className="transition-transform group-hover:translate-x-1"
                                                />
                                            </>
                                        )}
                                    </button>

                                    {/* Divider */}
                                    <div className="my-7 flex items-center gap-3">
                                        <div className="h-px flex-1 bg-slate-200" />

                                        <span className="text-xs font-medium text-slate-400">
                                            OR
                                        </span>

                                        <div className="h-px flex-1 bg-slate-200" />
                                    </div>

                                    {/* Google Login */}
                                    <button
                                        type="button"
                                        onClick={handleGoogleLogin}
                                        className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white/80 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-sky-300/30"
                                    >
                                        <GoogleLogo />
                                        Continue with Google
                                    </button>

                                    {/* Create Account */}
                                    <div className="mt-9 rounded-2xl border border-slate-200/80 bg-white/60 p-5 text-center">

                                        <p className="text-sm text-slate-500">
                                            Don't have an account?
                                        </p>

                                        <Link
                                            href="/sign-up"
                                            className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-sky-700 transition hover:text-sky-900 hover:underline"
                                        >
                                            Create your account
                                            <ArrowRight size={15} />
                                        </Link>

                                    </div>

                                    {/* Security Note */}
                                    <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
                                        <BadgeCheck size={15} />
                                        Secure login powered by PizzaHub.
                                    </div>

                                </div>
                            </aside>

                        </div>
                    </form>
                </div>

                {/* Footer */}
                <p className="mt-5 text-center text-xs font-medium text-slate-500/80">
                    © {new Date().getFullYear()} PizzaHub. All rights reserved.
                </p>

            </div>
        </main>
    );

}
