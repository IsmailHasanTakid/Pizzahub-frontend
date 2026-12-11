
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
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2
                    className="animate-spin text-orange-500"
                    size={32}
                />
            </div>
        );
    }

    // Error state
    if (!profile) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">
                <p className="font-medium text-red-600">
                    Unable to load your profile.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-4xl space-y-8">

            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                    Settings
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Manage your personal information and account security.
                </p>
            </div>

            {/* Profile Settings */}
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">

                {/* Profile Header */}
                <div className="bg-gradient-to-r from-orange-500 to-red-500 px-6 py-8">
                    <div className="flex flex-col items-center gap-4 sm:flex-row">

                        <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-orange-100">
                            {previewImage || image ? (
                                <img
                                    src={previewImage || image}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                />
                            ) : (
                                <User
                                    size={40}
                                    className="text-orange-500"
                                />
                            )}
                        </div>

                        <div className="text-center sm:text-left">
                            <h2 className="text-xl font-bold text-white">
                                {profile.name}
                            </h2>

                            <p className="mt-1 text-sm text-orange-100">
                                Customer Account
                            </p>
                        </div>
                    </div>
                </div>

                {/* Profile Form */}
                <form
                    onSubmit={handleUpdateProfile}
                    className="space-y-6 p-6 sm:p-8"
                >
                    <div className="flex items-center gap-2">
                        <Settings size={20} className="text-orange-500" />

                        <h3 className="text-lg font-bold text-gray-900">
                            Personal Information
                        </h3>
                    </div>

                    {/* Full Name */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            minLength={2}
                            maxLength={60}
                            placeholder="Enter your full name"
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
                        />
                    </div>

                    {/* Email */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Email Address
                        </label>

                        <div className="relative">
                            <Mail
                                size={18}
                                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                            />

                            <input
                                type="email"
                                value={profile.email}
                                readOnly
                                className="w-full cursor-not-allowed rounded-xl border border-gray-200 bg-gray-50 py-3 pl-11 pr-4 text-gray-500 outline-none"
                            />
                        </div>

                        <p className="mt-1 text-xs text-gray-400">
                            Email address cannot be changed here.
                        </p>
                    </div>

                    {/* Profile Image Upload */}
                    <div>
                        <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                            <Camera size={17} />
                            Profile Picture
                        </label>

                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">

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
                                className="cursor-pointer rounded-xl border border-gray-300 px-5 py-3 text-center text-sm font-semibold text-gray-700 transition hover:border-orange-500 hover:text-orange-500"
                            >
                                Choose Image
                            </label>

                            <button
                                type="button"
                                onClick={handleImageUpload}
                                disabled={!selectedFile || uploading}
                                className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {uploading ? (
                                    <>
                                        <Loader2
                                            size={17}
                                            className="animate-spin"
                                        />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <Camera size={17} />
                                        Upload Image
                                    </>
                                )}
                            </button>
                        </div>

                        <p className="mt-2 text-xs text-gray-400">
                            JPG, PNG or WEBP. Maximum file size 5MB.
                        </p>

                        {selectedFile && (
                            <p className="mt-2 text-sm text-gray-600">
                                Selected: {selectedFile.name}
                            </p>
                        )}
                    </div>

                    {/* Account Role */}
                    <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                            Account Role
                        </label>

                        <div className="flex items-center gap-3 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3">
                            <ShieldCheck
                                size={19}
                                className="text-green-600"
                            />

                            <span className="text-sm font-semibold capitalize text-gray-700">
                                {profile.role}
                            </span>

                            <span className="ml-auto text-xs text-gray-400">
                                Protected
                            </span>
                        </div>
                    </div>

                    {/* Save Profile */}
                    <div className="flex justify-end border-t border-gray-100 pt-5">
                        <button
                            type="submit"
                            disabled={saving}
                            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {saving ? (
                                <>
                                    <Loader2
                                        size={18}
                                        className="animate-spin"
                                    />
                                    Saving...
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

            {/* Security Settings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">

                <div className="mb-6 flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6 text-green-600" />

                    <div>
                        <h2 className="text-lg font-semibold text-gray-900">
                            Security
                        </h2>

                        <p className="text-sm text-gray-500">
                            Manage your account password.
                        </p>
                    </div>
                </div>

                <div className="space-y-4">

                    {/* Current Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Current Password
                        </label>

                        <div className="relative">
                            <input
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 pr-12 outline-none focus:border-orange-500"
                            />

                            <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                            >
                                {showCurrentPassword ? (
                                    <Eye size={20} />
                                ) : (
                                    <EyeOff size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* New Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            New Password
                        </label>

                        <div className="relative">
                            <input
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 pr-12 outline-none focus:border-orange-500"
                            />

                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                            >
                                {showNewPassword ? (
                                    <Eye size={20} />
                                ) : (
                                    <EyeOff size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Confirm New Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-gray-700">
                            Confirm New Password
                        </label>

                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 pr-12 outline-none focus:border-orange-500"
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                            >
                                {showConfirmPassword ? (
                                    <Eye size={20} />
                                ) : (
                                    <EyeOff size={20} />
                                )}
                            </button>
                        </div>
                    </div>

                    {/* Change Password */}
                    <button
                        type="button"
                        onClick={handleChangePassword}
                        disabled={changingPassword}
                        className="rounded-lg bg-orange-600 px-5 py-3 font-medium text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {changingPassword ? "Updating..." : "Change Password"}
                    </button>
                </div>
            </div>
        </div>
    );
}
