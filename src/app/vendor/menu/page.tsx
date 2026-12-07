
"use client";

import { useState } from "react";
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
    Eye,
    ArrowLeft,
    X,
} from "lucide-react";
import { toast } from "react-toastify";
import { signOut } from "@/lib/auth-client";
import { useRouter } from "next/navigation";

type MenuItem = {
    id: number;
    name: string;
    category: string;
    price: number;
    image: string;
    available: boolean;
};

const initialMenu: MenuItem[] = [
    {
        id: 1,
        name: "Classic Margherita",
        category: "Classic",
        price: 550,
        image: "https://images.unsplash.com/photo-1579751626657-72bc17010498?w=500",
        available: true,
    },
    {
        id: 2,
        name: "Chicken BBQ Pizza",
        category: "Chicken",
        price: 750,
        image: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500",
        available: true,
    },
    {
        id: 3,
        name: "Pepperoni Supreme",
        category: "Special",
        price: 850,
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500",
        available: false,
    },
    {
        id: 4,
        name: "Four Cheese Pizza",
        category: "Classic",
        price: 650,
        image: "https://images.unsplash.com/photo-1571407970349-bc81e7e96d47?w=500",
        available: true,
    },
];

const menuLinks = [
    { label: "Overview", href: "/vendor/dashboard", icon: LayoutDashboard },
    { label: "My Menu", href: "/vendor/menu", icon: Pizza },
    { label: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { label: "Reviews", href: "/vendor/reviews", icon: Star },
    { label: "Subscription", href: "/vendor/subscription", icon: CreditCard },
    { label: "Settings", href: "/vendor/settings", icon: Settings },
];

export default function VendorMenuPage() {
    const router = useRouter();

    const [menu, setMenu] = useState(initialMenu);
    const [search, setSearch] = useState("");
    const [category, setCategory] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    const [form, setForm] = useState({
        name: "",
        category: "Classic",
        price: "",
        image: "",
    });

    const filteredMenu = menu.filter((item) => {
        const matchesSearch = item.name.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = category === "All" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    const openAddForm = () => {
        setEditingId(null);
        setForm({ name: "", category: "Classic", price: "", image: "" });
        setShowForm(true);
    };

    const openEditForm = (item: MenuItem) => {
        setEditingId(item.id);
        setForm({
            name: item.name,
            category: item.category,
            price: String(item.price),
            image: item.image,
        });
        setShowForm(true);
    };

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (!form.name.trim() || !form.price || Number(form.price) <= 0) {
            toast.error("Please enter valid pizza information.");
            return;
        }

        if (editingId !== null) {
            setMenu((prev) =>
                prev.map((item) =>
                    item.id === editingId
                        ? {
                            ...item,
                            name: form.name.trim(),
                            category: form.category,
                            price: Number(form.price),
                            image: form.image || item.image,
                        }
                        : item
                )
            );
            toast.success("Pizza updated successfully!");
        } else {
            const newItem: MenuItem = {
                id: Date.now(),
                name: form.name.trim(),
                category: form.category,
                price: Number(form.price),
                image: form.image || "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500",
                available: true,
            };

            setMenu((prev) => [newItem, ...prev]);
            toast.success("Pizza added successfully!");
        }

        setShowForm(false);
    };

    const handleDelete = (id: number) => {
        if (!window.confirm("Are you sure you want to delete this pizza?")) return;

        setMenu((prev) => prev.filter((item) => item.id !== id));
        toast.success("Pizza deleted successfully!");
    };

    const toggleAvailability = (id: number) => {
        setMenu((prev) =>
            prev.map((item) =>
                item.id === id ? { ...item, available: !item.available } : item
            )
        );
        toast.success("Availability updated!");
    };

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
            <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-stone-200 bg-white lg:flex">
                <div className="flex h-20 items-center gap-3 border-b border-stone-100 px-7">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-500 text-white">
                        <Pizza size={23} />
                    </div>
                    <div>
                        <h1 className="text-xl font-black">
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

                <div className="mt-auto border-t border-stone-100 p-5">
                    <button
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-stone-500 hover:bg-red-50 hover:text-red-600"
                    >
                        <LogOut size={19} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="lg:ml-64">
                <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-stone-200 bg-white/90 px-5 backdrop-blur-xl md:px-9">
                    <div>
                        <p className="text-xs text-stone-400">Vendor Workspace</p>
                        <h2 className="text-lg font-bold">My Menu</h2>
                    </div>

                    <Link
                        href="/vendor/dashboard"
                        className="flex items-center gap-2 text-sm font-semibold text-stone-500 hover:text-orange-600"
                    >
                        <ArrowLeft size={17} />
                        Dashboard
                    </Link>
                </header>

                <div className="p-5 md:p-9">
                    {/* Heading */}
                    <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                        <div>
                            <h1 className="text-2xl font-black md:text-3xl">Pizza Menu</h1>
                            <p className="mt-2 text-sm text-stone-400">
                                Manage your pizza collection and availability.
                            </p>
                        </div>

                        <button
                            onClick={openAddForm}
                            className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-bold text-white shadow-lg shadow-orange-200 transition hover:bg-orange-600"
                        >
                            <Plus size={19} />
                            Add New Pizza
                        </button>
                    </div>

                    {/* Summary */}
                    <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
                        {[
                            { label: "Total Items", value: menu.length },
                            { label: "Available", value: menu.filter((item) => item.available).length },
                            { label: "Unavailable", value: menu.filter((item) => !item.available).length },
                        ].map((stat) => (
                            <div key={stat.label} className="rounded-2xl border border-stone-200 bg-white p-5">
                                <p className="text-sm text-stone-400">{stat.label}</p>
                                <h3 className="mt-2 text-2xl font-black">{stat.value}</h3>
                            </div>
                        ))}
                    </div>

                    {/* Search and Filter */}
                    <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 md:flex-row">
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-stone-400" size={19} />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search pizza..."
                                className="w-full rounded-xl border border-stone-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-orange-400"
                            />
                        </div>

                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            className="rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
                        >
                            <option value="All">All Categories</option>
                            <option value="Classic">Classic</option>
                            <option value="Chicken">Chicken</option>
                            <option value="Special">Special</option>
                        </select>
                    </div>

                    {/* Menu Cards */}
                    {filteredMenu.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-stone-300 bg-white py-16 text-center">
                            <Pizza className="mx-auto text-stone-300" size={40} />
                            <h3 className="mt-4 font-bold">No pizzas found</h3>
                            <p className="mt-2 text-sm text-stone-400">
                                Try another search or add a new pizza.
                            </p>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredMenu.map((item) => (
                                <div
                                    key={item.id}
                                    className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className="relative h-48 overflow-hidden bg-stone-100">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="h-full w-full object-cover transition duration-500 hover:scale-105"
                                        />
                                        <span className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-bold ${item.available
                                                ? "bg-emerald-500 text-white"
                                                : "bg-stone-800 text-white"
                                            }`}>
                                            {item.available ? "Available" : "Unavailable"}
                                        </span>
                                    </div>

                                    <div className="p-5">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <span className="text-xs font-bold uppercase tracking-wider text-orange-500">
                                                    {item.category}
                                                </span>
                                                <h3 className="mt-1 text-lg font-bold">{item.name}</h3>
                                            </div>
                                            <p className="shrink-0 text-lg font-black text-stone-900">
                                                ৳{item.price}
                                            </p>
                                        </div>

                                        <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-4">
                                            <button
                                                onClick={() => toggleAvailability(item.id)}
                                                className="text-xs font-bold text-stone-500 hover:text-orange-600"
                                            >
                                                {item.available ? "Mark Unavailable" : "Mark Available"}
                                            </button>

                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openEditForm(item)}
                                                    title="Edit"
                                                    className="rounded-lg bg-blue-50 p-2.5 text-blue-600 hover:bg-blue-100"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() => handleDelete(item.id)}
                                                    title="Delete"
                                                    className="rounded-lg bg-red-50 p-2.5 text-red-600 hover:bg-red-100"
                                                >
                                                    <Trash2 size={16} />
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
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
                    <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl md:p-8">
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="text-xl font-black">
                                    {editingId !== null ? "Edit Pizza" : "Add New Pizza"}
                                </h2>
                                <p className="mt-1 text-sm text-stone-400">
                                    Enter your pizza details below.
                                </p>
                            </div>

                            <button
                                onClick={() => setShowForm(false)}
                                className="rounded-full bg-stone-100 p-2 hover:bg-stone-200"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-semibold">Pizza Name</label>
                                <input
                                    required
                                    value={form.name}
                                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                                    placeholder="e.g. Chicken BBQ Pizza"
                                    className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">Category</label>
                                <select
                                    value={form.category}
                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                    className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-orange-400"
                                >
                                    <option>Classic</option>
                                    <option>Chicken</option>
                                    <option>Special</option>
                                </select>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">Price (৳)</label>
                                <input
                                    required
                                    type="number"
                                    min="1"
                                    value={form.price}
                                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                                    placeholder="550"
                                    className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-semibold">Image URL</label>
                                <input
                                    value={form.image}
                                    onChange={(e) => setForm({ ...form, image: e.target.value })}
                                    placeholder="https://example.com/pizza.jpg"
                                    className="w-full rounded-xl border border-stone-200 px-4 py-3 text-sm outline-none focus:border-orange-400"
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full rounded-xl bg-orange-500 py-3.5 text-sm font-bold text-white transition hover:bg-orange-600"
                            >
                                {editingId !== null ? "Update Pizza" : "Add Pizza"}
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
