import Link from "next/link";

export default function PaymentCancelPage() {
    return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
            <h1 className="text-3xl font-bold">Payment cancelled</h1>
            <p className="text-gray-600">
                No charge was made. You can try again anytime.
            </p>
            <Link
                href="/vendor/subscription"
                className="rounded-md bg-red-600 px-5 py-2 text-white hover:bg-red-700"
            >
                Back to Subscription
            </Link>
        </div>
    );
}