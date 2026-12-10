"use client";

import { useRouter } from "next/navigation";
import MenuItemForm from "@/components/vendor/MenuItemForm";

export default function AddMenuItemPage() {
    const router = useRouter();

    return (
        <div className="mx-auto max-w-3xl">
            <div className="mb-6">
                <span className="rounded-full bg-orange-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-orange-600">
                    Menu Management
                </span>
                <h1 className="mt-3 text-3xl font-black tracking-tight">Add Menu Item</h1>
                <p className="mt-2 text-sm text-stone-500">
                    Fill in the details of your pizza, side or drink.
                </p>
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm md:p-8">
                <MenuItemForm
                    onSuccess={() => router.push("/vendor/menu")}
                    onCancel={() => router.push("/vendor/menu")}
                />
            </div>
        </div>
    );
}