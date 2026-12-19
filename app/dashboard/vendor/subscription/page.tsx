
"use client";

import { motion } from "motion/react";
import Link from "next/link";
import {
    Check,
    Crown,
    Flame,
    LockKeyhole,
    Pizza,
    Sparkles,
    Zap,
    ArrowRight,
} from "lucide-react";

const freeFeatures = [
    "Restaurant profile management",
    "Up to 3 active menu items",
    "Customer order management",
    "Vendor dashboard access",
    "Basic menu management",
];

const premiumFeatures = [
    "Everything included in Free",
    "Unlimited active menu items",
    "Premium vendor badge",
    "Complete menu management freedom",
    "Advanced business growth features",
    "Priority access to premium benefits",
];

export default function VendorSubscriptionPage() {
    return (
        <div className="mx-auto w-full max-w-6xl space-y-10 pb-14">
            {/* Hero */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl border border-border bg-card px-6 py-10 sm:px-10 sm:py-12"
            >
                <div className="absolute -right-20 -top-24 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />
                <div className="absolute -bottom-28 left-1/3 h-64 w-64 rounded-full bg-red-500/10 blur-3xl" />

                <div className="relative z-10 max-w-2xl">
                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                        <Crown size={25} />
                    </div>

                    <p className="mb-3 text-xs font-black uppercase tracking-[0.25em] text-orange-500">
                        Vendor Membership
                    </p>

                    <h1 className="text-3xl font-black leading-tight tracking-tight sm:text-5xl">
                        More Than Just Pizza.
                        <br />
                        <span className="bg-linear-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
                            A Bigger Opportunity.
                        </span>
                    </h1>

                    <p className="mt-5 max-w-xl text-sm leading-7 text-muted-foreground sm:text-base">
                        Choose the right plan for your restaurant. Start small with Free
                        or unlock unlimited menu possibilities with Premium.
                    </p>
                </div>
            </motion.section>

            {/* Pricing heading */}
            <div className="text-center">
                <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-500">
                    Simple & Transparent
                </p>
                <h2 className="mt-3 text-2xl font-black tracking-tight sm:text-3xl">
                    Find Your Perfect Plan
                </h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Everything you need to build your restaurant business.
                </p>
            </div>

            {/* Plan cards */}
            <div className="mx-auto grid w-full max-w-6xl items-stretch justify-center gap-6 md:grid-cols-2">
                {/* Free */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="flex w-full flex-col rounded-3xl border border-border bg-card p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg sm:p-8"
                >
                    <div className="flex items-center justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-muted">
                            <Pizza size={24} className="text-muted-foreground" />
                        </div>
                        <span className="rounded-full border border-border px-3 py-1.5 text-[10px] font-black tracking-widest text-muted-foreground">
                            STARTER
                        </span>
                    </div>

                    <div className="mt-7">
                        <h3 className="text-2xl font-black">Free Plan</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            The perfect starting point for your restaurant journey.
                        </p>
                    </div>

                    <div className="my-7">
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black tracking-tight">$0</span>
                            <span className="text-sm text-muted-foreground">/ forever</span>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                            No subscription required.
                        </p>
                    </div>

                    <div className="mb-6 h-px bg-border" />

                    <p className="mb-5 text-sm font-bold">{"What's"} included</p>

                    <ul className="flex-1 space-y-4">
                        {freeFeatures.map((feature) => (
                            <li key={feature} className="flex items-start gap-3 text-sm">
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-500">
                                    <Check size={13} strokeWidth={3} />
                                </span>
                                <span className="text-muted-foreground">{feature}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="mt-8 rounded-xl border border-border bg-muted/40 p-4">
                        <div className="flex items-center gap-2 text-sm font-semibold">
                            <LockKeyhole size={16} className="text-muted-foreground" />
                            3 Active Menu Items
                        </div>
                        <p className="mt-1 pl-6 text-xs leading-5 text-muted-foreground">
                            Upgrade when {"you're"} ready to expand your menu.
                        </p>
                    </div>
                </motion.div>

                {/* Premium */}
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="relative flex w-full flex-col overflow-hidden rounded-3xl border border-orange-500/50 bg-card p-6 shadow-xl shadow-orange-500/10 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-500/15 sm:p-8"
                >
                    <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full bg-orange-500/15 blur-3xl" />
                    <div className="absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-red-500/10 blur-3xl" />

                    <div className="relative z-10 flex items-center justify-between">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/20">
                            <Crown size={25} />
                        </div>
                        <span className="rounded-full bg-linear-to-r from-orange-500 to-red-500 px-3 py-1.5 text-[10px] font-black tracking-widest text-white shadow-md shadow-orange-500/20">
                            <Sparkles size={12} className="mr-1 inline" />
                            BEST CHOICE
                        </span>
                    </div>

                    <div className="relative z-10 mt-7">
                        <h3 className="text-2xl font-black">Premium Plan</h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            Built for ambitious restaurants ready to grow without limits.
                        </p>
                    </div>

                    <div className="relative z-10 my-7">
                        <div className="flex items-baseline gap-2">
                            <span className="text-5xl font-black tracking-tight">$99</span>
                            <span className="text-sm text-muted-foreground">/ year</span>
                        </div>
                        <p className="mt-2 text-xs text-muted-foreground">
                            Just $8.25 per month, billed annually.
                        </p>
                    </div>

                    <div className="relative z-10 mb-6 h-px bg-border" />

                    <p className="relative z-10 mb-5 text-sm font-bold">
                        Everything in Free, plus
                    </p>

                    <ul className="relative z-10 flex-1 space-y-4">
                        {premiumFeatures.map((feature) => (
                            <li key={feature} className="flex items-start gap-3 text-sm">
                                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
                                    <Check size={13} strokeWidth={3} />
                                </span>
                                <span className="text-muted-foreground">{feature}</span>
                            </li>
                        ))}
                    </ul>

                    <div className="relative z-10 mt-8">
                        <Link
                            href="#upgrade"
                            className="group flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-orange-500 to-red-500 px-6 py-4 text-sm font-black text-white shadow-lg shadow-orange-500/20 transition-all hover:brightness-110 active:scale-[0.98]"
                        >
                            <Zap size={18} />
                            Upgrade to Premium
                            <ArrowRight
                                size={17}
                                className="transition-transform group-hover:translate-x-1"
                            />
                        </Link>
                        <p className="mt-3 text-center text-[11px] text-muted-foreground">
                            Secure checkout · Premium activates after payment verification
                        </p>
                    </div>
                </motion.div>
            </div>

            {/* Bottom banner */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="mx-auto flex max-w-6xl flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:items-center sm:p-6"
            >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                    <Flame size={25} />
                </div>
                <div>
                    <h3 className="font-bold">Your restaurant deserves room to grow.</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        Showcase more delicious choices, serve more customers, and take
                        your pizzeria further with Premium.
                    </p>
                </div>
            </motion.div>
        </div>
    );
}
