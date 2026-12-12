
import type { Metadata } from "next";
import { Navbar } from "@/components/navbar/Navbar";
import "./globals.css";
import ToastProvider from "@/components/providers/ToastProvider";
import { Footer } from "@/components/home/Footer";

export const metadata: Metadata = {
  title: "PizzaHub | Fresh Pizza Delivered",
  description:
    "Discover delicious pizzas from local restaurants with PizzaHub.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-[#FFF8EE] text-stone-900 antialiased">
        <Navbar />
        <main>
          <ToastProvider />
          {children}
          <Footer />
        </main>
      </body>
    </html>
  );
}
