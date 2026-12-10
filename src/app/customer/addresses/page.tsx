
"use client";

import { useCallback, useEffect, useState } from "react";
import { MapPin, Plus, Loader2, X, Pencil, Trash2 } from "lucide-react";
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

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">
                        My Addresses
                    </h1>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage your delivery addresses.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => {
                        setShowForm(false);
                        setEditingId(null);
                        setForm(initialForm);
                    }}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600 transition"
                >
                    {showForm ? <X size={18} /> : <Plus size={18} />}
                    {showForm ? "Close Form" : "Add Address"}
                </button>
            </div>

            {/* Add Address Form */}
            {showForm && (
                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl border border-gray-200 bg-white p-6 space-y-5"
                >
                    <h2 className="text-lg font-bold text-gray-900">
                        Add New Address
                    </h2>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                {editingId ? "Edit Address" : "Add New Address"}
                            </label>
                            <input
                                name="fullName"
                                value={form.fullName}
                                onChange={handleChange}
                                required
                                placeholder="Enter your name"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Phone Number
                            </label>
                            <input
                                name="phone"
                                value={form.phone}
                                onChange={handleChange}
                                required
                                placeholder="01XXXXXXXXX"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Address Label
                            </label>
                            <select
                                name="label"
                                value={form.label}
                                onChange={handleChange}
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            >
                                <option value="Home">Home</option>
                                <option value="Office">Office</option>
                                <option value="Other">Other</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Street Address
                            </label>
                            <input
                                name="address"
                                value={form.address}
                                onChange={handleChange}
                                required
                                placeholder="House, Road, Street"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Area
                            </label>
                            <input
                                name="area"
                                value={form.area}
                                onChange={handleChange}
                                required
                                placeholder="Enter area"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                City
                            </label>
                            <input
                                name="city"
                                value={form.city}
                                onChange={handleChange}
                                required
                                placeholder="Enter city"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-gray-700">
                                Postal Code
                            </label>
                            <input
                                name="postalCode"
                                value={form.postalCode}
                                onChange={handleChange}
                                placeholder="Enter postal code"
                                className="w-full rounded-xl border border-gray-300 px-4 py-3 text-sm outline-none focus:border-orange-500"
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-6 py-3 text-sm font-semibold text-white hover:bg-orange-600 disabled:opacity-60"
                    >
                        {saving && <Loader2 size={17} className="animate-spin" />}
                        {saving
                            ? "Saving..."
                            : editingId
                                ? "Update Address"
                                : "Save Address"}
                    </button>
                </form>
            )}

            {/* Address List */}
            {loading ? (
                <div className="flex justify-center py-20">
                    <Loader2 className="animate-spin text-orange-500" size={32} />
                </div>
            ) : addresses.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-6 py-16 text-center">
                    <MapPin className="mx-auto mb-4 text-orange-500" size={36} />

                    <h2 className="text-lg font-bold text-gray-900">
                        No Addresses Yet
                    </h2>

                    <p className="mt-2 text-sm text-gray-500">
                        Add your first delivery address.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                    {addresses.map((item) => (
                        <div
                            key={item._id}
                            className="rounded-2xl border border-gray-200 bg-white p-5"
                        >
                            <div className="flex items-start justify-between gap-3">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-xl bg-orange-50 p-3">
                                        <MapPin className="text-orange-500" />
                                    </div>

                                    <div>
                                        <h3 className="font-bold text-gray-900">
                                            {item.label}
                                        </h3>
                                        <p className="text-sm text-gray-500">
                                            {item.fullName}
                                        </p>
                                    </div>
                                </div>

                                {item.isDefault && (
                                    <span className="rounded-full bg-green-50 px-3 py-1 text-xs font-semibold text-green-700">
                                        Default
                                    </span>
                                )}
                            </div>

                            <div className="mt-5 space-y-1 text-sm text-gray-600">
                                <p>{item.address}</p>
                                <p>{item.area}, {item.city}</p>
                                <p>{item.postalCode}</p>
                                <p>{item.phone}</p>
                            </div>

                            <div className="mt-5 flex gap-3 border-t border-gray-100 pt-4">
                                <button
                                    type="button"
                                    onClick={() => handleEdit(item)}
                                    className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-blue-600 hover:bg-blue-100"
                                >
                                    <Pencil size={15} />
                                    Edit
                                </button>

                                <button
                                    type="button"
                                    onClick={() => handleDelete(item._id)}
                                    className="flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-100"
                                >
                                    <Trash2 size={15} />
                                    Delete
                                </button>
                                {!item.isDefault && (
                                    <button
                                        type="button"
                                        onClick={() => handleSetDefault(item._id)}
                                        className="rounded-lg bg-green-50 px-4 py-2 text-sm font-medium text-green-600 hover:bg-green-100"
                                    >
                                        Set as Default
                                    </button>
                                )}
                            </div>

                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
