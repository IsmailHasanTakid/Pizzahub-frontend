"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import {
    Camera,
    Eye,
    EyeOff,
    KeyRound,
    Loader2,
    Mail,
    Save,
    ShieldCheck,
    Trash2,
    User,
} from "lucide-react";
import { toast } from "react-toastify";

import { authClient, useSession } from "@/lib/auth-client";
import { apiFetch, getErrorMessage } from "@/lib/api";

const MAX_IMAGE_MB = 4;
const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputWrap =
    "group flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 transition focus-within:border-orange-400 focus-within:bg-white focus-within:ring-4 focus-within:ring-orange-100";
const inputBase =
    "w-full bg-transparent py-3 text-sm font-medium text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400 disabled:cursor-not-allowed disabled:text-slate-500";
const labelCls =
    "mb-2 block text-xs font-extrabold uppercase tracking-wider text-slate-400";

export default function AdminSettingsPage() {
    const { data: session, isPending, refetch } = useSession();
    const fileRef = useRef<HTMLInputElement>(null);

    const user = session?.user as
        | { name?: string; email?: string; image?: string | null; role?: string }
        | undefined;

    // Profile
    const [name, setName] = useState("");
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [preview, setPreview] = useState("");
    const [savingProfile, setSavingProfile] = useState(false);

    // Password
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPasswords, setShowPasswords] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);


    useEffect(() => {
        if (user?.name) setName(user.name);
    }, [user?.name]);

    useEffect(() => {
        if (!imageFile) {
            setPreview("");
            return;
        }
        const url = URL.createObjectURL(imageFile);
        setPreview(url);
        return () => URL.revokeObjectURL(url);
    }, [imageFile]);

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

    const clearPickedImage = () => {
        setImageFile(null);
        if (fileRef.current) fileRef.current.value = "";
    };

    const saveProfile = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!user) return;

        const trimmed = name.trim();
        const nameChanged = trimmed !== user.name;

        if (trimmed.length < 2 || trimmed.length > 60) {
            toast.error("Name must be between 2 and 60 characters.");
            return;
        }

        if (!nameChanged && !imageFile) {
            toast.info("Nothing to update.");
            return;
        }

        setSavingProfile(true);

        try {
            if (imageFile) {
                const fd = new FormData();
                fd.append("image", imageFile);
                await apiFetch("/api/profile/image", { method: "PATCH", body: fd });
            }

            if (nameChanged) {
                await apiFetch("/api/profile/me", {
                    method: "PATCH",
                    body: { name: trimmed },
                });
            }

            await refetch();
            clearPickedImage();
            toast.success("Profile updated successfully.");
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to update profile."));
        } finally {
            setSavingProfile(false);
        }
    };

    const changePassword = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (
            newPassword.length < 6 ||
            !/[A-Z]/.test(newPassword) ||
            !/[a-z]/.test(newPassword)
        ) {
            toast.error(
                "New password needs 6+ characters with one uppercase and one lowercase letter."
            );
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New password and confirmation do not match.");
            return;
        }

        if (newPassword === currentPassword) {
            toast.error("New password must be different from the current one.");
            return;
        }

        setSavingPassword(true);

        try {
            const { error } = await authClient.changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions: true,
            });

            if (error) {
                toast.error(error.message || "Failed to change password.");
                return;
            }

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
            toast.success("Password changed successfully.");
        } catch (err) {
            toast.error(getErrorMessage(err, "Failed to change password."));
        } finally {
            setSavingPassword(false);
        }
    };

    if (isPending || !user) {
        return (
            <div className="flex items-center justify-center py-24">
                <Loader2 size={32} className="animate-spin text-orange-500" />
            </div>
        );
    }

    const shownImage = preview || user.image || "";
    const initial = (name || user.name || "A").charAt(0).toUpperCase();

    return (
        <div className="mx-auto max-w-3xl space-y-5">
            {/* Header */}
            <div>
                <h1 className="text-xl font-black tracking-tight text-slate-900 sm:text-2xl">
                    Profile Settings
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                    Update your name, photo and password.
                </p>
            </div>

            {/* Profile card */}
            <form
                onSubmit={saveProfile}
                className="space-y-6 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
                <div className="flex flex-wrap items-center gap-5">
                    <button
                        type="button"
                        onClick={() => fileRef.current?.click()}
                        aria-label="Change profile photo"
                        className="group relative h-24 w-24 shrink-0 rounded-full bg-gradient-to-br from-orange-400 to-red-500 p-[3px] shadow-lg shadow-orange-200 transition-transform hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300"
                    >
                        <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-white">
                            {shownImage ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                    src={shownImage}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <span className="text-3xl font-black text-orange-500">
                                    {initial}
                                </span>
                            )}
                        </span>
                        <span className="absolute -bottom-0.5 -right-0.5 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-white shadow-md transition-colors group-hover:bg-orange-500">
                            <Camera size={14} />
                        </span>
                    </button>

                    <div className="min-w-0 flex-1">
                        <p className="truncate text-lg font-black text-slate-900">
                            {user.name}
                        </p>
                        <span className="mt-1 inline-flex items-center gap-1.5 rounded-md bg-orange-50 px-2.5 py-1 text-[11px] font-extrabold uppercase tracking-wider text-orange-600">
                            <ShieldCheck size={12} />
                            {user.role}
                        </span>

                        {imageFile && (
                            <div className="mt-2 flex items-center gap-3 text-xs">
                                <span className="truncate font-semibold text-slate-500">
                                    New photo: {imageFile.name}
                                </span>
                                <button
                                    type="button"
                                    onClick={clearPickedImage}
                                    className="inline-flex shrink-0 items-center gap-1 font-bold text-red-500 hover:text-red-600"
                                >
                                    <Trash2 size={12} />
                                    Undo
                                </button>
                            </div>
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

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="name" className={labelCls}>
                            Full Name
                        </label>
                        <div className={inputWrap}>
                            <User size={17} className="shrink-0 text-slate-400" />
                            <input
                                id="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                maxLength={60}
                                required
                                className={inputBase}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="email" className={labelCls}>
                            Email (cannot be changed)
                        </label>
                        <div className={`${inputWrap} opacity-70`}>
                            <Mail size={17} className="shrink-0 text-slate-400" />
                            <input
                                id="email"
                                value={user.email ?? ""}
                                disabled
                                className={inputBase}
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={savingProfile}
                    className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                    {savingProfile ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Saving...
                        </>
                    ) : (
                        <>
                            <Save size={16} />
                            Save Changes
                        </>
                    )}
                </button>
            </form>

            {/* Password card */}
            <form
                onSubmit={changePassword}
                className="space-y-5 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm sm:p-6"
            >
                <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                            <KeyRound size={18} />
                        </div>
                        <div>
                            <h2 className="font-black text-slate-900">
                                Change Password
                            </h2>
                            <p className="text-xs text-slate-500">
                                Other devices will be signed out.
                            </p>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowPasswords((v) => !v)}
                        className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold text-slate-500 transition hover:bg-slate-100"
                    >
                        {showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}
                        {showPasswords ? "Hide" : "Show"}
                    </button>
                </div>

                <div>
                    <label htmlFor="currentPassword" className={labelCls}>
                        Current Password
                    </label>
                    <div className={inputWrap}>
                        <input
                            id="currentPassword"
                            type={showPasswords ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                            className={inputBase}
                        />
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label htmlFor="newPassword" className={labelCls}>
                            New Password
                        </label>
                        <div className={inputWrap}>
                            <input
                                id="newPassword"
                                type={showPasswords ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                autoComplete="new-password"
                                placeholder="6+ chars, upper & lower case"
                                required
                                className={inputBase}
                            />
                        </div>
                    </div>

                    <div>
                        <label htmlFor="confirmPassword" className={labelCls}>
                            Confirm New Password
                        </label>
                        <div className={inputWrap}>
                            <input
                                id="confirmPassword"
                                type={showPasswords ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                autoComplete="new-password"
                                required
                                className={inputBase}
                            />
                        </div>
                    </div>
                </div>

                <button
                    type="submit"
                    disabled={savingPassword}
                    className="flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
                >
                    {savingPassword ? (
                        <>
                            <Loader2 size={16} className="animate-spin" />
                            Updating...
                        </>
                    ) : (
                        "Update Password"
                    )}
                </button>
            </form>
        </div>
    );
}