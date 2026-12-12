"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
    ArrowRight,
    Building2,
    Camera,
    Check,
    Clock,
    Eye,
    EyeOff,
    Loader2,
    Lock,
    Mail,
    ShieldCheck,
    Store,
    Trash2,
    User,
} from "lucide-react";
import { toast } from "react-toastify";

import { signIn, signUp, useSession } from "@/lib/auth-client";
import { roleHome } from "@/lib/roleHome";
import { uploadToImgBB } from "@/lib/uploadImage";

const MAX_IMAGE_MB = 5;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const ROLES = [
    { value: "customer" as const, label: "Customer", desc: "Order pizza you love", icon: User },
    { value: "vendor" as const, label: "Vendor", desc: "Sell from your restaurant", icon: Store },
];

const STRENGTH = [
    { label: "", color: "bg-stone-200", text: "text-stone-400" },
    { label: "Weak", color: "bg-red-500", text: "text-red-500" },
    { label: "Fair", color: "bg-amber-500", text: "text-amber-600" },
    { label: "Good", color: "bg-lime-500", text: "text-lime-600" },
    { label: "Strong", color: "bg-emerald-500", text: "text-emerald-600" },
];



const inputWrap =
    "group flex items-center gap-2.5 rounded-xl border border-slate-200/80 bg-slate-100/80 px-3 transition-all duration-200 hover:border-slate-300 focus-within:border-sky-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-sky-400/10";


const inputIcon =
    "shrink-0 text-slate-400 transition-colors group-focus-within:text-sky-500";


const inputBase =
    "w-full bg-transparent py-2.5 text-[13px] font-medium text-slate-800 outline-none placeholder:font-normal placeholder:text-slate-400";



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

function Field({
    id,
    label,
    optional,
    children,
}: {
    id: string;
    label: string;
    optional?: boolean;
    children: ReactNode;
}) {
    return (
        <div>
            <label htmlFor={id} className="mb-2 flex items-center justify-between text-[13px] font-semibold text-stone-700">
                {label}
                {optional && (
                    <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-stone-400">
                        Optional
                    </span>
                )}
            </label>
            {children}
        </div>
    );
}

export default function SignUpPage() {
    const router = useRouter();
    const { data: session, isPending, refetch } = useSession();
    const fileRef = useRef<HTMLInputElement>(null);

    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [role, setRole] = useState<"customer" | "vendor">("customer");
    const [businessName, setBusinessName] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [imageFile, setImageFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [dragOver, setDragOver] = useState(false);

    const [stage, setStage] = useState<"idle" | "uploading" | "creating">("idle");
    const loading = stage !== "idle";

    useEffect(() => {
        if (!isPending && session?.user) {
            router.replace(roleHome((session.user as { role?: string }).role));
        }
    }, [isPending, session, router]);

    useEffect(() => {
        if (!imageFile) {
            setPreview("");
            return;
        }
        const url = URL.createObjectURL(imageFile);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    const rules = useMemo(
        () => [
            { label: "6+ characters", ok: password.length >= 6 },
            { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
            { label: "Lowercase letter", ok: /[a-z]/.test(password) },
        ],
        [password]
    );

    const allRulesOk = rules.every((r) => r.ok);

    const strength = useMemo(() => {
        if (!password) return 0;
        let s = rules.filter((r) => r.ok).length;
        if (password.length >= 10 && /\d|[^A-Za-z0-9]/.test(password)) s++;
        return Math.max(1, Math.min(s, 4));
    }, [password, rules]);

    const pickFile = (file?: File | null) => {
        if (!file) return;

        if (!IMAGE_TYPES.includes(file.type)) {
            toast.error("Only JPG, PNG or WEBP images are allowed.");
            return;
        }
        if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
            toast.error(`Image must be smaller than ${MAX_IMAGE_MB}MB.`);
            return;
        }
        setImageFile(file);
    };

    const removeImage = () => {
        setImageFile(null);
        if (fileRef.current) fileRef.current.value = "";
    };

    const handleSignup = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!allRulesOk) {
            toast.error("Password needs 6+ characters with one uppercase and one lowercase letter.");
            return;
        }

        if (role === "vendor" && businessName.trim().length < 2) {
            toast.error("Please enter your restaurant name.");
            return;
        }

        try {
            let imageUrl: string | undefined;

            if (imageFile) {
                setStage("uploading");
                try {
                    imageUrl = await uploadToImgBB(imageFile);
                } catch (err) {
                    toast.error(
                        `${err instanceof Error ? err.message : "Image upload failed."} Remove the photo to continue without it.`
                    );
                    return;
                }
            }
            setStage("creating");

            const { data, error } = await signUp.email({
                name: name.trim(),
                email: email.trim(),
                password,
                role,
                ...(imageUrl ? { image: imageUrl } : {}),
                ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
            });

            if (error) {
                toast.error(error.message || "Signup failed.");
                return;
            }

            await refetch();

            const createdRole = (data?.user as { role?: string } | undefined)?.role ?? role;

            toast.success("Account created successfully!");
            router.replace(roleHome(createdRole));
            router.refresh();
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setStage("idle");
        }
    };

    const handleGoogleSignup = async () => {
        if (role === "vendor" && businessName.trim().length < 2) {
            toast.error("Please enter your restaurant name.");
            return;
        }

        try {
            await signIn.social({
                provider: "google",
                callbackURL: "/auth/redirect",
                // Sent along with the Google redirect, read again on the server
                additionalData: {
                    role,
                    ...(role === "vendor" ? { businessName: businessName.trim() } : {}),
                },
            });
        } catch {
            toast.error("Google signup failed. Please try again.");
        }
    };

    const meta = STRENGTH[strength];
    const initial = name.trim().charAt(0).toUpperCase();




    return (
        <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-b from-sky-200 via-sky-100 to-white px-3 py-4 sm:px-4 sm:py-6">

            {/* Background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-32 -top-32 h-80 w-80 rounded-full bg-sky-300/40 blur-[90px]" />
                <div className="absolute -right-32 top-10 h-80 w-80 rounded-full bg-cyan-200/50 blur-[90px]" />
                <div className="absolute -bottom-40 left-1/4 h-80 w-80 rounded-full bg-white/90 blur-[90px]" />
                <div className="absolute -bottom-20 -left-20 h-64 w-[450px] rounded-full bg-white/70 blur-3xl" />
                <div className="absolute -bottom-28 right-[-100px] h-64 w-[480px] rounded-full bg-white/80 blur-3xl" />
                <div className="absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40" />
            </div>

            {/* Main Card */}
            <div className="relative z-10 mx-auto w-full max-w-5xl">

                <div className="overflow-hidden rounded-[24px] border border-white/70 bg-white/65 shadow-[0_25px_80px_-20px_rgba(15,75,110,0.20)] backdrop-blur-2xl">

                    <form onSubmit={handleSignup}>
                        <div className="grid lg:grid-cols-[1.2fr_0.8fr]">

                            {/* LEFT SIDE - INPUT FIELDS */}
                            <section className="px-4 py-5 sm:px-7 sm:py-6 lg:px-8 lg:py-6">

                                {/* Logo */}
                                <Link href="/" className="mb-4 inline-flex items-center gap-2">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-sky-400 to-cyan-500 text-lg font-black text-white shadow-lg shadow-sky-500/25">
                                        P
                                    </span>
                                    <span className="text-xl font-black tracking-tight text-slate-900">
                                        Pizza<span className="text-sky-500">Hub</span>
                                    </span>
                                </Link>

                                {/* Heading */}
                                <div className="mb-4">
                                    <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-[27px]">
                                        Create your account
                                    </h1>
                                    <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                        Join PizzaHub and enjoy delicious pizzas.
                                    </p>
                                </div>

                                <div className="space-y-3">

                                    {/* Profile Photo */}
                                    <div
                                        onDragOver={(e) => {
                                            e.preventDefault();
                                            setDragOver(true);
                                        }}
                                        onDragLeave={() => setDragOver(false)}
                                        onDrop={(e) => {
                                            e.preventDefault();
                                            setDragOver(false);
                                            pickFile(e.dataTransfer.files?.[0]);
                                        }}
                                        className={`flex items-center gap-3 rounded-xl border-2 border-dashed p-2.5 transition-all ${dragOver
                                            ? "border-sky-500 bg-sky-50"
                                            : "border-slate-200 bg-slate-50/70 hover:border-sky-300"
                                            }`}
                                    >
                                        <button
                                            type="button"
                                            onClick={() => fileRef.current?.click()}
                                            aria-label="Choose profile photo"
                                            className="group relative h-14 w-14 shrink-0 rounded-full bg-gradient-to-br from-sky-400 to-cyan-500 p-[3px] shadow-md"
                                        >
                                            <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                                                {preview ? (
                                                    // eslint-disable-next-line @next/next/no-img-element
                                                    <img
                                                        src={preview}
                                                        alt="Profile preview"
                                                        className="h-full w-full object-cover"
                                                    />
                                                ) : initial ? (
                                                    <span className="text-xl font-black text-sky-600">
                                                        {initial}
                                                    </span>
                                                ) : (
                                                    <User size={22} className="text-slate-300" />
                                                )}
                                            </span>

                                            <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-white">
                                                <Camera size={11} />
                                            </span>
                                        </button>

                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-bold text-slate-800">
                                                Profile Photo
                                                <span className="ml-2 text-[9px] font-semibold uppercase text-slate-400">
                                                    Optional
                                                </span>
                                            </p>

                                            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                                                {imageFile
                                                    ? `${imageFile.name} · ${(imageFile.size / 1024).toFixed(0)} KB`
                                                    : `JPG, PNG or WEBP. Up to ${MAX_IMAGE_MB}MB.`}
                                            </p>

                                            {imageFile && (
                                                <button
                                                    type="button"
                                                    onClick={removeImage}
                                                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-red-500"
                                                >
                                                    <Trash2 size={11} />
                                                    Remove photo
                                                </button>
                                            )}
                                        </div>

                                        <input
                                            ref={fileRef}
                                            type="file"
                                            accept={IMAGE_TYPES.join(",")}
                                            className="hidden"
                                            onChange={(e) => pickFile(e.target.files?.[0])}
                                        />
                                    </div>

                                    {/* Role Selection */}
                                    <div>
                                        <span className="mb-1.5 block text-xs font-semibold text-slate-700">
                                            I want to join as
                                        </span>

                                        <div
                                            role="radiogroup"
                                            aria-label="Account role"
                                            className="grid grid-cols-2 gap-2"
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
                                                        className={`relative flex items-center gap-2.5 rounded-xl border-2 p-2.5 text-left transition-all ${active
                                                            ? "border-sky-500 bg-sky-50 shadow-sm"
                                                            : "border-slate-200 bg-white/70 hover:border-sky-300"
                                                            }`}
                                                    >
                                                        <span
                                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${active
                                                                ? "bg-sky-500 text-white"
                                                                : "bg-slate-100 text-slate-500"
                                                                }`}
                                                        >
                                                            <Icon size={15} />
                                                        </span>

                                                        <span className="min-w-0">
                                                            <span className={`block text-xs font-bold ${active ? "text-sky-700" : "text-slate-800"
                                                                }`}>
                                                                {label}
                                                            </span>
                                                            <span className="block text-[9px] text-slate-500">
                                                                {desc}
                                                            </span>
                                                        </span>

                                                        <span className={`absolute right-2 top-2 flex h-3.5 w-3.5 items-center justify-center rounded-full ${active
                                                            ? "bg-sky-500 text-white"
                                                            : "border border-slate-300 bg-white text-transparent"
                                                            }`}>
                                                            <Check size={9} />
                                                        </span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    {/* Full Name */}
                                    <Field id="name" label="Full Name">
                                        <div className={inputWrap}>
                                            <User size={16} className={inputIcon} />
                                            <input
                                                id="name"
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Enter your full name"
                                                required
                                                maxLength={80}
                                                autoComplete="name"
                                                className={inputBase}
                                            />
                                        </div>
                                    </Field>

                                    {/* Restaurant Name */}
                                    <div
                                        className={`grid transition-all duration-300 ease-out ${role === "vendor"
                                            ? "grid-rows-[1fr] opacity-100"
                                            : "grid-rows-[0fr] opacity-0"
                                            }`}
                                        aria-hidden={role !== "vendor"}
                                    >
                                        <div className="overflow-hidden">
                                            <div className="pb-1">
                                                <Field id="businessName" label="Restaurant Name">
                                                    <div className={inputWrap}>
                                                        <Building2 size={16} className={inputIcon} />
                                                        <input
                                                            id="businessName"
                                                            type="text"
                                                            value={businessName}
                                                            onChange={(e) => setBusinessName(e.target.value)}
                                                            placeholder="e.g. Napoli Pizza House"
                                                            required={role === "vendor"}
                                                            tabIndex={role === "vendor" ? 0 : -1}
                                                            maxLength={80}
                                                            className={inputBase}
                                                        />
                                                    </div>
                                                </Field>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Email */}
                                    <Field id="email" label="Email Address">
                                        <div className={inputWrap}>
                                            <Mail size={16} className={inputIcon} />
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
                                    </Field>

                                    {/* Password */}
                                    <Field id="password" label="Password">
                                        <div className={inputWrap}>
                                            <Lock size={16} className={inputIcon} />

                                            <input
                                                id="password"
                                                type={showPassword ? "text" : "password"}
                                                value={password}
                                                onChange={(e) => setPassword(e.target.value)}
                                                placeholder="Create a strong password"
                                                required
                                                autoComplete="new-password"
                                                className={inputBase}
                                            />

                                            <button
                                                type="button"
                                                onClick={() => setShowPassword((v) => !v)}
                                                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
                                                aria-label={showPassword ? "Hide password" : "Show password"}
                                            >
                                                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </button>
                                        </div>

                                        {/* Strength */}
                                        <div className="mt-1.5 flex items-center gap-3">
                                            <div className="flex flex-1 gap-1">
                                                {[1, 2, 3, 4].map((i) => (
                                                    <span
                                                        key={i}
                                                        className={`h-1 flex-1 rounded-full transition-colors ${password && i <= strength
                                                            ? meta.color
                                                            : "bg-slate-200"
                                                            }`}
                                                    />
                                                ))}
                                            </div>
                                            <span className={`w-14 text-right text-[10px] font-bold ${meta.text}`}>
                                                {meta.label}
                                            </span>
                                        </div>

                                        {/* Rules */}
                                        <ul className="mt-1.5 flex flex-wrap gap-1.5">
                                            {rules.map((r) => (
                                                <li
                                                    key={r.label}
                                                    className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-bold ${r.ok
                                                        ? "bg-emerald-50 text-emerald-700"
                                                        : "bg-slate-100 text-slate-400"
                                                        }`}
                                                >
                                                    <Check size={9} />
                                                    {r.label}
                                                </li>
                                            ))}
                                        </ul>
                                    </Field>

                                </div>
                            </section>

                            {/* RIGHT SIDE - ACTIONS */}
                            <aside className="relative flex flex-col justify-center border-t border-slate-200/70 bg-white/35 px-5 py-5 sm:px-7 lg:border-l lg:border-t-0 lg:px-7 lg:py-6">

                                <div className="mx-auto w-full max-w-sm">

                                    {/* Welcome Icon */}
                                    <div className="mb-4 flex justify-center">
                                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white bg-white/80 text-slate-800 shadow-[0_8px_25px_rgba(15,23,42,0.10)]">
                                            <ShieldCheck size={26} strokeWidth={1.8} />
                                        </div>
                                    </div>

                                    <div className="mb-5 text-center">
                                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                                            Get Started
                                        </h2>
                                        <p className="mt-1.5 text-xs leading-relaxed text-slate-500">
                                            Create your account and start your PizzaHub journey today.
                                        </p>
                                    </div>

                                    {/* Create Account */}
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-slate-900 to-slate-800 py-3 text-sm font-bold text-white shadow-lg shadow-slate-900/20 transition-all duration-200 hover:-translate-y-0.5 hover:from-black hover:to-slate-900 hover:shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-slate-400/30 disabled:cursor-not-allowed disabled:opacity-70"
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 size={16} className="animate-spin" />
                                                {stage === "uploading"
                                                    ? "Uploading photo..."
                                                    : "Creating Account..."}
                                            </>
                                        ) : (
                                            <>
                                                Create Account
                                                <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                                            </>
                                        )}
                                    </button>

                                    {/* Divider */}
                                    <div className="my-4 flex items-center gap-3">
                                        <div className="h-px flex-1 bg-slate-200" />
                                        <span className="text-[10px] font-medium text-slate-400">
                                            OR
                                        </span>
                                        <div className="h-px flex-1 bg-slate-200" />
                                    </div>

                                    {/* Google Signup */}
                                    <button
                                        type="button"
                                        onClick={handleGoogleSignup}
                                        disabled={loading}
                                        className="flex w-full items-center justify-center gap-3 rounded-xl border border-slate-200 bg-white/80 py-3 text-xs font-bold text-slate-700 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-white hover:shadow-md disabled:opacity-60"
                                    >
                                        <GoogleLogo />
                                        Continue with Google
                                    </button>

                                    <p className="mt-2 text-center text-[10px] text-slate-400">
                                        Google sign-ups are created as Customer accounts.
                                    </p>

                                    {/* Sign In */}
                                    <div className="mt-5 rounded-xl border border-slate-200/80 bg-white/60 p-3.5 text-center">
                                        <p className="text-xs text-slate-500">
                                            Already have an account?
                                        </p>

                                        <Link
                                            href="/sign-in"
                                            className="mt-1.5 inline-flex items-center gap-1.5 text-xs font-bold text-sky-700 transition hover:text-sky-900 hover:underline"
                                        >
                                            Sign in to your account
                                            <ArrowRight size={13} />
                                        </Link>
                                    </div>

                                    {/* Security Note */}
                                    <div className="mt-5 flex items-center justify-center gap-2 text-[10px] text-slate-400">
                                        <ShieldCheck size={13} />
                                        Your account information is secure.
                                    </div>

                                </div>
                            </aside>

                        </div>
                    </form>
                </div>

                <p className="mt-3 text-center text-[10px] font-medium text-slate-500/80">
                    © {new Date().getFullYear()} PizzaHub. All rights reserved.
                </p>

            </div>
        </main>
    );



}