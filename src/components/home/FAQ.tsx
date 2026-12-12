"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { HelpCircle, Plus } from "lucide-react";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

// Every answer matches how the platform really works
const FAQS = [
    {
        q: "How do I place an order?",
        a: "Browse the menu, open an item and press Order. You choose a delivery date, add your delivery address and can leave a note for the kitchen. You need to be signed in with a customer account.",
    },
    {
        q: "Can I cancel an order?",
        a: "Yes, while it is still pending. Once the restaurant has accepted or rejected an order, it can no longer be cancelled.",
    },
    {
        q: "How do I know the menu items are trustworthy?",
        a: "Every menu item is reviewed by our admins before it appears on the site. Only approved and active items can be browsed and ordered.",
    },
    {
        q: "I own a pizza shop. How do I join?",
        a: "Create an account and choose Vendor. You can then set up your restaurant profile and add menu items. New items go live after an admin approves them.",
    },
    {
        q: "What is the difference between Free and Premium?",
        a: "Free vendors can keep up to 3 active menu items. Premium vendors get unlimited items, a Premium badge and featured placement on the homepage.",
    },
    {
        q: "Can I sign in with Google?",
        a: "Yes. Accounts created with Google are customer accounts. To sell on PizzaHub, sign up with email and choose the Vendor role.",
    },
];

export function FAQ() {
    const reduce = useReducedMotion();
    const [openIndex, setOpenIndex] = useState<number | null>(0);

    return (
        <section
            id="faq"
            className="relative scroll-mt-20 overflow-hidden bg-[#FFF8EE] py-14 sm:py-20"
        >
            {/* Background decoration */}
            <div className="pointer-events-none absolute inset-0">
                <div className="absolute -right-24 top-0 h-72 w-72 rounded-full bg-orange-200/40 blur-3xl" />
                <div className="absolute -left-24 bottom-0 h-72 w-72 rounded-full bg-red-100/60 blur-3xl" />
            </div>

            <div className="relative mx-auto max-w-3xl px-4 sm:px-8">
                {/* Heading (same style as the other sections) */}
                <motion.div
                    initial={reduce ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: "-80px" }}
                    transition={{ duration: 0.7, ease: EASE }}
                    className="mx-auto flex max-w-xl flex-col items-center text-center"
                >
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-100/70 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.18em] text-orange-600">
                        <HelpCircle size={12} />
                        FAQ
                    </span>

                    <h2 className="mt-3 text-balance text-2xl font-black leading-[1.2] tracking-tight text-stone-900 sm:text-3xl lg:text-4xl">
                        Questions?{" "}
                        <span className="bg-gradient-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                            We Have Answers
                        </span>
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-stone-500 sm:text-[15px]">
                        Quick answers to the things people ask most.
                    </p>
                </motion.div>

                {/* Accordion */}
                <ul className="mt-8 space-y-3 sm:mt-10">
                    {FAQS.map((item, index) => {
                        const open = openIndex === index;
                        const panelId = `faq-panel-${index}`;
                        const buttonId = `faq-button-${index}`;

                        return (
                            <motion.li
                                key={item.q}
                                initial={reduce ? false : { opacity: 0, y: 18 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, margin: "-40px" }}
                                transition={{ duration: 0.6, delay: index * 0.05, ease: EASE }}
                                className={`overflow-hidden rounded-2xl border bg-white transition-all duration-300 ${open
                                        ? "border-orange-300 shadow-[0_18px_40px_-20px_rgba(234,88,12,0.4)]"
                                        : "border-orange-100 shadow-sm hover:border-orange-200"
                                    }`}
                            >
                                <h3>
                                    <button
                                        id={buttonId}
                                        type="button"
                                        aria-expanded={open}
                                        aria-controls={panelId}
                                        onClick={() => setOpenIndex(open ? null : index)}
                                        className="flex w-full items-center gap-3 px-4 py-4 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-orange-300/50 sm:gap-4 sm:px-6 sm:py-5"
                                    >
                                        <span
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-xs font-black transition-colors duration-300 ${open
                                                    ? "bg-gradient-to-br from-orange-500 to-red-600 text-white"
                                                    : "bg-orange-50 text-orange-600"
                                                }`}
                                        >
                                            {String(index + 1).padStart(2, "0")}
                                        </span>

                                        <span className="min-w-0 flex-1 text-[15px] font-bold leading-snug text-stone-900 sm:text-base">
                                            {item.q}
                                        </span>

                                        <motion.span
                                            animate={{ rotate: open ? 45 : 0 }}
                                            transition={{ duration: reduce ? 0 : 0.3, ease: EASE }}
                                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors ${open
                                                    ? "bg-orange-500 text-white"
                                                    : "bg-stone-100 text-stone-500"
                                                }`}
                                        >
                                            <Plus size={16} />
                                        </motion.span>
                                    </button>
                                </h3>

                                <AnimatePresence initial={false}>
                                    {open && (
                                        <motion.div
                                            id={panelId}
                                            role="region"
                                            aria-labelledby={buttonId}
                                            initial={reduce ? false : { height: 0, opacity: 0 }}
                                            animate={{ height: "auto", opacity: 1 }}
                                            exit={reduce ? undefined : { height: 0, opacity: 0 }}
                                            transition={{ duration: 0.35, ease: EASE }}
                                            className="overflow-hidden"
                                        >
                                            <p className="px-4 pb-5 pl-[4.25rem] text-sm leading-7 text-stone-500 sm:px-6 sm:pb-6 sm:pl-[5.5rem] sm:text-[15px]">
                                                {item.a}
                                            </p>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </motion.li>
                        );
                    })}
                </ul>
            </div>
        </section>
    );
}