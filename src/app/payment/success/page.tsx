
import { Suspense } from "react";
import PaymentSuccessPage from "./PaymentSuccessPage";

export default function Page() {
    return (
        <Suspense
            fallback={
                <main className="flex min-h-screen items-center justify-center bg-[#f5faf6]">
                    <p className="text-sm font-medium text-stone-500">
                        Loading payment verification...
                    </p>
                </main>
            }
        >
            <PaymentSuccessPage />
        </Suspense>
    );
}
