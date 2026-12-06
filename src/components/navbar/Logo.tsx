
import Link from "next/link";
import { Pizza } from "lucide-react";

export function Logo() {
    return (
        <Link
            href="/"
            aria-label="PizzaHub Home"
            className="group inline-flex items-center gap-2.5"
        >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-red-700 text-white shadow-md transition-transform duration-300 group-hover:rotate-12">
                <Pizza size={23} strokeWidth={2.2} />
            </span>

            <span className="text-2xl font-extrabold tracking-tight text-stone-900">
                Pizza<span className="text-red-700">Hub</span>
            </span>
        </Link>
    );
}
