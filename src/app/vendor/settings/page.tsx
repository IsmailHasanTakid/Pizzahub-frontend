
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
    LayoutDashboard,
    Pizza,
    ShoppingBag,
    Star,
    CreditCard,
    Settings,
    LogOut,
    UserRound,
    Store,
    Mail,
    Camera,
    Save,
    Loader2,
} from "lucide-react";

import { useSession, signOut, authClient } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const menuItems = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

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

    const vendorName = session?.user?.name || "Pizza Vendor";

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

            const updateData: {
                name: string;
                image: string;
                businessName?: string;
            } = {
                name: name.trim(),
                image: image.trim(),
            };

            if (profile?.role === "vendor") {
                updateData.businessName = businessName.trim();
            }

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

            setProfile(result.data);
            setName(result.data.name || "");
            setBusinessName(result.data.businessName || "");
            setImage(result.data.image || "");
            setImageError(false);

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

    // Logout
    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed. Please try again.");
        }
    };

    const showImage = image.trim() !== "" && !imageError;

    return (
        <div className="min-h-screen bg-[#faf9f6] text-stone-800">

            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">

                <div className="flex h-20 items-center gap-3 border-b border-stone-100 px-7">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                        <Pizza size={23} />
                    </div>

                    <div>
                        <h1 className="text-xl font-black tracking-tight">
                            Pizza<span className="text-orange-500">Hub</span>
                        </h1>
                        <p className="text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                            Vendor Portal
                        </p>
                    </div>
                </div>

                <div className="px-5 py-7">
                    <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                        Workspace
                    </p>

                    <nav className="space-y-1.5">
                        {menuItems.map((item) => {
                            const Icon = item.icon;
                            const active = item.href === "/vendor/settings";

                            return (
                                <Link
                                    key={item.label}
                                    href={item.href}
                                    className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${active
                                        ? "bg-orange-500 text-white shadow-lg shadow-orange-200"
                                        : "text-stone-500 hover:bg-orange-50 hover:text-orange-600"
                                        }`}
                                >
                                    <Icon size={19} />
                                    {item.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                <div className="mt-auto border-t border-stone-100 p-5">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-500 transition hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="lg:ml-64">

                {/* Topbar */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur-xl md:px-9">
                    <div>
                        <p className="text-xs font-medium text-stone-400">
                            Vendor Workspace
                        </p>
                        <h2 className="text-lg font-bold text-stone-800">
                            Profile Settings
                        </h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="hidden text-right sm:block">
                            <p className="text-sm font-bold">
                                {vendorName}
                            </p>
                            <p className="text-xs text-stone-400">
                                Vendor Account
                            </p>
                        </div>

                        <div className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-orange-100 font-bold text-orange-600">
                            {showImage ? (
                                <img
                                    src={image.trim()}
                                    alt="Profile"
                                    className="h-full w-full object-cover"
                                    onError={() => setImageError(true)}
                                />
                            ) : (
                                vendorName.charAt(0).toUpperCase()
                            )}
                        </div>
                    </div>
                </header>

                {/* Settings Content */}
                <div className="p-5 md:p-9">

                    <div className="mb-8">
                        <h1 className="text-2xl font-black text-stone-800">
                            Account Settings
                        </h1>
                        <p className="mt-2 text-sm text-stone-500">
                            Manage your personal information and business profile.
                        </p>
                    </div>

                    {loading ? (
                        <div className="flex min-h-[300px] items-center justify-center rounded-2xl border border-stone-200 bg-white">
                            <div className="text-center">
                                <Loader2
                                    size={30}
                                    className="mx-auto animate-spin text-orange-500"
                                />
                                <p className="mt-3 text-sm text-stone-400">
                                    Loading profile...
                                </p>
                            </div>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">

                            {/* Profile Card */}
                            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm">
                                <div className="mb-6">
                                    <h3 className="text-lg font-bold">
                                        Profile Picture
                                    </h3>
                                    <p className="mt-1 text-xs text-stone-400">
                                        Your profile photo will appear across PizzaHub.
                                    </p>
                                </div>

                                <div className="flex flex-col items-center text-center">
                                    <div className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border-4 border-orange-100 bg-orange-50 text-4xl font-black text-orange-500">
                                        {showImage ? (
                                            <img
                                                key={image}
                                                src={image.trim()}
                                                alt="Profile Preview"
                                                className="h-full w-full object-cover"
                                                onError={() => setImageError(true)}
                                                onLoad={() => setImageError(false)}
                                            />
                                        ) : (
                                            name.trim().charAt(0).toUpperCase() || "V"
                                        )}
                                    </div>

                                    <h3 className="mt-4 text-lg font-bold">
                                        {name || "Vendor Name"}
                                    </h3>

                                    <p className="mt-1 text-sm text-stone-400">
                                        {profile?.email}
                                    </p>

                                    <span className="mt-3 rounded-full bg-orange-50 px-4 py-1.5 text-xs font-bold capitalize text-orange-600">
                                        {profile?.role || "Vendor"}
                                    </span>
                                </div>

                                <div className="mt-7 border-t border-stone-100 pt-5">
                                    <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                                        <Camera size={16} className="text-orange-500" />
                                        Profile Image URL
                                    </label>

                                    <input
                                        type="url"
                                        value={image}
                                        onChange={(e) => {
                                            setImage(e.target.value);
                                            setImageError(false);
                                        }}
                                        placeholder="https://example.com/photo.jpg"
                                        className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                    />

                                    <p className="mt-2 text-xs leading-5 text-stone-400">
                                        Paste a publicly accessible image URL.
                                    </p>
                                </div>
                            </div>

                            {/* Profile Form */}
                            <div className="xl:col-span-2">
                                <form
                                    onSubmit={handleSave}
                                    className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8"
                                >
                                    <div className="mb-7 border-b border-stone-100 pb-5">
                                        <h3 className="text-lg font-bold">
                                            Personal Information
                                        </h3>
                                        <p className="mt-1 text-xs text-stone-400">
                                            Update your account details.
                                        </p>
                                    </div>

                                    <div className="space-y-6">

                                        {/* Name */}
                                        <div>
                                            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                                                <UserRound size={16} className="text-orange-500" />
                                                Full Name
                                            </label>

                                            <input
                                                type="text"
                                                value={name}
                                                onChange={(e) => setName(e.target.value)}
                                                placeholder="Enter your full name"
                                                required
                                                className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                            />
                                        </div>

                                        {/* Email */}
                                        <div>
                                            <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                                                <Mail size={16} className="text-orange-500" />
                                                Email Address
                                            </label>

                                            <input
                                                type="email"
                                                value={profile?.email || ""}
                                                readOnly
                                                className="w-full cursor-not-allowed rounded-xl border border-stone-200 bg-stone-100 px-4 py-3 text-sm text-stone-500 outline-none"
                                            />

                                            <p className="mt-2 text-xs text-stone-400">
                                                Email address cannot be changed here.
                                            </p>
                                        </div>

                                        {/* Business Name */}
                                        {profile?.role === "vendor" && (
                                            <div>
                                                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-stone-600">
                                                    <Store size={16} className="text-orange-500" />
                                                    Business Name
                                                </label>

                                                <input
                                                    type="text"
                                                    value={businessName}
                                                    onChange={(e) => setBusinessName(e.target.value)}
                                                    placeholder="Enter your business name"
                                                    className="w-full rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm outline-none transition focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                                                />
                                            </div>
                                        )}

                                        {/* Subscription */}
                                        <div>
                                            <label className="mb-2 block text-sm font-semibold text-stone-600">
                                                Subscription Plan
                                            </label>

                                            <div className="flex items-center justify-between rounded-xl border border-orange-100 bg-orange-50/70 px-4 py-3">
                                                <span className="text-sm font-bold capitalize text-stone-700">
                                                    {profile?.subscriptionPlan || "Free"} Plan
                                                </span>

                                                <Link
                                                    href="/vendor/subscription"
                                                    className="text-xs font-bold text-orange-600 hover:text-orange-700"
                                                >
                                                    Manage Plan
                                                </Link>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Save Button */}
                                    <div className="mt-9 flex justify-end border-t border-stone-100 pt-6">
                                        <button
                                            type="submit"
                                            disabled={saving}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-orange-100 transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                            {saving ? (
                                                <>
                                                    <Loader2 size={18} className="animate-spin" />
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
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
