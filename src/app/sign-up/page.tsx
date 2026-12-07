"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    Eye,
    EyeOff,
    Mail,
    Lock,
    User,
    Store,
    ArrowRight,
    Check,
    Loader2,
    Clock,
    ShieldCheck,
} from "lucide-react";
import { toast } from "react-toastify";
import { signIn, signUp } from "@/lib/auth-client";
import AuthVisual from "@/components/auth-visual";

function GoogleLogo() {
    return (
        <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
        </svg>
    );
}

const ROLES = [
    {
        value: "customer" as const,
        label: "Customer",
        desc: "Order pizza you love",
        icon: User,
    },
    {
        value: "vendor" as const,
        label: "Vendor",
        desc: "Sell from your restaurant",
        icon: Store,
    },
];

const inputWrap =
    "group flex items-center gap-3 rounded-2xl border border-stone-200 bg-stone-50/60 px-4 transition-all duration-200 hover:border-stone-300 focus-within:border-orange-500 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-500/10";
const inputIcon =
    "shrink-0 text-stone-400 transition-colors group-focus-within:text-orange-500";
const inputBase =
    "w-full bg-transparent py-3.5 text-sm font-medium text-stone-900 outline-none placeholder:font-normal placeholder:text-stone-400";
const labelCls = "mb-2 block text-[13px] font-semibold text-stone-700";

export default function SignUpPage() {
    const router = useRouter();

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"customer" | "vendor">("customer");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);

    // UI only: password strength meter (does not affect validation)
    const strength = useMemo(() => {
        let s = 0;
        if (password.length >= 8) s++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) s++;
        if (/\d/.test(password)) s++;
        if (/[^A-Za-z0-9]/.test(password)) s++;
        return s;
    }, [password]);

    const strengthMeta = [
        { label: "Too short", color: "bg-stone-200", text: "text-stone-400" },
        { label: "Weak", color: "bg-red-500", text: "text-red-500" },
        { label: "Fair", color: "bg-amber-500", text: "text-amber-600" },
        { label: "Good", color: "bg-lime-500", text: "text-lime-600" },
        { label: "Strong", color: "bg-emerald-500", text: "text-emerald-600" },
    ][password.length === 0 ? 0 : Math.max(strength, 1)];

    // Email and Password Signup
    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (password.length < 8) {
            toast.error("Password must be at least 8 characters.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await signUp.email({
                name,
                email,
                password,
                role,
                callbackURL: "/",
            });

            if (error) {
                toast.error(error.message || "Signup failed.");
                return;
            }

            toast.success("Account created successfully!");
            router.push("/");
            router.refresh();
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    // Google Signup
    const handleGoogleSignup = async () => {
        try {
            await signIn.social({
                provider: "google",
                callbackURL: "/",
            });
        } catch {
            toast.error("Google signup failed. Please try again.");
        }
    };

    return (
        <main className="relative min-h-screen overflow-hidden bg-[#FFF7EC] px-4 py-8 sm:py-12">
            {/* Ambient background */}
            <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-orange-300/30 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-40 -right-32 h-[28rem] w-[28rem] rounded-full bg-red-300/25 blur-3xl" />
            <div
                className="pointer-events-none absolute inset-0 opacity-[0.35]"
                style={{
                    backgroundImage:
                        "radial-gradient(#f9731633 1px, transparent 1px)",
                    backgroundSize: "22px 22px",
                }}
            />

            <div className="relative mx-auto grid max-w-6xl overflow-hidden rounded-[32px] bg-white shadow-[0_30px_80px_-20px_rgba(124,45,18,0.25)] ring-1 ring-orange-900/5 lg:min-h-[720px] lg:grid-cols-[1.05fr_1fr]">
                {/* Left - Form */}
                <section className="flex flex-col justify-center px-6 py-10 sm:px-12 lg:px-14">
                    <Link
                        href="/"
                        className="mb-8 inline-flex w-fit items-center gap-2.5"
                    >
                        <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-red-500 text-xl font-black text-white shadow-lg shadow-orange-500/30">
                            P
                        </span>
                        <span className="text-2xl font-black tracking-tight text-stone-900">
                            Pizza<span className="text-orange-500">Hub</span>
                        </span>
                    </Link>

                    <div className="mb-7">
                        <h1 className="text-3xl font-black tracking-tight text-stone-900 sm:text-[2.5rem] sm:leading-[1.1]">
                            Create your account
                        </h1>
                        <p className="mt-3 max-w-md text-[15px] leading-relaxed text-stone-500">
                            Discover delicious pizzas or grow your pizza business
                            with us.
                        </p>
                    </div>

                    {/* Role Selection */}
                    <div className="mb-6">
                        <span className={labelCls}>I want to join as</span>
                        <div
                            role="radiogroup"
                            aria-label="Account role"
                            className="grid grid-cols-2 gap-3"
                        >
                            {ROLES.map(({ value, label, desc, icon: Icon }) => {
                                const active = role === value;
                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        role="radio"
                                        aria-checked={active}
                                        onClick={() => setRole(value)}
                                        className={`relative flex flex-col items-start gap-2.5 rounded-2xl border-2 p-4 text-left transition-all duration-200 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/20 ${active
                                            ? "border-orange-500 bg-gradient-to-br from-orange-50 to-amber-50 shadow-md shadow-orange-500/10"
                                            : "border-stone-200 bg-white hover:border-orange-300 hover:bg-orange-50/40"
                                            }`}
                                    >
                                        <span
                                            className={`flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${active
                                                ? "bg-orange-500 text-white"
                                                : "bg-stone-100 text-stone-500"
                                                }`}
                                        >
                                            <Icon size={19} />
                                        </span>
                                        <span>
                                            <span
                                                className={`block text-sm font-bold ${active
                                                    ? "text-orange-700"
                                                    : "text-stone-800"
                                                    }`}
                                            >
                                                {label}
                                            </span>
                                            <span className="mt-0.5 block text-xs text-stone-500">
                                                {desc}
                                            </span>
                                        </span>
                                        <span
                                            className={`absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full transition-all duration-200 ${active
                                                ? "scale-100 bg-orange-500 text-white"
                                                : "scale-75 border border-stone-300 bg-white text-transparent"
                                                }`}
                                        >
                                            <Check size={12} strokeWidth={3.5} />
                                        </span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <form onSubmit={handleSignup} className="space-y-4">
                        {/* Name */}
                        <div>
                            <label htmlFor="name" className={labelCls}>
                                Full Name
                            </label>
                            <div className={inputWrap}>
                                <User size={18} className={inputIcon} />
                                <input
                                    id="name"
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder="Enter your full name"
                                    required
                                    autoComplete="name"
                                    className={inputBase}
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className={labelCls}>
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
                            <label htmlFor="password" className={labelCls}>
                                Password
                            </label>
                            <div className={inputWrap}>
                                <Lock size={18} className={inputIcon} />
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="At least 8 characters"
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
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

                            {/* Strength meter */}
                            <div className="mt-2.5 flex items-center gap-3">
                                <div className="flex flex-1 gap-1.5">
                                    {[1, 2, 3, 4].map((i) => (
                                        <span
                                            key={i}
                                            className={`h-1.5 flex-1 rounded-full transition-colors duration-300 ${password.length > 0 &&
                                                i <= Math.max(strength, 1)
                                                ? strengthMeta.color
                                                : "bg-stone-200"
                                                }`}
                                        />
                                    ))}
                                </div>
                                <span
                                    className={`w-16 text-right text-xs font-semibold ${strengthMeta.text}`}
                                >
                                    {password.length === 0
                                        ? ""
                                        : strengthMeta.label}
                                </span>
                            </div>
                        </div>

                        {/* Submit */}
                        <button
                            type="submit"
                            disabled={loading}
                            className="group relative mt-2 flex w-full items-center justify-center gap-2 overflow-hidden rounded-2xl bg-gradient-to-r from-orange-500 to-red-500 py-4 text-sm font-bold text-white shadow-lg shadow-orange-500/30 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/40 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-500/30 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                        >
                            {loading ? (
                                <>
                                    <Loader2 size={18} className="animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                <>
                                    Create Account
                                    <ArrowRight
                                        size={18}
                                        className="transition-transform group-hover:translate-x-1"
                                    />
                                </>
                            )}
                        </button>
                    </form>

                    {/* Divider */}
                    <div className="my-6 flex items-center gap-4">
                        <div className="h-px flex-1 bg-gradient-to-r from-transparent to-stone-200" />
                        <span className="text-xs font-medium text-stone-400">
                            or continue with
                        </span>
                        <div className="h-px flex-1 bg-gradient-to-l from-transparent to-stone-200" />
                    </div>

                    {/* Google */}
                    <button
                        type="button"
                        onClick={handleGoogleSignup}
                        className="flex w-full items-center justify-center gap-3 rounded-2xl border border-stone-200 bg-white py-3.5 text-sm font-bold text-stone-700 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300 hover:bg-stone-50 hover:shadow-md focus:outline-none focus-visible:ring-4 focus-visible:ring-stone-300/40"
                    >
                        <GoogleLogo />
                        Continue with Google
                    </button>

                    <p className="mt-7 text-center text-sm text-stone-500">
                        Already have an account?{" "}
                        <Link
                            href="/sign-in"
                            className="font-bold text-orange-600 underline-offset-4 transition hover:text-orange-700 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </section>

                {/* Right - Visual */}
                <AuthVisual
                    badge="Fresh. Hot. Delicious."
                    heading="Good food brings people together."
                    text="Your next favorite pizza is just a few clicks away. Join PizzaHub today."
                    floatTitle="4.9 average rating"
                    floatSub="Loved by pizza fans"
                    chips={[
                        { icon: Clock, title: "Fast delivery", sub: "Hot to your door", tone: "bg-orange-500/90" },
                        { icon: ShieldCheck, title: "Secure signup", sub: "Your data is safe", tone: "bg-emerald-500/90" },
                    ]}
                />
            </div>
        </main>
    );
}