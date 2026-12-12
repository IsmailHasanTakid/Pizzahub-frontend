
"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { uploadToImgBB } from "@/lib/uploadImage";
import {
    UserRound,
    Store,
    Mail,
    Camera,
    Save,
    Loader2,
    Crown,
    ShieldCheck,
    Sparkles,
    ArrowUpRight,
    ImagePlus,
    CheckCircle2,
    Settings,
    UserCircle2,
    BriefcaseBusiness,
    BadgeCheck,
} from "lucide-react";

import { useSession, authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_IMAGE_MB = 5;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface Profile {
    name: string;
    email: string;
    image?: string;
    role: string;
    businessName?: string;
    subscriptionPlan?: string;
}

export default function VendorSettings() {
    const { data: session, isPending } = useSession();
    const router = useRouter();

    const [profile, setProfile] = useState<Profile | null>(null);

    const [name, setName] = useState("");
    const [businessName, setBusinessName] = useState("");
    const [image, setImage] = useState("");

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [imageError, setImageError] = useState(false);

    // Profile image states
    const fileRef = useRef<HTMLInputElement>(null);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");

    // Load vendor profile
    useEffect(() => {
        if (isPending) return;

        if (!session?.user) {
            setLoading(false);
            router.replace("/sign-in");
            return;
        }

        const fetchProfile = async () => {
            try {
                const { data, error } = await authClient.token();

                if (error || !data?.token) {
                    throw new Error("Authentication failed.");
                }

                const response = await fetch(
                    `${API_URL}/api/profile/me`,
                    {
                        headers: {
                            Authorization: `Bearer ${data.token}`,
                        },
                    }
                );

                const result = await response.json();

                if (!response.ok || !result.success) {
                    throw new Error(
                        result.message || "Failed to load profile."
                    );
                }

                const user = result.data;

                setProfile(user);
                setName(user.name || "");
                setBusinessName(user.businessName || "");
                setImage(user.image || "");
                setImageError(false);

            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load profile."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchProfile();
    }, [session?.user?.id, isPending, router]);

    // Generate selected image preview
    useEffect(() => {
        if (!imageFile) {
            setPreview("");
            return;
        }

        const url = URL.createObjectURL(imageFile);
        setPreview(url);

        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

    // Select profile image
    const pickFile = (file?: File | null) => {
        if (!file) return;

        if (!IMAGE_TYPES.includes(file.type)) {
            toast.error("Only JPG, PNG or WEBP images are allowed.");

            if (fileRef.current) {
                fileRef.current.value = "";
            }

            return;
        }

        if (file.size > MAX_IMAGE_MB * 1024 * 1024) {
            toast.error(
                `Image must be smaller than ${MAX_IMAGE_MB}MB.`
            );

            if (fileRef.current) {
                fileRef.current.value = "";
            }

            return;
        }

        setImageFile(file);
    };

    // Save profile
    const handleSave = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!name.trim()) {
            toast.error("Name is required.");
            return;
        }

        try {
            setSaving(true);

            const { data, error } = await authClient.token();

            if (error || !data?.token) {
                throw new Error("Authentication failed.");
            }

            // Upload selected image to ImgBB
            let imageUrl = image.trim();

            if (imageFile) {
                imageUrl = await uploadToImgBB(imageFile);
            }

            const updateData: {
                name: string;
                image: string;
                businessName?: string;
            } = {
                name: name.trim(),
                image: imageUrl,
            };

            if (profile?.role === "vendor") {
                updateData.businessName = businessName.trim();
            }

            // Update profile
            const response = await fetch(
                `${API_URL}/api/profile/me`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${data.token}`,
                    },
                    body: JSON.stringify(updateData),
                }
            );

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update profile."
                );
            }

            // Update local profile states after successful save
            setProfile(result.data);
            setName(result.data.name || "");
            setBusinessName(result.data.businessName || "");
            setImage(result.data.image || "");
            setImageError(false);

            // Clear selected image after successful save
            setImageFile(null);

            if (fileRef.current) {
                fileRef.current.value = "";
            }

            toast.success("Profile updated successfully!");

        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const showImage = image.trim() !== "" && !imageError;

    return (
        <div className="w-full min-w-0 space-y-6 pb-6 sm:space-y-7 sm:pb-10">

            {/* Page Hero */}
            <section className="relative min-w-0 overflow-hidden rounded-2xl bg-[#201713] p-5 text-white shadow-xl shadow-orange-950/5 sm:rounded-3xl sm:p-8 lg:p-10">

                <div className="pointer-events-none absolute -right-20 -top-28 h-80 w-80 rounded-full bg-orange-500/20 blur-[90px]" />
                <div className="pointer-events-none absolute -bottom-32 left-1/3 h-64 w-64 rounded-full bg-red-500/10 blur-[90px]" />

                <div className="relative flex min-w-0 flex-col justify-between gap-6 md:flex-row md:items-end md:gap-7">

                    <div className="min-w-0 max-w-2xl">
                        <div className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-orange-400/20 bg-orange-500/10 px-3 py-2 text-[9px] font-extrabold uppercase tracking-[1.5px] text-orange-300 sm:px-3.5 sm:text-[10px] sm:tracking-[1.8px]">
                            <Settings size={14} className="shrink-0" />
                            Account Management
                        </div>

                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                            Your Account.
                            <span className="mt-1 block bg-gradient-to-r from-orange-300 via-orange-400 to-amber-300 bg-clip-text text-transparent">
                                Your Business.
                            </span>
                        </h1>

                        <p className="mt-4 max-w-xl text-sm leading-6 text-stone-400 sm:leading-7">
                            Manage your personal details, customize your
                            vendor profile, and keep your business information
                            up to date.
                        </p>
                    </div>

                    <div className="flex w-full min-w-0 items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.06] p-3 backdrop-blur-md sm:w-fit sm:p-4">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/15 text-orange-300">
                            <ShieldCheck size={23} />
                        </div>

                        <div className="min-w-0">
                            <p className="text-xs font-extrabold text-white">
                                Account Security
                            </p>
                            <p className="mt-1 text-[10px] text-stone-400">
                                Manage your profile securely
                            </p>
                        </div>
                    </div>
                </div>

                <div className="relative mt-7 flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-white/10 pt-5 text-[11px] font-medium text-stone-400 sm:mt-9 sm:gap-x-6 sm:text-xs">
                    <span className="flex items-center gap-2">
                        <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />
                        Personal Information
                    </span>

                    <span className="flex items-center gap-2">
                        <Store size={15} className="shrink-0 text-orange-400" />
                        Business Profile
                    </span>

                    <span className="flex items-center gap-2">
                        <BadgeCheck size={15} className="shrink-0 text-amber-400" />
                        Vendor Account
                    </span>
                </div>
            </section>

            {/* Section Heading */}
            <section className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-end">
                <div className="min-w-0">
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-1 w-7 rounded-full bg-orange-500" />
                        <p className="text-[10px] font-extrabold uppercase tracking-[2px] text-orange-600">
                            Personalization
                        </p>
                    </div>

                    <h2 className="text-2xl font-black tracking-tight text-stone-900 sm:text-3xl">
                        Account Settings
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-stone-500">
                        Update your personal information and business identity.
                    </p>
                </div>
            </section>

            {/* Loading */}
            {loading ? (
                <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white px-5 text-center shadow-sm sm:min-h-[350px] sm:rounded-3xl">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50">
                        <Loader2
                            size={32}
                            className="animate-spin text-orange-500"
                        />
                    </div>

                    <p className="mt-5 text-sm font-bold text-stone-700">
                        Loading your profile...
                    </p>

                    <p className="mt-1 max-w-sm text-xs leading-5 text-stone-400">
                        Please wait while we retrieve your account information.
                    </p>
                </div>
            ) : (
                <div className="grid min-w-0 grid-cols-1 items-start gap-5 sm:gap-6 xl:grid-cols-3">

                    {/* Profile Preview */}
                    <div className="min-w-0 space-y-5 sm:space-y-6">

                        <section className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:rounded-3xl">

                            <div className="relative h-24 overflow-hidden bg-gradient-to-br from-[#321d15] via-[#6b2e1c] to-orange-600 sm:h-28">
                                <div className="absolute -right-8 -top-16 h-40 w-40 rounded-full border-[20px] border-white/5" />
                                <div className="absolute -bottom-16 left-10 h-40 w-40 rounded-full bg-orange-400/20 blur-2xl" />

                                <div className="absolute left-4 top-4 flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md sm:left-5 sm:top-5">
                                    <Sparkles size={12} />
                                    Vendor Profile
                                </div>
                            </div>

                            <div className="px-4 pb-5 sm:px-6 sm:pb-6">
                                <div className="-mt-11 flex justify-center sm:-mt-12">
                                    <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-[24px] border-[5px] border-white bg-orange-50 text-4xl font-black text-orange-500 shadow-xl sm:h-28 sm:w-28 sm:rounded-[28px]">
                                        {preview || showImage ? (
                                            <img
                                                src={preview || image.trim()}
                                                alt="Profile Preview"
                                                className="h-full w-full object-cover"
                                                onError={() => {
                                                    if (!preview) {
                                                        setImageError(true);
                                                    }
                                                }}
                                                onLoad={() => {
                                                    if (!preview) {
                                                        setImageError(false);
                                                    }
                                                }}
                                            />
                                        ) : (
                                            name.trim().charAt(0).toUpperCase() || "V"
                                        )}
                                    </div>
                                </div>

                                <div className="mt-4 text-center">
                                    <h3 className="break-words text-lg font-black text-stone-900 sm:text-xl">
                                        {name || "Vendor Name"}
                                    </h3>

                                    <p className="mt-1 break-all text-xs text-stone-400">
                                        {profile?.email}
                                    </p>

                                    <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-orange-100 bg-orange-50 px-3 py-1.5 text-[10px] font-extrabold capitalize text-orange-600">
                                            <BadgeCheck size={13} />
                                            {profile?.role || "Vendor"}
                                        </span>

                                        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1.5 text-[10px] font-extrabold text-emerald-600">
                                            <CheckCircle2 size={13} />
                                            Active Account
                                        </span>
                                    </div>
                                </div>

                                <div className="mt-6 border-t border-stone-100 pt-5">
                                    <div className="mb-3 flex items-center justify-between">
                                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                                            Profile Preview
                                        </p>

                                        <Camera size={15} className="text-orange-500" />
                                    </div>

                                    <div className="flex min-w-0 items-center gap-3 rounded-2xl bg-stone-50 p-3">
                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                                            <Store size={19} />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="text-[10px] font-bold uppercase tracking-wider text-stone-400">
                                                Business
                                            </p>

                                            <p className="truncate text-sm font-bold text-stone-800">
                                                {businessName || "Your Business Name"}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Subscription Summary */}
                        <section className="relative min-w-0 overflow-hidden rounded-2xl border border-orange-200 bg-gradient-to-br from-orange-50 via-white to-amber-50 p-4 shadow-sm sm:rounded-3xl sm:p-5">

                            <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-orange-200/40 blur-3xl" />

                            <div className="relative">
                                <div className="flex items-center justify-between">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500 to-red-500 text-white shadow-lg shadow-orange-200">
                                        <Crown size={21} />
                                    </div>

                                    <span className="rounded-full border border-orange-200 bg-white/80 px-3 py-1 text-[9px] font-extrabold uppercase tracking-wider text-orange-600">
                                        Membership
                                    </span>
                                </div>

                                <p className="mt-5 text-[10px] font-extrabold uppercase tracking-[1.5px] text-stone-400">
                                    Current Subscription
                                </p>

                                <h3 className="mt-1 break-words text-2xl font-black capitalize text-stone-900">
                                    {profile?.subscriptionPlan || "Free"} Plan
                                </h3>

                                <p className="mt-2 text-xs leading-5 text-stone-500">
                                    Manage your membership and explore available benefits.
                                </p>

                                <Link
                                    href="/vendor/subscription"
                                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-xs font-bold text-white transition hover:bg-orange-600"
                                >
                                    Manage Subscription
                                    <ArrowUpRight size={15} />
                                </Link>
                            </div>
                        </section>
                    </div>

                    {/* Main Form */}
                    <div className="min-w-0 xl:col-span-2">
                        <form
                            onSubmit={handleSave}
                            className="min-w-0 overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm sm:rounded-3xl"
                        >

                            {/* Form Header */}
                            <div className="border-b border-stone-100 p-4 sm:p-6 md:p-8">
                                <div className="flex min-w-0 items-center gap-3 sm:gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-orange-600 sm:h-12 sm:w-12 sm:rounded-2xl">
                                        <UserRound size={24} />
                                    </div>

                                    <div className="min-w-0">
                                        <h3 className="text-lg font-black text-stone-900 sm:text-xl">
                                            Personal Information
                                        </h3>

                                        <p className="mt-1 text-xs leading-5 text-stone-400">
                                            Manage your account details and profile information.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div className="min-w-0 space-y-7 p-4 sm:space-y-8 sm:p-6 md:p-8">

                                {/* Profile Image Upload */}
                                <section className="min-w-0">
                                    <div className="mb-4 flex items-center gap-2">
                                        <Camera size={17} className="text-orange-500" />

                                        <h4 className="text-sm font-extrabold text-stone-800">
                                            Profile Picture
                                        </h4>
                                    </div>

                                    <div className="rounded-2xl border border-dashed border-orange-200 bg-orange-50/40 p-3 sm:p-5">
                                        <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-center">

                                            {/* Image Preview */}
                                            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-orange-100 bg-white text-orange-500 shadow-sm">
                                                {preview || showImage ? (
                                                    <img
                                                        src={preview || image.trim()}
                                                        alt="Profile"
                                                        className="h-full w-full object-cover"
                                                        onError={() => {
                                                            if (!preview) {
                                                                setImageError(true);
                                                            }
                                                        }}
                                                        onLoad={() => {
                                                            if (!preview) {
                                                                setImageError(false);
                                                            }
                                                        }}
                                                    />
                                                ) : (
                                                    <ImagePlus size={26} />
                                                )}
                                            </div>

                                            <div className="min-w-0 flex-1">
                                                <p className="mb-2 text-xs font-bold text-stone-700">
                                                    Choose Profile Image
                                                </p>

                                                <button
                                                    type="button"
                                                    onClick={() => fileRef.current?.click()}
                                                    disabled={saving}
                                                    className="rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-4 py-2.5 text-xs font-bold text-white transition hover:from-red-700 hover:to-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                                                >
                                                    Choose from Gallery
                                                </button>

                                                <input
                                                    ref={fileRef}
                                                    type="file"
                                                    accept={IMAGE_TYPES.join(",")}
                                                    className="hidden"
                                                    onChange={(e) => pickFile(e.target.files?.[0])}
                                                />

                                                <p className="mt-2 break-words text-[11px] text-stone-400">
                                                    {imageFile
                                                        ? `${imageFile.name} · ${(imageFile.size / 1024).toFixed(0)} KB`
                                                        : "JPG, PNG or WEBP. Maximum 5MB."}
                                                </p>

                                                {imageFile && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setImageFile(null);

                                                            if (fileRef.current) {
                                                                fileRef.current.value = "";
                                                            }
                                                        }}
                                                        disabled={saving}
                                                        className="mt-2 text-xs font-bold text-red-500 hover:text-red-700 disabled:opacity-50"
                                                    >
                                                        Remove selected photo
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Personal Details */}
                                <section className="min-w-0">
                                    <div className="mb-5 flex items-center gap-2 border-b border-stone-100 pb-3">
                                        <UserCircle2 size={17} className="text-orange-500" />

                                        <h4 className="text-sm font-extrabold text-stone-800">
                                            Personal Details
                                        </h4>
                                    </div>

                                    <div className="space-y-5">

                                        {/* Name */}
                                        <div className="min-w-0">
                                            <label className="mb-2 flex items-center gap-2 text-xs font-bold text-stone-600">
                                                <UserRound size={15} className="text-orange-500" />
                                                Full Name
                                            </label>

                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Enter your full name"
                                                required
                                                className="w-full min-w-0 rounded-xl border border-stone-200 bg-stone-50/70 px-4 py-3.5 text-sm text-stone-700 outline-none transition placeholder:text-stone-300 hover:border-stone-300 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                            />
                                        </div>

                                        {/* Email */}
                                        <div className="min-w-0">
                                            <label className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold text-stone-600">
                                                <Mail size={15} className="text-orange-500" />
                                                Email Address

                                                <span className="ml-auto rounded-md bg-stone-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-stone-400">
                                                    Read Only
                                                </span>
                                            </label>

                                            <input
                                                type="email"
                                                value={profile?.email || ""}
                                                readOnly
                                                className="w-full min-w-0 cursor-not-allowed rounded-xl border border-stone-200 bg-stone-100 px-4 py-3.5 text-sm text-stone-500 outline-none"
                                            />

                                            <p className="mt-2 text-[11px] leading-5 text-stone-400">
                                                Your email address cannot be changed here.
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                {/* Business Details */}
                                {profile?.role === "vendor" && (
                                    <section className="min-w-0">
                                        <div className="mb-5 flex items-center gap-2 border-b border-stone-100 pb-3">
                                            <BriefcaseBusiness size={17} className="text-orange-500" />

                                            <h4 className="text-sm font-extrabold text-stone-800">
                                                Business Information
                                            </h4>
                                        </div>

                                        <div className="min-w-0">
                                            <label className="mb-2 flex items-center gap-2 text-xs font-bold text-stone-600">
                                                <Store size={15} className="text-orange-500" />
                                                Business Name
                                            </label>

                                            <input
                                                type="text"
                                                value={businessName}
                                                onChange={(e) => setBusinessName(e.target.value)}
                                                placeholder="Enter your business name"
                                                className="w-full min-w-0 rounded-xl border border-stone-200 bg-stone-50/70 px-4 py-3.5 text-sm text-stone-700 outline-none transition placeholder:text-stone-300 hover:border-stone-300 focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-100"
                                            />
                                        </div>
                                    </section>
                                )}

                                {/* Subscription */}
                                <section className="min-w-0">
                                    <div className="mb-4 flex items-center gap-2 border-b border-stone-100 pb-3">
                                        <Crown size={17} className="text-orange-500" />

                                        <h4 className="text-sm font-extrabold text-stone-800">
                                            Subscription Plan
                                        </h4>
                                    </div>

                                    <div className="flex min-w-0 flex-col justify-between gap-4 rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50/80 to-amber-50/50 p-4 sm:flex-row sm:items-center sm:p-5">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-orange-500 shadow-sm">
                                                <Crown size={21} />
                                            </div>

                                            <div className="min-w-0">
                                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                                                    Current Membership
                                                </p>

                                                <p className="mt-1 break-words text-base font-black capitalize text-stone-900">
                                                    {profile?.subscriptionPlan || "Free"} Plan
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href="/vendor/subscription"
                                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-extrabold text-orange-600 shadow-sm ring-1 ring-orange-100 transition hover:bg-orange-500 hover:text-white hover:ring-orange-500 sm:w-auto sm:shrink-0"
                                        >
                                            Manage Plan
                                            <ArrowUpRight size={15} />
                                        </Link>
                                    </div>
                                </section>
                            </div>

                            {/* Form Footer */}
                            <div className="flex flex-col-reverse justify-between gap-4 border-t border-stone-100 bg-stone-50/60 px-4 py-5 sm:flex-row sm:items-center sm:px-6 md:px-8">
                                <p className="text-[11px] leading-5 text-stone-400">
                                    Make sure your information is correct before saving.
                                </p>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-7 py-3.5 text-sm font-extrabold text-white shadow-lg shadow-orange-200/70 transition duration-200 hover:-translate-y-0.5 hover:from-red-700 hover:to-orange-600 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Saving Changes...
                                        </>
                                    ) : (
                                        <>
                                            <Save size={18} />
                                            Save Changes
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
