
"use client";

import {
    Settings,
    ShieldCheck,
    Bell,
    User,
    Eye,
    EyeOff,
    ChevronRight,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { toast } from "react-toastify";

export default function CustomerSettingsPage() {
    const [settingsLoaded, setSettingsLoaded] = useState(false);
    const [orderNotifications, setOrderNotifications] = useState(true);
    const [promotionNotifications, setPromotionNotifications] = useState(false);

    // Password form states
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [changingPassword, setChangingPassword] = useState(false);

    // Password visibility states
    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Load saved preferences
    useEffect(() => {
        const savedSettings = localStorage.getItem("customer-notifications");

        if (savedSettings) {
            try {
                const settings = JSON.parse(savedSettings);

                setOrderNotifications(settings.orderNotifications ?? true);
                setPromotionNotifications(settings.promotionNotifications ?? false);
            } catch {
                localStorage.removeItem("customer-notifications");
            }
        }

        setSettingsLoaded(true);
    }, []);

    // Save preferences
    useEffect(() => {
        if (!settingsLoaded) return;

        localStorage.setItem(
            "customer-notifications",
            JSON.stringify({
                orderNotifications,
                promotionNotifications,
            })
        );
    }, [orderNotifications, promotionNotifications, settingsLoaded]);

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

    return (
        <div className="mx-auto max-w-4xl space-y-8">

            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
                    Settings
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Manage your account preferences and security.
                </p>
            </div>

            {/* Account Settings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-3">
                    <Settings className="text-orange-500" size={22} />

                    <h2 className="text-lg font-bold text-gray-900">
                        Account Settings
                    </h2>
                </div>

                <div className="space-y-5">

                    {/* Profile */}
                    <Link
                        href="/customer/profile"
                        className="flex items-center justify-between rounded-xl border border-gray-200 p-4 transition hover:bg-gray-50 dark:border-gray-700 dark:hover:bg-gray-800"
                    >
                        <div className="flex items-center gap-3">
                            <User className="h-5 w-5" />

                            <div>
                                <h3 className="font-medium">Personal Information</h3>
                                <p className="text-sm text-gray-500">
                                    Manage your profile information.
                                </p>
                            </div>
                        </div>

                        <ChevronRight className="h-5 w-5" />
                    </Link>

                    <div className="border-t border-gray-100" />

                    {/* Notifications */}
                    <div>
                        <div className="flex items-center gap-4">
                            <Bell className="text-gray-400" size={22} />

                            <div>
                                <h3 className="font-semibold text-gray-800">
                                    Notifications
                                </h3>

                                <p className="text-sm text-gray-500">
                                    Manage your notification preferences.
                                </p>
                            </div>
                        </div>

                        <div className="mt-5 space-y-4 pl-9">

                            {/* Order Notifications */}
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-800">
                                        Order Updates
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Receive updates about your orders.
                                    </p>
                                </div>

                                <input
                                    type="checkbox"
                                    checked={orderNotifications}
                                    onChange={(e) =>
                                        setOrderNotifications(e.target.checked)
                                    }
                                    className="h-5 w-5 accent-orange-500"
                                />
                            </div>

                            {/* Promotion Notifications */}
                            <div className="flex items-center justify-between gap-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-800">
                                        Promotions & Offers
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Receive special offers and promotions.
                                    </p>
                                </div>

                                <input
                                    type="checkbox"
                                    checked={promotionNotifications}
                                    onChange={(e) =>
                                        setPromotionNotifications(e.target.checked)
                                    }
                                    className="h-5 w-5 accent-orange-500"
                                />
                            </div>

                        </div>
                    </div>

                </div>
            </div>

            {/* Security Settings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-700 dark:bg-gray-900">

                <div className="mb-6 flex items-center gap-3">
                    <ShieldCheck className="h-6 w-6 text-green-600" />

                    <div>
                        <h2 className="text-lg font-semibold">Security</h2>
                        <p className="text-sm text-gray-500">
                            Manage your account password.
                        </p>
                    </div>
                </div>

                <div className="space-y-4">

                    {/* Current Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Current Password
                        </label>

                        <div className="relative">
                            <input
                                type={showCurrentPassword ? "text" : "password"}
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                placeholder="Enter current password"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 pr-12 outline-none focus:border-orange-500 dark:border-gray-700"
                            />

                            <button
                                type="button"
                                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showCurrentPassword ? "Hide current password" : "Show current password"}
                            >
                                {showCurrentPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* New Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            New Password
                        </label>

                        <div className="relative">
                            <input
                                type={showNewPassword ? "text" : "password"}
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                placeholder="Enter new password"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 pr-12 outline-none focus:border-orange-500 dark:border-gray-700"
                            />

                            <button
                                type="button"
                                onClick={() => setShowNewPassword(!showNewPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                            >
                                {showNewPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                            </button>
                        </div>
                    </div>

                    {/* Confirm New Password */}
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Confirm New Password
                        </label>

                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Confirm new password"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-3 pr-12 outline-none focus:border-orange-500 dark:border-gray-700"
                            />

                            <button
                                type="button"
                                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500"
                                aria-label={showConfirmPassword ? "Hide confirm password" : "Show confirm password"}
                            >
                                {showConfirmPassword ? <Eye size={20} /> : <EyeOff size={20} />}
                            </button>
                        </div>
                    </div>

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
