"use client";

import { useCallback, useEffect, useState } from "react";
import {
    MapPin,
    Plus,
    Loader2,
    X,
    Pencil,
    Trash2,
    Home,
    BriefcaseBusiness,
    MapPinned,
    Sparkles,
    CheckCircle2,
    Phone,
    Building2,
    Save,
    Navigation,
    Hash,
} from "lucide-react";
import { toast } from "react-toastify";
import { apiFetch } from "@/lib/api";

interface Address {
    _id: string;
    fullName: string;
    phone: string;
    label: string;
    address: string;
    area: string;
    city: string;
    postalCode: string;
    isDefault: boolean;
}

interface AddressResponse {
    data: Address[];
}

const initialForm = {
    fullName: "",
    phone: "",
    label: "Home",
    address: "",
    area: "",
    city: "",
    postalCode: "",
};

export default function AddressesPage() {
    const [addresses, setAddresses] = useState<Address[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState<string | null>(null);

    const fetchAddresses = useCallback(async () => {
        try {
            setLoading(true);

            const result = await apiFetch<AddressResponse>(
                "/api/addresses/my"
            );

            setAddresses(result.data || []);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load addresses."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchAddresses();
    }, [fetchAddresses]);

    const handleEdit = (item: Address) => {
        setForm({
            fullName: item.fullName,
            phone: item.phone,
            label: item.label,
            address: item.address,
            area: item.area,
            city: item.city,
            postalCode: item.postalCode,
        });

        setEditingId(item._id);
        setShowForm(true);
    };

    const handleDelete = async (id: string) => {
        if (!window.confirm("Are you sure you want to delete this address?")) {
            return;
        }

        try {
            await apiFetch(`/api/addresses/${id}`, {
                method: "DELETE",
            });

            toast.success("Address deleted successfully.");
            await fetchAddresses();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete address."
            );
        }
    };

    const handleSetDefault = async (id: string) => {
        try {
            await apiFetch(`/api/addresses/${id}/default`, {
                method: "PATCH",
            });

            toast.success("Default address updated.");
            await fetchAddresses();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to update default address."
            );
        }
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        try {
            setSaving(true);

            if (editingId) {
                await apiFetch(`/api/addresses/${editingId}`, {
                    method: "PATCH",
                    body: form,
                });

                toast.success("Address updated successfully.");
            } else {
                await apiFetch("/api/addresses", {
                    method: "POST",
                    body: form,
                });

                toast.success("Address added successfully.");
            }

            setForm(initialForm);
            setEditingId(null);
            setShowForm(false);

            await fetchAddresses();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to save address."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
    ) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value,
        });
    };

    const getAddressIcon = (label: string) => {
        switch (label) {
            case "Home":
                return Home;
            case "Office":
                return BriefcaseBusiness;
            default:
                return MapPinned;
        }
    };

    return (
        <div className="min-h-screen min-w-0 bg-[#F5F6FC] text-slate-800">
            <div className="mx-auto w-full max-w-7xl space-y-7 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">

                {/* Header */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5">
                            <Sparkles className="h-3.5 w-3.5 text-indigo-600" />
                            <span className="text-[11px] font-bold uppercase tracking-[0.15em] text-indigo-700">
                                Delivery Management
                            </span>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-200">
                                <MapPin className="h-6 w-6" />
                            </div>

                            <div className="min-w-0">
                                <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl lg:text-4xl">
                                    My Addresses
                                </h1>

                                <p className="mt-1 text-sm text-slate-500">
                                    Manage your saved delivery locations.
                                </p>
                            </div>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setShowForm(!showForm);
                            setEditingId(null);
                            setForm(initialForm);
                        }}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-bold shadow-lg transition duration-200 hover:-translate-y-0.5 sm:w-auto ${showForm
                            ? "border border-slate-200 bg-white text-slate-700 shadow-slate-200/50 hover:bg-slate-50"
                            : "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-indigo-200 hover:shadow-indigo-300"
                            }`}
                    >
                        {showForm ? (
                            <X className="h-4 w-4" />
                        ) : (
                            <Plus className="h-4 w-4" />
                        )}

                        {showForm ? "Close Form" : "Add New Address"}
                    </button>
                </div>

                {/* Summary Banner */}
                <div className="relative isolate overflow-hidden rounded-3xl bg-gradient-to-br from-[#172554] via-[#312E81] to-[#4C1D95] p-6 text-white shadow-xl shadow-indigo-950/10 sm:p-8">
                    <div className="pointer-events-none absolute -right-12 -top-20 -z-10 h-64 w-64 rounded-full bg-violet-400/20 blur-3xl" />
                    <div className="pointer-events-none absolute -bottom-24 left-1/3 -z-10 h-56 w-56 rounded-full bg-cyan-400/10 blur-3xl" />

                    <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                        <div>
                            <div className="flex items-center gap-2 text-indigo-200">
                                <Navigation className="h-4 w-4" />
                                <span className="text-xs font-bold uppercase tracking-[0.18em]">
                                    Your Delivery Locations
                                </span>
                            </div>

                            <h2 className="mt-4 text-2xl font-extrabold tracking-tight sm:text-3xl">
                                Delivery, made easier.
                            </h2>

                            <p className="mt-2 max-w-lg text-sm leading-6 text-indigo-100/80">
                                Keep your delivery information organized
                                and ready for your next order.
                            </p>

                            <div className="mt-5 flex flex-wrap items-center gap-3">
                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                                    <MapPin className="h-3.5 w-3.5 text-cyan-300" />
                                    {addresses.length}{" "}
                                    {addresses.length === 1
                                        ? "Saved Address"
                                        : "Saved Addresses"}
                                </span>

                                <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md">
                                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-300" />
                                    {addresses.filter((item) => item.isDefault).length}{" "}
                                    Default
                                </span>
                            </div>
                        </div>

                        <div className="flex h-20 w-20 shrink-0 items-center justify-center self-start rounded-3xl border border-white/15 bg-white/10 shadow-inner backdrop-blur-md sm:h-24 sm:w-24 sm:self-center">
                            <MapPinned className="h-10 w-10 text-white sm:h-12 sm:w-12" />
                        </div>
                    </div>
                </div>

                {/* Address Form */}
                {showForm && (
                    <form
                        onSubmit={handleSubmit}
                        className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
                    >
                        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 bg-gradient-to-r from-indigo-50/80 to-violet-50/50 px-5 py-5 sm:flex-row sm:items-center sm:px-7">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-indigo-600 shadow-sm">
                                    {editingId ? (
                                        <Pencil className="h-5 w-5" />
                                    ) : (
                                        <Plus className="h-5 w-5" />
                                    )}
                                </div>

                                <div>
                                    <h2 className="text-lg font-extrabold text-slate-900">
                                        {editingId
                                            ? "Edit Address"
                                            : "Add New Address"}
                                    </h2>

                                    <p className="mt-0.5 text-xs text-slate-500">
                                        Enter your delivery information below.
                                    </p>
                                </div>
                            </div>

                            <span className="w-fit rounded-full border border-indigo-100 bg-white px-3 py-1.5 text-xs font-bold text-indigo-700">
                                {editingId ? "Editing" : "New Address"}
                            </span>
                        </div>

                        <div className="space-y-6 p-5 sm:p-7">
                            {/* Personal Information */}
                            <div>
                                <div className="mb-4 flex items-center gap-2">
                                    <div className="h-5 w-1 rounded-full bg-indigo-600" />
                                    <h3 className="text-sm font-extrabold text-slate-800">
                                        Personal Information
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            Full Name
                                        </label>

                                        <input
                                            name="fullName"
                                            value={form.fullName}
                                            onChange={handleChange}
                                            required
                                            placeholder="Enter your name"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            Phone Number
                                        </label>

                                        <div className="relative">
                                            <Phone className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                            <input
                                                name="phone"
                                                value={form.phone}
                                                onChange={handleChange}
                                                required
                                                placeholder="01XXXXXXXXX"
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            Address Label
                                        </label>

                                        <select
                                            name="label"
                                            value={form.label}
                                            onChange={handleChange}
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                        >
                                            <option value="Home">Home</option>
                                            <option value="Office">Office</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div className="h-px bg-slate-100" />

                            {/* Delivery Information */}
                            <div>
                                <div className="mb-4 flex items-center gap-2">
                                    <div className="h-5 w-1 rounded-full bg-violet-600" />
                                    <h3 className="text-sm font-extrabold text-slate-800">
                                        Delivery Information
                                    </h3>
                                </div>

                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div className="sm:col-span-2">
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            Street Address
                                        </label>

                                        <div className="relative">
                                            <MapPin className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                            <input
                                                name="address"
                                                value={form.address}
                                                onChange={handleChange}
                                                required
                                                placeholder="House, Road, Street"
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            Area
                                        </label>

                                        <input
                                            name="area"
                                            value={form.area}
                                            onChange={handleChange}
                                            required
                                            placeholder="Enter area"
                                            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            City
                                        </label>

                                        <div className="relative">
                                            <Building2 className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                            <input
                                                name="city"
                                                value={form.city}
                                                onChange={handleChange}
                                                required
                                                placeholder="Enter city"
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="mb-2 block text-xs font-bold text-slate-600">
                                            Postal Code
                                        </label>

                                        <div className="relative">
                                            <Hash className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

                                            <input
                                                name="postalCode"
                                                value={form.postalCode}
                                                onChange={handleChange}
                                                placeholder="Enter postal code"
                                                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Form Actions */}
                            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowForm(false);
                                        setEditingId(null);
                                        setForm(initialForm);
                                    }}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50"
                                >
                                    <X className="h-4 w-4" />
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    disabled={saving}
                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-indigo-300 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {saving ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Save className="h-4 w-4" />
                                    )}

                                    {saving
                                        ? "Saving..."
                                        : editingId
                                            ? "Update Address"
                                            : "Save Address"}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* Address List Header */}
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                    <div>
                        <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                            Saved Locations
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Your available delivery addresses.
                        </p>
                    </div>

                    {!loading && addresses.length > 0 && (
                        <span className="inline-flex w-fit items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-600">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            {addresses.length}{" "}
                            {addresses.length === 1 ? "Location" : "Locations"}
                        </span>
                    )}
                </div>

                {/* Address List */}
                {loading ? (
                    <div className="flex min-h-[240px] flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50">
                            <Loader2
                                className="animate-spin text-indigo-600"
                                size={28}
                            />
                        </div>

                        <p className="mt-4 text-sm font-bold text-slate-700">
                            Loading your addresses...
                        </p>

                        <p className="mt-1 text-xs text-slate-400">
                            Please wait a moment.
                        </p>
                    </div>
                ) : addresses.length === 0 ? (
                    <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-5 py-16 text-center shadow-sm sm:py-20">
                        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-indigo-50 to-violet-100">
                            <MapPin className="h-9 w-9 text-indigo-600" />
                        </div>

                        <h2 className="mt-6 text-xl font-extrabold text-slate-900">
                            No Addresses Yet
                        </h2>

                        <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">
                            You haven't added any delivery locations.
                            Add your first address to make future orders easier.
                        </p>

                        <button
                            type="button"
                            onClick={() => {
                                setShowForm(true);
                                setEditingId(null);
                                setForm(initialForm);
                            }}
                            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:shadow-indigo-300"
                        >
                            <Plus className="h-4 w-4" />
                            Add Your First Address
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                        {addresses.map((item) => {
                            const AddressIcon = getAddressIcon(item.label);

                            return (
                                <div
                                    key={item._id}
                                    className="group relative overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-950/10 sm:p-6"
                                >
                                    <div className="pointer-events-none absolute -right-12 -top-12 h-36 w-36 rounded-full bg-indigo-50/70 opacity-0 blur-2xl transition duration-500 group-hover:opacity-100" />

                                    <div className="relative">
                                        {/* Card Header */}
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-50 to-violet-100 text-indigo-600 transition group-hover:from-indigo-600 group-hover:to-violet-600 group-hover:text-white">
                                                    <AddressIcon className="h-5 w-5" />
                                                </div>

                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className="text-base font-extrabold text-slate-900">
                                                            {item.label}
                                                        </h3>

                                                        {item.isDefault && (
                                                            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                                                <CheckCircle2 className="h-3 w-3" />
                                                                Default
                                                            </span>
                                                        )}
                                                    </div>

                                                    <p className="mt-1 truncate text-sm font-medium text-slate-500">
                                                        {item.fullName}
                                                    </p>
                                                </div>
                                            </div>

                                            <span className="rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                                                Delivery Address
                                            </span>
                                        </div>

                                        {/* Address Details */}
                                        <div className="mt-6 space-y-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-4">
                                            <div className="flex items-start gap-3">
                                                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />

                                                <p className="break-words text-sm font-semibold leading-6 text-slate-700">
                                                    {item.address}
                                                </p>
                                            </div>

                                            <div className="flex items-start gap-3">
                                                <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-indigo-500" />

                                                <p className="break-words text-sm text-slate-600">
                                                    {item.area}, {item.city}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Hash className="h-4 w-4 shrink-0 text-indigo-500" />

                                                <p className="text-sm text-slate-600">
                                                    {item.postalCode || "Postal code not provided"}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Phone className="h-4 w-4 shrink-0 text-indigo-500" />

                                                <p className="text-sm font-medium text-slate-700">
                                                    {item.phone}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Card Actions */}
                                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
                                            <button
                                                type="button"
                                                onClick={() => handleEdit(item)}
                                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-indigo-100 bg-indigo-50 px-3 py-2.5 text-xs font-bold text-indigo-700 transition hover:border-indigo-200 hover:bg-indigo-100 sm:flex-none sm:px-4"
                                            >
                                                <Pencil className="h-3.5 w-3.5" />
                                                Edit
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => handleDelete(item._id)}
                                                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-rose-100 bg-rose-50 px-3 py-2.5 text-xs font-bold text-rose-600 transition hover:border-rose-200 hover:bg-rose-100 sm:flex-none sm:px-4"
                                            >
                                                <Trash2 className="h-3.5 w-3.5" />
                                                Delete
                                            </button>

                                            {!item.isDefault && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleSetDefault(item._id)}
                                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-700 transition hover:border-emerald-200 hover:bg-emerald-100 sm:ml-auto sm:w-auto"
                                                >
                                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                                    Set as Default
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}