
"use client";

import {
    Settings,
    ShieldCheck,
    Bell,
    User,
    Lock,
} from "lucide-react";
import { useState, useEffect } from "react";

export default function CustomerSettingsPage() {
    const [settingsLoaded, setSettingsLoaded] = useState(false);
    const [orderNotifications, setOrderNotifications] = useState(true);
    const [promotionNotifications, setPromotionNotifications] = useState(false);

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
                    <div className="flex items-center gap-4">
                        <User className="text-gray-400" size={22} />

                        <div>
                            <h3 className="font-semibold text-gray-800">
                                Personal Information
                            </h3>

                            <p className="text-sm text-gray-500">
                                Manage your name and profile picture.
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-gray-100" />

                    {/* Notifications */}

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
            <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">

                <div className="mb-6 flex items-center gap-3">
                    <ShieldCheck className="text-orange-500" size={22} />

                    <h2 className="text-lg font-bold text-gray-900">
                        Security
                    </h2>
                </div>

                <div className="flex items-center gap-4">
                    <Lock className="text-gray-400" size={22} />

                    <div>
                        <h3 className="font-semibold text-gray-800">
                            Password & Security
                        </h3>

                        <p className="text-sm text-gray-500">
                            Keep your account secure.
                        </p>
                    </div>
                </div>

            </div>

        </div>
    );
}
