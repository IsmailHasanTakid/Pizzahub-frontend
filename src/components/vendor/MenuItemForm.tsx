
"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Clock, ImagePlus, Loader2, Sparkles, X } from "lucide-react";
import { toast } from "react-toastify";

import { ApiError, apiFetch, getErrorMessage } from "@/lib/api";
import { authClient } from "@/lib/auth-client";
import { MENU_CATEGORIES } from "@/lib/constants";
import { btnOutline, btnPrimary, inputClass } from "@/lib/ui";
import type { MenuItem } from "@/lib/types";

const MAX_IMAGES = 4;
const MENU_DRAFT_KEY = "pizzahub_pending_menu_item";
const MAX_SIZE = 5 * 1024 * 1024;
const VALID_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface MenuItemFormProps {
    initial?: MenuItem;
    onSuccess: () => void;
    onCancel?: () => void;
}

export default function MenuItemForm({
    initial,
    onSuccess,
    onCancel,
}: MenuItemFormProps) {
    const isEdit = Boolean(initial);

    const [form, setForm] = useState({
        itemName: initial?.itemName ?? "",
        category: initial?.category ?? MENU_CATEGORIES[0],
        description: initial?.description ?? "",
        price: initial ? String(initial.price) : "",
        location: initial?.location ?? "",
    });

    const [files, setFiles] = useState<File[]>([]);
    const [saving, setSaving] = useState(false);
    const [limitMessage, setLimitMessage] = useState<string | null>(null);
    const [autoSubmitAfterImages, setAutoSubmitAfterImages] = useState(false);
    const [imageUrls, setImageUrls] = useState<string[]>(
        []
    );

    const [imageUrlInput, setImageUrlInput] = useState("");
    const autoSubmitStarted = useRef(false);
    const submittingRef = useRef(false);

    const previews = useMemo(
        () => files.map((file) => URL.createObjectURL(file)),
        [files]
    );

    // Cleanup image preview URLs
    useEffect(() => {
        return () => previews.forEach((url) => URL.revokeObjectURL(url));
    }, [previews]);

    // Restore saved form data after returning from Premium checkout
    useEffect(() => {
        if (isEdit) return;

        const savedDraft = sessionStorage.getItem(MENU_DRAFT_KEY);

        if (!savedDraft) return;

        try {
            const parsedDraft = JSON.parse(savedDraft);

            if (parsedDraft.form) {
                setForm((previous) => ({
                    ...previous,
                    ...parsedDraft.form,
                }));

                setAutoSubmitAfterImages(true);
            }
        } catch {
            sessionStorage.removeItem(MENU_DRAFT_KEY);
        }
    }, [isEdit]);

    const categoryOptions =
        initial && !MENU_CATEGORIES.includes(initial.category)
            ? [initial.category, ...MENU_CATEGORIES]
            : MENU_CATEGORIES;

    const updateField = (key: keyof typeof form, value: string) =>
        setForm((previous) => ({ ...previous, [key]: value }));

    // Save form data before redirecting to Stripe
    const saveMenuDraft = () => {
        sessionStorage.setItem(
            MENU_DRAFT_KEY,
            JSON.stringify({
                form,
                returnPath: window.location.pathname,
                createdAt: Date.now(),
            })
        );
    };

    // Create Stripe Checkout and redirect
    const redirectToCheckout = async () => {
        const { data } = await authClient.token();

        if (!data?.token) {
            throw new Error("Please sign in again.");
        }

        const res = await fetch(
            `${process.env.NEXT_PUBLIC_API_URL}/api/subscription/checkout`,
            {
                method: "POST",
                headers: {
                    Authorization: `Bearer ${data.token}`,
                },
            }
        );

        const result = await res.json();

        if (!res.ok) {
            throw new Error(result.message || "Unable to start checkout.");
        }

        if (!result.url) {
            throw new Error("Stripe Checkout URL was not returned.");
        }

        window.location.href = result.url;
    };
    const handleAddImageUrl = () => {
        const url = imageUrlInput.trim();

        if (!url) {
            toast.error("Please enter an image URL.");
            return;
        }

        try {
            const parsedUrl = new URL(url);

            if (
                parsedUrl.protocol !== "http:" &&
                parsedUrl.protocol !== "https:"
            ) {
                toast.error("Please enter a valid HTTP or HTTPS image URL.");
                return;
            }
        } catch {
            toast.error("Please enter a valid image URL.");
            return;
        }

        if (files.length + imageUrls.length >= MAX_IMAGES) {
            toast.error(`You can add a maximum of ${MAX_IMAGES} images.`);
            return;
        }

        if (imageUrls.includes(url)) {
            toast.error("This image URL has already been added.");
            return;
        }

        setImageUrls((previous) => [...previous, url]);
        setImageUrlInput("");
    };
    // Validate and select images
    const handleFiles = (list: FileList | null) => {
        if (!list || list.length === 0) return;

        const picked = Array.from(list);

        if (files.length + imageUrls.length + picked.length > MAX_IMAGES) {
            toast.error(`You can add a maximum of ${MAX_IMAGES} images in total.`);
            return;
        }

        for (const file of picked) {
            if (!VALID_TYPES.includes(file.type)) {
                toast.error("Only JPG, PNG and WEBP images are allowed.");
                return;
            }

            if (file.size > MAX_SIZE) {
                toast.error("Each image must be smaller than 5MB.");
                return;
            }
        }

        autoSubmitStarted.current = false;
        setFiles(picked);
    };

    // Submit menu item
    const handleSubmit = async (event?: FormEvent) => {
        event?.preventDefault();

        if (submittingRef.current) return;

        setLimitMessage(null);

        const price = Number(form.price);

        if (
            form.itemName.trim().length < 2 ||
            !form.description.trim() ||
            !form.location.trim()
        ) {
            toast.error("Please complete all required fields.");
            return;
        }

        if (!Number.isFinite(price) || price <= 0 || price > 10000) {
            toast.error("Price must be between $0.01 and $10,000.");
            return;
        }

        if (!isEdit && files.length === 0 && imageUrls.length === 0) {
            toast.error("Please upload or add at least one image.");
            return;
        }

        try {
            submittingRef.current = true;
            setSaving(true);

            const data = new FormData();

            data.append("itemName", form.itemName.trim());
            data.append("category", form.category);
            data.append("description", form.description.trim());
            data.append("price", String(price));
            data.append("location", form.location.trim());

            files.forEach((file) => data.append("images", file));
            data.append("imageUrls", JSON.stringify(imageUrls));
            await apiFetch(
                isEdit ? `/api/menu/${initial!._id}` : "/api/menu",
                {
                    method: isEdit ? "PATCH" : "POST",
                    body: data,
                }
            );

            // Clear saved draft only after successful creation
            if (!isEdit) {
                sessionStorage.removeItem(MENU_DRAFT_KEY);
            }

            toast.success(
                isEdit
                    ? "Menu item updated successfully!"
                    : "Menu item submitted for admin approval!"
            );

            onSuccess();
        } catch (error) {
            const isMenuLimitError =
                !isEdit &&
                error instanceof ApiError &&
                error.status === 403 &&
                /free plan/i.test(error.message);

            if (isMenuLimitError) {
                setLimitMessage(error.message);

                try {
                    saveMenuDraft();

                    toast.info(
                        "Menu limit reached. Redirecting to Premium checkout..."
                    );

                    await redirectToCheckout();
                } catch (checkoutError) {
                    toast.error(
                        getErrorMessage(
                            checkoutError,
                            "Unable to start Premium checkout."
                        )
                    );
                }
            } else {
                toast.error(
                    getErrorMessage(error, "Unable to save menu item.")
                );
            }
        } finally {
            submittingRef.current = false;
            setSaving(false);
        }
    };

    // Automatically submit after selecting images on return from Premium
    useEffect(() => {
        if (
            !autoSubmitAfterImages ||
            files.length === 0 ||
            saving ||
            autoSubmitStarted.current
        ) {
            return;
        }

        autoSubmitStarted.current = true;

        void handleSubmit();
    }, [autoSubmitAfterImages, files, saving]);

    return (
        <form onSubmit={handleSubmit} className="space-y-5">
            {limitMessage && (
                <div className="rounded-xl border border-orange-200 bg-orange-50 p-4">
                    <div className="flex items-start gap-3">
                        <Sparkles
                            size={20}
                            className="mt-0.5 shrink-0 text-orange-600"
                        />

                        <div>
                            <p className="text-sm font-bold text-orange-800">
                                Free plan limit reached
                            </p>

                            <p className="mt-1 text-xs leading-5 text-orange-700">
                                {limitMessage}
                            </p>

                            <Link
                                href="/vendor/subscription"
                                className={`${btnPrimary} mt-3 !px-4 !py-2 text-xs`}
                            >
                                Upgrade to Premium
                            </Link>
                        </div>
                    </div>
                </div>
            )}

            <div>
                <label className="mb-2 block text-sm font-bold">
                    Item Name *
                </label>

                <input
                    required
                    maxLength={100}
                    value={form.itemName}
                    onChange={(e) => updateField("itemName", e.target.value)}
                    placeholder="e.g. Chicken BBQ Pizza"
                    className={inputClass}
                />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
                <div>
                    <label className="mb-2 block text-sm font-bold">
                        Category *
                    </label>

                    <select
                        value={form.category}
                        onChange={(e) => updateField("category", e.target.value)}
                        className={inputClass}
                    >
                        {categoryOptions.map((category) => (
                            <option key={category} value={category}>
                                {category}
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
                        onChange={(e) => updateField("price", e.target.value)}
                        placeholder="12.99"
                        className={inputClass}
                    />
                </div>
            </div>

            <div>
                <label className="mb-2 block text-sm font-bold">
                    Location (area / city) *
                </label>

                <input
                    required
                    maxLength={100}
                    value={form.location}
                    onChange={(e) => updateField("location", e.target.value)}
                    placeholder="e.g. Gulshan, Dhaka"
                    className={inputClass}
                />
            </div>

            <div>
                <label className="mb-2 block text-sm font-bold">
                    Description *
                </label>

                <textarea
                    required
                    rows={4}
                    maxLength={1000}
                    value={form.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    placeholder="Describe the ingredients, size and taste..."
                    className={`${inputClass} resize-none`}
                />
            </div>

            {/* Images */}
            <div>
                <label className="mb-2 block text-sm font-bold">
                    Images {!isEdit && "*"}
                </label>

                {/* Gallery Upload */}
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-stone-300 bg-stone-50 px-5 py-7 text-center transition hover:border-orange-400 hover:bg-orange-50/50">
                    <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
                        <ImagePlus size={24} />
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
                        onChange={(e) => {
                            handleFiles(e.target.files);
                            e.target.value = "";
                        }}
                    />
                </label>

                {/* Image URL */}
                <div className="mt-4">
                    <label className="mb-2 block text-sm font-bold">
                        Or Add Image URL
                    </label>

                    <div className="flex flex-col gap-2 sm:flex-row">
                        <input
                            type="url"
                            value={imageUrlInput}
                            onChange={(e) => setImageUrlInput(e.target.value)}
                            placeholder="https://example.com/pizza.jpg"
                            className={inputClass}
                        />

                        <button
                            type="button"
                            onClick={handleAddImageUrl}
                            disabled={
                                files.length + imageUrls.length >= MAX_IMAGES
                            }
                            className={`${btnPrimary} shrink-0`}
                        >
                            Add URL
                        </button>
                    </div>

                    <p className="mt-2 text-xs text-stone-400">
                        You can upload images or provide image URLs. Maximum 4 images in total.
                    </p>
                </div>

                {/* Gallery Previews */}
                {(previews.length > 0 || imageUrls.length > 0) && (
                    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
                        {previews.map((url, index) => (
                            <div
                                key={url}
                                className="relative aspect-square overflow-hidden rounded-xl bg-stone-100"
                            >
                                <img
                                    src={url}
                                    alt={`Uploaded preview ${index + 1}`}
                                    className="h-full w-full object-cover"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setFiles((previous) =>
                                            previous.filter((_, i) => i !== index)
                                        )
                                    }
                                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                                    aria-label="Remove uploaded image"
                                >
                                    <X size={14} />
                                </button>

                                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
                                    Gallery
                                </span>
                            </div>
                        ))}

                        {imageUrls.map((url, index) => (
                            <div
                                key={url}
                                className="relative aspect-square overflow-hidden rounded-xl bg-stone-100"
                            >
                                <img
                                    src={url}
                                    alt={`URL preview ${index + 1}`}
                                    className="h-full w-full object-cover"
                                />

                                <button
                                    type="button"
                                    onClick={() =>
                                        setImageUrls((previous) =>
                                            previous.filter((_, i) => i !== index)
                                        )
                                    }
                                    className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white hover:bg-black/80"
                                    aria-label="Remove image URL"
                                >
                                    <X size={14} />
                                </button>

                                <span className="absolute bottom-1 left-1 rounded bg-black/60 px-2 py-1 text-[10px] text-white">
                                    URL
                                </span>
                            </div>
                        ))}
                    </div>
                )}

                {/* Existing Images */}
                {isEdit &&
                    files.length === 0 &&
                    imageUrls.length === 0 &&
                    initial?.images?.length ? (
                    <div className="mt-3">
                        <p className="mb-2 text-xs text-stone-400">
                            Current images (adding new images will replace all existing images):
                        </p>

                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                            {initial.images.map((url) => (
                                <img
                                    key={url}
                                    src={url}
                                    alt="Current"
                                    className="aspect-square rounded-xl object-cover"
                                />
                            ))}
                        </div>
                    </div>
                ) : null}
            </div>

            {!isEdit && (
                <div className="flex items-start gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
                    <Clock
                        size={19}
                        className="mt-0.5 shrink-0 text-amber-600"
                    />

                    <div>
                        <p className="text-sm font-bold text-amber-800">
                            Admin approval required
                        </p>

                        <p className="mt-1 text-xs leading-5 text-amber-700">
                            Your item stays pending until an admin approves it. Only approved items appear on the menu.
                        </p>
                    </div>
                </div>
            )}

            <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        disabled={saving}
                        className={btnOutline}
                    >
                        Cancel
                    </button>
                )}

                <button
                    type="submit"
                    disabled={saving}
                    className={btnPrimary}
                >
                    {saving ? (
                        <>
                            <Loader2 size={18} className="animate-spin" />
                            Saving...
                        </>
                    ) : isEdit ? (
                        "Update Item"
                    ) : (
                        "Submit for Approval"
                    )}
                </button>
            </div>
        </form>
    );
}
