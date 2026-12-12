"use client";

import { useEffect, useState } from "react";
import {
    User,
    Mail,
    Camera,
    Save,
    Loader2,
    ShieldCheck,
    Settings,
    Eye,
    EyeOff,
    Sparkles,
    LockKeyhole,
    ImagePlus,
    CheckCircle2,
    KeyRound,
    UserRound,
    Shield,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient } from "@/lib/auth-client";
import { apiFetch } from "@/lib/api";

interface CustomerProfile {
    name: string;
    email: string;
    image?: string | null;
    role: string;
}

export default function CustomerSettingsPage() {
    // Profile states
    const [profile, setProfile] = useState<CustomerProfile | null>(null);
    const [name, setName] = useState("");
    const [image, setImage] = useState("");

    // Profile loading states
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);

    // Profile image states
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState("");

    // Password states
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    // Password visibility states
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Fetch customer profile
    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const result = await apiFetch<{
                    data: CustomerProfile;
                }>("/api/profile/me");

                setProfile(result.data);
                setName(result.data.name || "");
                setImage(result.data.image || "");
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
    }, []);

    // Generate image preview
    useEffect(() => {
        if (!selectedFile) {
            setPreviewImage("");
            return;
        }

        const imageUrl = URL.createObjectURL(selectedFile);
        setPreviewImage(imageUrl);

        return () => URL.revokeObjectURL(imageUrl);
    }, [selectedFile]);

    // Select profile image
    const handleImageChange = (
        e: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = e.target.files?.[0];

        if (!file) return;

        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.type)) {
            toast.error("Only JPG, PNG and WEBP images are allowed.");
            e.target.value = "";
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image size cannot exceed 5MB.");
            e.target.value = "";
            return;
        }

        setSelectedFile(file);
    };

    // Upload profile image
    const handleImageUpload = async () => {
        if (!selectedFile) {
            toast.error("Please select an image first.");
            return;
        }

        try {
            setUploading(true);

            const formData = new FormData();
            formData.append("image", selectedFile);

            const result = await apiFetch<{
                data: { image: string };
            }>("/api/profile/image", {
                method: "PATCH",
                body: formData,
            });

            setImage(result.data.image);

            setProfile((prev) =>
                prev
                    ? { ...prev, image: result.data.image }
                    : prev
            );

            setSelectedFile(null);

            toast.success("Profile image updated successfully.");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to upload profile image."
            );
        } finally {
            setUploading(false);
        }
    };

    // Update customer profile
    const handleUpdateProfile = async (
        e: React.FormEvent<HTMLFormElement>
    ) => {
        e.preventDefault();

        if (name.trim().length < 2 || name.trim().length > 60) {
            toast.error("Name must be between 2 and 60 characters.");
            return;
        }

        try {
            setSaving(true);

            const result = await apiFetch<{
                data: CustomerProfile;
            }>("/api/profile/me", {
                method: "PATCH",
                body: {
                    name: name.trim(),
                },
            });

            setProfile(result.data);
            setName(result.data.name || "");

            toast.success("Profile updated successfully.");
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

    // Change customer password
    const handleChangePassword = async () => {
        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("Please fill in all password fields.");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("Password must be at least 6 characters.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        setChangingPassword(true);

        try {
            const { error } = await authClient.changePassword({
                currentPassword,
                newPassword,
                revokeOtherSessions: false,
            });

            if (error) {
                toast.error(error.message || "Password change failed.");
                return;
            }

            toast.success("Password changed successfully.");

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

            setShowCurrentPassword(false);
            setShowNewPassword(false);
            setShowConfirmPassword(false);
        } catch {
            toast.error("Something went wrong. Please try again.");
        } finally {
            setChangingPassword(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center bg-[#F5F6FC]">
                <div className="flex flex-col items-center gap-4">
                    <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50">
                        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
                    </div>

                    <p className="text-sm font-bold text-slate-600">
                        Loading your settings...
                    </p>
                </div>
            </div>
        );
    }

    // Error state
    if (!profile) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center bg-[#F5F6FC] px-4">
                <div className="w-full max-w-md rounded-3xl border border-rose-100 bg-white p-8 text-center shadow-sm">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50">
                        <Shield className="h-7 w-7 text-rose-500" />
                    </div>

                    <p className="mt-5 font-bold text-slate-800">
                        Unable to load your profile.
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen min-w-0 bg-[#F5F6FC] text-slate-800">
            <div className="mx-auto w-full max-w-6xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

                {/* Page Header */}
                <div>
                    <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                        <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-indigo-700">
                            Account Preferences
                        </span>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
                            <Settings className="h-6 w-6" />
                        </div>

                        <div>
                            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                                Account Settings
                            </h1>

                            <p className="mt-1 text-sm text-slate-500">
                                Manage your personal information and account security.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Profile Overview */}
                <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#172554] via-[#312E81] to-[#4C1D95] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8">
                    <div className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative flex flex-col items-center gap-5 sm:flex-row sm:items-center">
                        <div className="relative shrink-0">
                            <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/20 bg-white/10 shadow-xl backdrop-blur-md sm:h-28 sm:w-28">
                                {previewImage || image ? (
                                    <img
                                        src={previewImage || image}
                                        alt="Profile"
                                        className="h-full w-full object-cover"
                                    />
                                ) : (
                                    <User className="h-12 w-12 text-white/80" />
                                )}
                            </div>

                            <div className="absolute -bottom-2 -right-2 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-[#312E81] bg-emerald-500 text-white shadow-lg">
                                <CheckCircle2 className="h-4 w-4" />
                            </div>
                        </div>

                        <div className="min-w-0 text-center sm:text-left">
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.15em] text-indigo-100 backdrop-blur-md">
                                <ShieldCheck className="h-3.5 w-3.5" />
                                Customer Account
                            </span>

                            <h2 className="mt-3 break-words text-2xl font-extrabold tracking-tight sm:text-3xl">
                                {profile.name}
                            </h2>

                            <p className="mt-1 flex items-center justify-center gap-2 break-all text-sm text-indigo-100/80 sm:justify-start">
                                <Mail className="h-4 w-4 shrink-0" />
                                {profile.email}
                            </p>
                        </div>

                        <div className="sm:ml-auto">
                            <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
                                <ShieldCheck className="h-5 w-5 text-emerald-300" />
                                <div>
                                    <p className="text-xs font-bold text-white">
                                        Account Active
                                    </p>
                                    <p className="mt-0.5 text-[10px] text-indigo-200">
                                        Profile Overview
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Profile Settings */}
                <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                    {/* Section Header */}
                    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                            <UserRound className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Personal Information
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                Update your profile details.
                            </p>
                        </div>
                    </div>

                    <form
                        onSubmit={handleUpdateProfile}
                        className="space-y-7 p-5 sm:p-7"
                    >
                        {/* Full Name */}
                        <div>
                            <label className="mb-2 block text-xs font-bold text-slate-600">
                                Full Name
                            </label>

                            <div className="relative">
                                <User className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="text"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                    minLength={2}
                                    maxLength={60}
                                    placeholder="Enter your full name"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3.5 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div>
                            <label className="mb-2 block text-xs font-bold text-slate-600">
                                Email Address
                            </label>

                            <div className="relative">
                                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                <input
                                    type="email"
                                    value={profile.email}
                                    readOnly
                                    className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 py-3.5 pl-11 pr-4 text-sm text-slate-500 outline-none"
                                />
                            </div>

                            <p className="mt-2 text-xs text-slate-400">
                                Your email address cannot be changed here.
                            </p>
                        </div>

                        {/* Profile Image */}
                        <div>
                            <label className="mb-3 flex items-center gap-2 text-xs font-bold text-slate-600">
                                <Camera className="h-4 w-4 text-indigo-500" />
                                Profile Picture
                            </label>

                            <div className="flex flex-col gap-4 rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-4 sm:flex-row sm:items-center sm:p-5">
                                <div className="flex min-w-0 items-center gap-3">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200 bg-white">
                                        {previewImage || image ? (
                                            <img
                                                src={previewImage || image}
                                                alt="Profile"
                                                className="h-full w-full object-cover"
                                            />
                                        ) : (
                                            <User className="h-7 w-7 text-slate-300" />
                                        )}
                                    </div>

                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-bold text-slate-800">
                                            {selectedFile
                                                ? selectedFile.name
                                                : "Your profile photo"}
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            JPG, PNG or WEBP · Max 5MB
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-col gap-2 sm:ml-auto sm:flex-row">
                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageChange}
                                        className="hidden"
                                        id="profile-image"
                                        disabled={uploading}
                                    />

                                    <label
                                        htmlFor="profile-image"
                                        className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-bold text-slate-700 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                                    >
                                        <ImagePlus className="h-4 w-4" />
                                        Choose Image
                                    </label>

                                    <button
                                        type="button"
                                        onClick={handleImageUpload}
                                        disabled={!selectedFile || uploading}
                                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-xs font-bold text-white shadow-md shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {uploading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <Camera className="h-4 w-4" />
                                        )}

                                        {uploading
                                            ? "Uploading..."
                                            : "Upload Image"}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Account Role */}
                        <div>
                            <label className="mb-2 block text-xs font-bold text-slate-600">
                                Account Role
                            </label>

                            <div className="flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 px-4 py-3.5">
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-emerald-600 shadow-sm">
                                    <ShieldCheck className="h-5 w-5" />
                                </div>

                                <div>
                                    <p className="text-sm font-bold capitalize text-slate-800">
                                        {profile.role}
                                    </p>
                                    <p className="mt-0.5 text-[11px] text-slate-500">
                                        Your assigned account role
                                    </p>
                                </div>

                                <span className="ml-auto rounded-full border border-emerald-200 bg-white px-3 py-1 text-[10px] font-bold text-emerald-700">
                                    Protected
                                </span>
                            </div>
                        </div>

                        {/* Save Profile */}
                        <div className="flex justify-end border-t border-slate-100 pt-5">
                            <button
                                type="submit"
                                disabled={saving}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                            >
                                {saving ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Saving...
                                    </>
                                ) : (
                                    <>
                                        <Save className="h-4 w-4" />
                                        Save Changes
                                    </>
                                )}
                            </button>
                        </div>
                    </form>
                </div>

                {/* Security Settings */}
                <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm">
                    {/* Security Header */}
                    <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5 sm:px-7">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                            <LockKeyhole className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">
                                Security Settings
                            </h2>

                            <p className="mt-0.5 text-xs text-slate-500">
                                Keep your account secure by updating your password.
                            </p>
                        </div>

                        <div className="ml-auto hidden h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:flex">
                            <ShieldCheck className="h-5 w-5" />
                        </div>
                    </div>

                    <div className="space-y-5 p-5 sm:p-7">
                        {/* Security Info */}
                        <div className="flex items-start gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                                <KeyRound className="h-4 w-4" />
                            </div>

                            <div>
                                <p className="text-sm font-bold text-indigo-900">
                                    Password Protection
                                </p>

                                <p className="mt-1 text-xs leading-5 text-indigo-700/80">
                                    Choose a strong password that is at least
                                    6 characters long.
                                </p>
                            </div>
                        </div>

                        {/* Current Password */}
                        <div>
                            <label className="mb-2 block text-xs font-bold text-slate-600">
                                Current Password
                            </label>

                            <div className="relative">
                                <input
                                    type={showCurrentPassword ? "text" : "password"}
                                    value={currentPassword}
                                    onChange={(e) => setCurrentPassword(e.target.value)}
                                    placeholder="Enter current password"
                                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                />

                                <button
                                    type="button"
                                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                                    aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                                >
                                    {showCurrentPassword ? (
                                        <Eye className="h-5 w-5" />
                                    ) : (
                                        <EyeOff className="h-5 w-5" />
                                    )}
                                </button>
                            </div>
                        </div>

                        {/* New Password */}
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-xs font-bold text-slate-600">
                                    New Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showNewPassword ? "text" : "password"}
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
                                        placeholder="Enter new password"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowNewPassword(!showNewPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                                        aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                                    >
                                        {showNewPassword ? (
                                            <Eye className="h-5 w-5" />
                                        ) : (
                                            <EyeOff className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm New Password */}
                            <div>
                                <label className="mb-2 block text-xs font-bold text-slate-600">
                                    Confirm New Password
                                </label>

                                <div className="relative">
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        placeholder="Confirm new password"
                                        className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3.5 pr-12 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                    />

                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
                                        aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                                    >
                                        {showConfirmPassword ? (
                                            <Eye className="h-5 w-5" />
                                        ) : (
                                            <EyeOff className="h-5 w-5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>

                        {/* Change Password */}
                        <div className="flex justify-end border-t border-slate-100 pt-5">
                            <button
                                type="button"
                                onClick={handleChangePassword}
                                disabled={changingPassword}
                                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-slate-200 transition hover:-translate-y-0.5 hover:bg-indigo-950 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
                            >
                                {changingPassword ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Updating...
                                    </>
                                ) : (
                                    <>
                                        <LockKeyhole className="h-4 w-4" />
                                        Change Password
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}