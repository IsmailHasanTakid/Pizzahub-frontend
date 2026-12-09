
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
    Plus,
    Search,
    Pencil,
    Trash2,
    ArrowLeft,
    X,
    MapPin,
    ImagePlus,
    Loader2,
    Package,
    CheckCircle2,
    Clock,
    XCircle,
    Power,
    RefreshCw,
} from "lucide-react";
import { toast } from "react-toastify";
import { authClient, signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type MenuStatus = "pending" | "approved" | "rejected" | "inactive";

type MenuItem = {
    _id: string;
    itemName: string;
    category: string;
    description: string;
    price: number;
    location: string;
    images: string[];
    status: MenuStatus;
};

const menuLinks = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

const categories = ["Classic", "Chicken", "Special", "Vegetarian", "Seafood"];

const emptyForm = {
    itemName: "",
    category: "Classic",
    description: "",
    price: "",
    location: "",
};

function getStatusStyle(status: MenuStatus) {
    switch (status) {
        case "approved":
            return "bg-emerald-50 text-emerald-700 border-emerald-100";
        case "pending":
            return "bg-amber-50 text-amber-700 border-amber-100";
        case "rejected":
            return "bg-red-50 text-red-700 border-red-100";
        case "inactive":
            return "bg-stone-100 text-stone-600 border-stone-200";
        default:
            return "bg-stone-100 text-stone-600";
    }
}

function formatPrice(price: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(price);
}

export default function VendorMenuPage() {
    const router = useRouter();

    const [menu, setMenu] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [togglingId, setTogglingId] = useState<string | null>(null);

    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [statusFilter, setStatusFilter] = useState("All");

    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);

    const [form, setForm] = useState(emptyForm);
    const [selectedImages, setSelectedImages] = useState<File[]>([]);

    // Get authentication token
    const getToken = async () => {
        const { data, error } = await authClient.token();

        if (error || !data?.token) {
            throw new Error("Authentication required. Please sign in again.");
        }

        return data.token;
    };

    // Fetch vendor menu items

    const fetchMenuItems = async () => {
        try {
            setLoading(true);

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/api/menu?page=1&limit=50`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            console.log("Menu API Response:", result);

            if (!response.ok) {
                throw new Error(result.message || "Failed to fetch menu items");
            }

            setMenu(result.data || []);

        } catch (error) {
            console.error("Fetch Menu Error:", error);
            toast.error(
                error instanceof Error ? error.message : "Something went wrong"
            );
        } finally {
            setLoading(false);
        }
    };


    useEffect(() => {
        fetchMenuItems();
    }, []);



    // Filter menu items
    const filteredMenu = menu.filter((item) => {
        const itemName = (item.itemName || item.name || "").toLowerCase();
        const itemCategory = (item.category || "").toLowerCase();

        const matchesSearch = itemName.includes(search.toLowerCase());

        const matchesCategory =
            category === "All" ||
            itemCategory === category.toLowerCase();


        const matchesStatus =
            statusFilter === "All" ||
            item.status === statusFilter;


        return matchesSearch && matchesCategory && matchesStatus;
    });

    // Summary statistics
    const totalItems = menu.length;
    const approvedItems = menu.filter(
        (item) => item.status === "approved"
    ).length;
    const pendingItems = menu.filter(
        (item) => item.status === "pending"
    ).length;
    const rejectedItems = menu.filter(
        (item) => item.status === "rejected"
    ).length;

    // Open add form
    const openAddForm = () => {
        setEditingId(null);
        setForm(emptyForm);
        setSelectedImages([]);
        setShowForm(true);
    };

    // Open edit form
    const openEditForm = (item: MenuItem) => {
        setEditingId(item._id);

        setForm({
            itemName: item.itemName,
            category: item.category,
            description: item.description || "",
            price: String(item.price),
            location: item.location || "",
        });

        setSelectedImages([]);
        setShowForm(true);
    };

    // Handle image selection
    const handleImageChange = (files: FileList | null) => {
        if (!files) return;

        const newFiles = Array.from(files);

        if (newFiles.length > 4) {
            toast.error("You can upload a maximum of 4 images.");
            return;
        }

        const validTypes = ["image/jpeg", "image/png", "image/webp"];

        for (const file of newFiles) {
            if (!validTypes.includes(file.type)) {
                toast.error("Only JPG, PNG and WEBP images are allowed.");
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                toast.error("Each image must be smaller than 5MB.");
                return;
            }
        }

        setSelectedImages(newFiles);
    };

    // Add or update menu item
    const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (
            !form.itemName.trim() ||
            !form.description.trim() ||
            !form.location.trim() ||
            !form.price ||
            Number(form.price) <= 0
        ) {
            toast.error("Please complete all required fields.");
            return;
        }

        if (Number(form.price) > 10000) {
            toast.error("Price cannot exceed $10,000.");
            return;
        }

        if (!editingId && selectedImages.length === 0) {
            toast.error("Please select at least one pizza image.");
            return;
        }

        try {
            setSaving(true);

            const token = await getToken();
            const formData = new FormData();

            formData.append("itemName", form.itemName.trim());
            formData.append("category", form.category);
            formData.append("description", form.description.trim());
            formData.append("price", form.price);
            formData.append("location", form.location.trim());

            selectedImages.forEach((file) => {
                formData.append("images", file);
            });

            const url = editingId
                ? `${API_URL}/api/menu/${editingId}`
                : `${API_URL}/api/menu`;

            const response = await fetch(url, {
                method: editingId ? "PATCH" : "POST",
                headers: {
                    Authorization: `Bearer ${token}`,
                },
                body: formData,
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to save menu item.");
            }

            toast.success(
                editingId
                    ? "Pizza updated successfully!"
                    : "Pizza submitted for admin approval!"
            );

            setShowForm(false);
            setForm(emptyForm);
            setSelectedImages([]);

            await fetchMenuItems();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    };

    // Delete menu item
    const handleDelete = async (id: string) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this pizza?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/api/menu/${id}`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to delete pizza.");
            }

            setMenu((prev) => prev.filter((item) => item._id !== id));

            toast.success("Pizza deleted successfully!");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete pizza."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Toggle approved/inactive status
    const toggleAvailability = async (item: MenuItem) => {
        if (item.status !== "approved" && item.status !== "inactive") {
            toast.info("Only approved pizzas can change availability.");
            return;
        }

        const newStatus: MenuStatus =
            item.status === "approved" ? "inactive" : "approved";

        try {
            setTogglingId(item._id);

            const token = await getToken();

            const response = await fetch(
                `${API_URL}/api/menu/${item._id}`,
                {
                    method: "PATCH",
                    headers: {
                        Authorization: `Bearer ${token}`,
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        status: newStatus,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to update availability."
                );
            }

            setMenu((prev) =>
                prev.map((menuItem) =>
                    menuItem._id === item._id
                        ? { ...menuItem, status: newStatus }
                        : menuItem
                )
            );

            toast.success(
                newStatus === "approved"
                    ? "Pizza is now available."
                    : "Pizza is now unavailable."
            );
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Availability update failed."
            );
        } finally {
            setTogglingId(null);
        }
    };

    // Logout
    const handleLogout = async () => {
        try {
            await signOut();
            toast.success("Logged out successfully!");
            router.replace("/sign-in");
        } catch {
            toast.error("Logout failed.");
        }
    };

    return (
        <div className="min-h-screen bg-[#faf9f6] text-stone-800">

            {/* Sidebar */}
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200/80 bg-white lg:flex">
                <div className="flex h-20 items-center gap-3 border-b border-stone-100 px-7">
                    <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-orange-400 to-orange-600 text-white shadow-lg shadow-orange-200">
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

                <nav className="space-y-1.5 px-5 py-7">
                    <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-stone-400">
                        Workspace
                    </p>

                    {menuLinks.map((item) => {
                        const Icon = item.icon;
                        const active = item.href === "/vendor/menu";

                        return (
                            <Link
                                key={item.label}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${active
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

                {/* Header */}
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-stone-200/80 bg-white/90 px-5 backdrop-blur-xl md:px-9">
                    <div>
                        <p className="text-xs font-medium text-stone-400">
                            Vendor Workspace
                        </p>
                        <h2 className="text-lg font-bold">My Menu</h2>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={fetchMenuItems}
                            disabled={loading}
                            className="rounded-xl border border-stone-200 p-2.5 text-stone-500 transition hover:bg-orange-50 hover:text-orange-600"
                            title="Refresh menu"
                        >
                            <RefreshCw
                                size={18}
                                className={loading ? "animate-spin" : ""}
                            />
                        </button>

                        <Link
                            href="/vendor/dashboard"
                            className="flex items-center gap-2 text-sm font-semibold text-stone-500 transition hover:text-orange-600"
                        >
                            <ArrowLeft size={17} />
                            <span className="hidden sm:inline">Dashboard</span>
                        </Link>
                    </div>
                </header>

                <div className="p-5 md:p-9">

                    {/* Page Heading */}
                    <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                                    Menu Management
                                </span>
                            </div>

                            <h1 className="text-3xl font-black tracking-tight md:text-4xl">
                                Your Pizza Menu
                            </h1>

                            <p className="mt-2 text-sm text-stone-400">
                                Manage your pizzas, prices and availability.
                            </p>
                        </div>

                        <button
                            onClick={openAddForm}
                            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 px-6 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:-translate-y-0.5 hover:shadow-xl"
                        >
                            <Plus size={19} />
                            Add New Pizza
                        </button>
                    </div>

                    {/* Statistics */}
                    <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                        {[
                            {
                                label: "Total Items",
                                value: totalItems,
                                icon: Package,
                                color: "bg-orange-50 text-orange-600",
                            },
                            {
                                label: "Approved",
                                value: approvedItems,
                                icon: CheckCircle2,
                                color: "bg-emerald-50 text-emerald-600",
                            },
                            {
                                label: "Pending Review",
                                value: pendingItems,
                                icon: Clock,
                                color: "bg-amber-50 text-amber-600",
                            },
                            {
                                label: "Rejected",
                                value: rejectedItems,
                                icon: XCircle,
                                color: "bg-red-50 text-red-600",
                            },
                        ].map((stat) => {
                            const Icon = stat.icon;

                            return (
                                <div
                                    key={stat.label}
                                    className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-medium text-stone-400">
                                            {stat.label}
                                        </p>
                                        <div className={`rounded-xl p-3 ${stat.color}`}>
                                            <Icon size={20} />
                                        </div>
                                    </div>

                                    <h3 className="mt-4 text-3xl font-black tracking-tight">
                                        {stat.value}
                                    </h3>
                                </div>
                            );
                        })}
                    </div>

                    {/* Search and Filters */}
                    <div className="mb-7 rounded-2xl border border-stone-200/80 bg-white p-4 shadow-sm">
                        <div className="flex flex-col gap-3 lg:flex-row">
                            <div className="relative flex-1">
                                <Search
                                    className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400"
                                    size={19}
                                />

                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search your pizzas..."
                                    className="w-full rounded-xl border border-stone-200 bg-stone-50/50 py-3.5 pl-11 pr-4 text-sm outline-none transition focus:border-orange-400 focus:bg-white focus:ring-4 focus:ring-orange-50"
                                />
                            </div>

                            <select
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-orange-400"
                            >
                                <option value="All">All Categories</option>
                                {categories.map((item) => (
                                    <option key={item} value={item}>
                                        {item}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-orange-400"
                            >
                                <option value="All">All Status</option>
                                <option value="approved">Approved</option>
                                <option value="pending">Pending</option>
                                <option value="rejected">Rejected</option>
                                <option value="inactive">Inactive</option>
                            </select>
                        </div>

                        <div className="mt-3 flex items-center justify-between text-xs text-stone-400">
                            <span>
                                Showing {filteredMenu.length} of {menu.length} items
                            </span>

                            {(search || category !== "All" || statusFilter !== "All") && (
                                <button
                                    onClick={() => {
                                        setSearch("");
                                        setCategory("All");
                                        setStatusFilter("All");
                                    }}
                                    className="font-semibold text-orange-600 hover:text-orange-700"
                                >
                                    Clear filters
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Loading */}
                    {loading ? (
                        <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-stone-200 bg-white">
                            <Loader2 size={36} className="animate-spin text-orange-500" />
                            <p className="mt-4 text-sm font-semibold text-stone-500">
                                Loading your menu...
                            </p>
                        </div>
                    ) : filteredMenu.length === 0 ? (

                        /* Empty State */
                        <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-5 py-20 text-center">
                            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-orange-50 text-orange-400">
                                <Pizza size={32} />
                            </div>

                            <h3 className="mt-5 text-xl font-black">
                                {menu.length === 0
                                    ? "Your menu is empty"
                                    : "No pizzas found"}
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-sm text-stone-400">
                                {menu.length === 0
                                    ? "Start building your menu by adding your first delicious pizza."
                                    : "Try another search or change your filters."}
                            </p>

                            {menu.length === 0 && (
                                <button
                                    onClick={openAddForm}
                                    className="mt-6 inline-flex items-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
                                >
                                    <Plus size={18} />
                                    Add Your First Pizza
                                </button>
                            )}
                        </div>

                    ) : (

                        /* Menu Cards */
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredMenu.map((item) => (
                                <div
                                    key={item._id}
                                    className="group overflow-hidden rounded-2xl border border-stone-200/80 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl"
                                >
                                    <div className="relative h-52 overflow-hidden bg-stone-100">
                                        {item.images?.[0] ? (
                                            <img
                                                src={item.images[0]}
                                                alt={item.itemName}
                                                className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                                            />
                                        ) : (
                                            <div className="flex h-full items-center justify-center text-stone-300">
                                                <Pizza size={45} />
                                            </div>
                                        )}

                                        <span
                                            className={`absolute right-3 top-3 rounded-full border px-3 py-1.5 text-[11px] font-bold capitalize backdrop-blur-md ${getStatusStyle(item.status)}`}
                                        >
                                            {item.status}
                                        </span>

                                        <div className="absolute bottom-3 left-3 rounded-lg bg-black/60 px-3 py-1.5 text-xs font-bold text-white backdrop-blur">
                                            {item.category}
                                        </div>
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="min-w-0">
                                                <h3 className="truncate text-lg font-black">
                                                    {item.itemName || item.name || "Unnamed Item"}
                                                </h3>

                                                <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-400">
                                                    <MapPin size={14} />
                                                    <span className="truncate">
                                                        {item.location}
                                                    </span>
                                                </div>
                                            </div>

                                            <p className="shrink-0 text-lg font-black text-orange-600">
                                                {formatPrice(item.price)}
                                            </p>
                                        </div>

                                        <p className="mt-3 line-clamp-2 min-h-10 text-xs leading-5 text-stone-400">
                                            {item.description}
                                        </p>

                                        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                                            <button
                                                onClick={() => toggleAvailability(item)}
                                                disabled={
                                                    togglingId === item._id ||
                                                    (item.status !== "approved" &&
                                                        item.status !== "inactive")
                                                }
                                                className="flex items-center gap-1.5 text-xs font-bold text-stone-500 transition hover:text-orange-600 disabled:cursor-not-allowed disabled:opacity-40"
                                            >
                                                {togglingId === item._id ? (
                                                    <Loader2 size={15} className="animate-spin" />
                                                ) : (
                                                    <Power size={15} />
                                                )}

                                                {item.status === "approved"
                                                    ? "Deactivate"
                                                    : item.status === "inactive"
                                                        ? "Activate"
                                                        : "Not available"}
                                            </button>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openEditForm(item)}
                                                    title="Edit pizza"
                                                    className="rounded-xl bg-blue-50 p-2.5 text-blue-600 transition hover:bg-blue-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(item._id)}
                                                    disabled={deletingId === item._id}
                                                    title="Delete pizza"
                                                    className="rounded-xl bg-red-50 p-2.5 text-red-600 transition hover:bg-red-100 disabled:opacity-50"
                                                >
                                                    {deletingId === item._id ? (
                                                        <Loader2 size={16} className="animate-spin" />
                                                    ) : (
                                                        <Trash2 size={16} />
                                                    )}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </main>

            {/* Add / Edit Modal */}
            {showForm && (
                <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-stone-950/60 p-4 backdrop-blur-sm">
                    <div className="my-auto max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white shadow-2xl">

                        {/* Modal Header */}
                        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-stone-100 bg-white px-6 py-5 md:px-8">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-[2px] text-orange-500">
                                    Menu Management
                                </span>

                                <h2 className="mt-1 text-2xl font-black">
                                    {editingId ? "Edit Pizza" : "Add New Pizza"}
                                </h2>

                                <p className="mt-1 text-xs text-stone-400">
                                    Fill in the details of your delicious pizza.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowForm(false)}
                                disabled={saving}
                                className="rounded-full bg-stone-100 p-2.5 text-stone-500 transition hover:bg-stone-200"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-5 p-6 md:p-8">

                            <div>
                                <label className="mb-2 block text-sm font-bold">
                                    Pizza Name *
                                </label>

                                <input
                                    required
                                    value={form.itemName}
                                    onChange={(e) =>
                                        setForm({ ...form, itemName: e.target.value })
                                    }
                                    placeholder="e.g. Chicken BBQ Pizza"
                                    className="w-full rounded-xl border border-stone-200 px-4 py-3.5 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-50"
                                />
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Category *
                                    </label>

                                    <select
                                        value={form.category}
                                        onChange={(e) =>
                                            setForm({ ...form, category: e.target.value })
                                        }
                                        className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-orange-400"
                                    >
                                        {categories.map((item) => (
                                            <option key={item} value={item}>
                                                {item}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-bold">
                                        Price (USD) *
                                    </label>

                                    <input
                                        required
                                        type="number"
                                        min="0.01"
                                        max="10000"
                                        step="0.01"
                                        value={form.price}
                                        onChange={(e) =>
                                            setForm({ ...form, price: e.target.value })
                                        }
                                        placeholder="12.99"
                                        className="w-full rounded-xl border border-stone-200 px-4 py-3.5 text-sm outline-none focus:border-orange-400"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold">
                                    Location *
                                </label>

                                <input
                                    required
                                    value={form.location}
                                    onChange={(e) =>
                                        setForm({ ...form, location: e.target.value })
                                    }
                                    placeholder="e.g. Dhaka, Bangladesh"
                                    className="w-full rounded-xl border border-stone-200 px-4 py-3.5 text-sm outline-none focus:border-orange-400"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-bold">
                                    Description *
                                </label>

                                <textarea
                                    required
                                    rows={4}
                                    value={form.description}
                                    onChange={(e) =>
                                        setForm({ ...form, description: e.target.value })
                                    }
                                    placeholder="Describe your pizza, ingredients and taste..."
                                    className="w-full resize-none rounded-xl border border-stone-200 px-4 py-3.5 text-sm outline-none transition focus:border-orange-400 focus:ring-4 focus:ring-orange-50"
                                />
                            </div>

                            {/* Image Upload */}
                            <div>
                                <label className="mb-2 block text-sm font-bold">
                                    Pizza Images {!editingId && "*"}
                                </label>

                                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 px-5 py-8 text-center transition hover:border-orange-400 hover:bg-orange-50/50">
                                    <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                                        <ImagePlus size={25} />
                                    </div>

                                    <p className="mt-3 text-sm font-bold text-stone-700">
                                        Click to upload images
                                    </p>

                                    <p className="mt-1 text-xs text-stone-400">
                                        JPG, PNG or WEBP · Maximum 4 images · 5MB each
                                    </p>

                                    <input
                                        type="file"
                                        accept="image/jpeg,image/png,image/webp"
                                        multiple
                                        className="hidden"
                                        onChange={(e) =>
                                            handleImageChange(e.target.files)
                                        }
                                    />
                                </label>

                                {selectedImages.length > 0 && (
                                    <div className="mt-3 rounded-xl bg-orange-50 p-3">
                                        <p className="text-xs font-bold text-orange-700">
                                            {selectedImages.length} image(s) selected
                                        </p>

                                        <div className="mt-2 space-y-1">
                                            {selectedImages.map((file, index) => (
                                                <p
                                                    key={`${file.name}-${index}`}
                                                    className="truncate text-xs text-stone-600"
                                                >
                                                    {file.name}
                                                </p>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {editingId && selectedImages.length === 0 && (
                                    <p className="mt-2 text-xs text-stone-400">
                                        Leave empty to keep the existing images.
                                    </p>
                                )}
                            </div>

                            {!editingId && (
                                <div className="rounded-xl border border-amber-100 bg-amber-50 p-4">
                                    <div className="flex items-start gap-3">
                                        <Clock
                                            size={19}
                                            className="mt-0.5 shrink-0 text-amber-600"
                                        />

                                        <div>
                                            <p className="text-sm font-bold text-amber-800">
                                                Admin Approval Required
                                            </p>

                                            <p className="mt-1 text-xs leading-5 text-amber-700">
                                                Your new pizza will remain pending until an admin reviews and approves it.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                                <button
                                    type="button"
                                    onClick={() => setShowForm(false)}
                                    disabled={saving}
                                    className="flex-1 rounded-xl border border-stone-200 py-3.5 text-sm font-bold text-stone-600 transition hover:bg-stone-50 disabled:opacity-50"
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-orange-500 to-orange-600 py-3.5 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <>
                                            <Loader2 size={18} className="animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            {editingId ? "Update Pizza" : "Submit Pizza"}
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
