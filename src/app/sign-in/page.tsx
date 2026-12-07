"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    ArrowRight,
    Loader2,
    Truck,
    BadgeCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import { signIn, useSession } from "@/lib/auth-client";
import AuthVisual from "@/components/auth-visual";

const inputWrap =
    "group flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50/60 px-4 transition-all duration-200 hover:border-stone-300 focus-within:border-orange-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-500/10";
const inputIcon =
    "shrink-0 text-stone-400 transition-colors group-focus-within:text-orange-500";
const inputBase =
    "w-full bg-transparent py-3.5 text-sm font-medium text-stone-900 outline-none placeholder:font-normal placeholder:text-stone-400";
const labelCls = "text-[13px] font-semibold text-stone-700";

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
    const { refetch } = useSession();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // Redirect user according to role
    const redirectUser = async () => {
        const { data, error } = await refetch();

        if (error || !data?.user) {
            toast.error("Unable to load your account.");
            return;
        }

        const role = data.user.role;

        if (role === "admin") {
            router.push("/admin/dashboard");
        } else if (role === "vendor") {
            router.push("/vendor/dashboard");
        } else {
            router.push("/customer/dashboard");
        }

        router.refresh();
    };

    // Email and Password Login
    const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setLoading(true);

        try {
            const { error } = await signIn.email({
                email,
                password,
                callbackURL: "/",
            });

            if (error) {
                toast.error(error.message || "Invalid email or password.");
                return;
            }

            toast.success("Welcome back!");

            await redirectUser();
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
                callbackURL: "/",
            });
        } catch {
            toast.error("Google login failed. Please try again.");
        }
    };

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#FFF7EC] px-4 py-8 sm:py-12">
            {/* Ambient background */}
            <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-orange-300/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -left-32 h-[28rem] w-[28rem] rounded-full bg-red-300/25 blur-3xl" />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                    backgroundImage:
                        "radial-gradient(#f9731633 1px, transparent 1px)",
                    backgroundSize: "22px 22px",
                }}
            />

            <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_-20px_rgba(124,45,18,0.25)] ring-1 ring-orange-900/5 lg:min-h-[680px] lg:grid-cols-[1.05fr_1fr]">
                {/* Left - Form */}
                <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
                    <Link
                        href="/"
                        className="mb-10 inline-flex w-fit items-center gap-2.5"
                    >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 text-xl font-black text-white shadow-lg shadow-orange-500/30">
                            P
                        </span>
                        <span className="text-2xl font-black tracking-tight text-stone-900">
                            Pizza<span className="text-orange-500">Hub</span>
                        </span>
                    </Link>

                    <div className="mb-8">
                        <h1 className="text-3xl font-black tracking-tight text-stone-900 sm:text-[2.5rem] sm:leading-[1.1]">
                            Sign in to your account
                        </h1>
                        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-stone-500">
                            Login to order your favorite pizzas and manage your
                            account.
                        </p>
                    </div>

                    <form onSubmit={handleSignIn} className="space-y-5">
                        {/* Email */}
                        <div>
                            <label htmlFor="email" className={`${labelCls} mb-2 block`}>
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
                            <div className="mb-2 flex items-center justify-between">
                                <label htmlFor="password" className={labelCls}>
                                    Password
                                </label>
                                <Link
                                    href="/forgot-password"
                                    className="text-xs font-bold text-orange-600 underline-offset-4 transition hover:text-orange-700 hover:underline"
                                >
                                    Forgot password?
                                </Link>
                            </div>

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
                                    className="rounded-lg p-1.5 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500/40"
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

                        {/* Login Button */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative mt-1 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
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
                    </form>

                    {/* Divider */}
                    <div className="my-7 flex items-center gap-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-stone-200" />
                        <span className="text-xs font-medium text-stone-400">
                            or continue with
                        </span>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-stone-200" />
                    </div>

                    {/* Google Login */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white py-3.5 text-sm font-bold text-stone-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:bg-stone-50 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-300/40"
                    >
                        <GoogleLogo />
                        Continue with Google
                    </button>

                    <p className="mt-8 text-center text-sm text-stone-500">
                        Don&apos;t have an account?{" "}
                        <Link
                            href="/sign-up"
                            className="font-bold text-orange-600 underline-offset-4 transition hover:text-orange-700 hover:underline"
                        >
                            Create account
                        </Link>
                    </p>
                </section>

                {/* Right - Visual */}
                <AuthVisual
                    badge="Welcome to PizzaHub"
                    heading="Your favorite pizza is waiting for you."
                    text="Fresh ingredients, delicious flavors, and unforgettable moments. Sign in and enjoy the experience."
                    floatTitle="Your order is on its way"
                    floatSub="Arriving in about 25 min"
                    chips={[
                        { icon: Truck, title: "Track orders", sub: "Live status updates", tone: "bg-orange-500/90" },
                        { icon: BadgeCheck, title: "Local shops", sub: "Verified restaurants", tone: "bg-emerald-500/90" },
                    ]}
                />
            </div>
        </main>
    );
}