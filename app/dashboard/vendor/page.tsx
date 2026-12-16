
"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Clock3,
    Crown,
    Flame,
    Package,
    Plus,
    ShoppingBag,
    Sparkles,
    UtensilsCrossed,
} from "lucide-react";

const stats = [
    {
        title: "Total Menu Items",
        value: "—",
        description: "Items in your menu",
        icon: UtensilsCrossed,
        color: "bg-orange-500/10 text-orange-600",
    },
    {
        title: "Pending Orders",
        value: "—",
        description: "Awaiting your response",
        icon: Clock3,
        color: "bg-amber-500/10 text-amber-600",
    },
    {
        title: "Accepted Orders",
        value: "—",
        description: "Currently being processed",
        icon: CheckCircle2,
        color: "bg-green-500/10 text-green-600",
    },
    {
        title: "Total Orders",
        value: "—",
        description: "All-time customer orders",
        icon: ShoppingBag,
        color: "bg-blue-500/10 text-blue-600",
    },
];

const quickActions = [
    {
        title: "Add Menu Item",
        description: "Add a new delicious item to your menu.",
        href: "/dashboard/vendor/menu/add",
        icon: Plus,
        color: "bg-primary/10 text-primary",
    },
    {
        title: "Manage Menu",
        description: "Update your items and availability.",
        href: "/dashboard/vendor/menu",
        icon: UtensilsCrossed,
        color: "bg-amber-500/10 text-amber-600",
    },
    {
        title: "Manage Orders",
        description: "Review and respond to customer orders.",
        href: "/dashboard/vendor/orders",
        icon: ShoppingBag,
        color: "bg-green-500/10 text-green-600",
    },
];

export default function VendorDashboardPage() {
    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* Welcome Banner */}
            <motion.section
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="relative isolate overflow-hidden rounded-3xl bg-linear-to-br from-[#E94F1B] via-[#D83C13] to-[#9F260C] p-6 text-white shadow-xl shadow-primary/15 sm:p-9"
            >
                <div className="absolute -right-10 -top-20 -z-10 size-72 rounded-full border-35 border-white/5" />
                <div className="absolute -bottom-32 right-28 -z-10 size-72 rounded-full bg-orange-300/10 blur-3xl" />

                <div className="relative max-w-2xl">
                    <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/90 backdrop-blur">
                        <Sparkles size={14} />
                        Your restaurant command center
                    </div>

                    <h2 className="text-2xl font-black tracking-tight sm:text-4xl">
                        Welcome to your
                        <br />
                        Vendor Dashboard!
                    </h2>

                    <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/75 sm:text-base">
                        Manage your menu, serve delicious food, handle
                        customer orders, and grow your business with PizzaHub.
                    </p>

                    <div className="mt-7 flex flex-wrap gap-3">
                        <Link
                            href="/dashboard/vendor/menu/add"
                            className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-[#D83C13] shadow-lg transition hover:-translate-y-0.5 hover:bg-orange-50"
                        >
                            <Plus size={17} />
                            Add Menu Item
                        </Link>

                        <Link
                            href="/dashboard/vendor/orders"
                            className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur transition hover:bg-white/20"
                        >
                            Manage Orders
                            <ArrowUpRight size={17} />
                        </Link>
                    </div>
                </div>

                <div className="absolute bottom-5 right-7 hidden opacity-20 lg:block">
                    <Flame size={155} strokeWidth={1} />
                </div>
            </motion.section>

            {/* Business Statistics */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                        Business Overview
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Keep track of your {"restaurant's"} performance.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {stats.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <motion.div
                                key={stat.title}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    delay: index * 0.08,
                                    duration: 0.4,
                                }}
                                className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex size-11 items-center justify-center rounded-xl ${stat.color}`}>
                                        <Icon size={21} />
                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="text-muted-foreground/50 transition group-hover:text-primary"
                                    />
                                </div>

                                <div className="mt-5">
                                    <p className="text-sm font-medium text-muted-foreground">
                                        {stat.title}
                                    </p>
                                    <h3 className="mt-1 text-3xl font-black tracking-tight">
                                        {stat.value}
                                    </h3>
                                    <p className="mt-2 text-xs text-muted-foreground">
                                        {stat.description}
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Orders and Subscription */}
            <div className="grid gap-6 xl:grid-cols-3">
                {/* Recent Orders */}
                <section className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6 xl:col-span-2">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold">
                                Recent Orders
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Stay updated with your latest orders.
                            </p>
                        </div>

                        <Link
                            href="/dashboard/vendor/orders"
                            className="inline-flex items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2"
                        >
                            View All
                            <ArrowRight size={16} />
                        </Link>
                    </div>

                    <div className="mt-7 flex min-h-55 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-8 text-center">
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                            <ShoppingBag size={25} />
                        </div>

                        <h3 className="mt-4 font-bold">
                            Your orders will appear here
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                            When customers order from your menu, you can
                            review and manage their requests here.
                        </p>

                        <Link
                            href="/dashboard/vendor/orders"
                            className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                        >
                            Go to Orders
                            <ArrowRight size={15} />
                        </Link>
                    </div>
                </section>

                {/* Subscription Card */}
                <section className="relative isolate overflow-hidden rounded-2xl border border-primary/20 bg-card p-5 shadow-sm sm:p-6">
                    <div className="absolute -right-12 -top-12 -z-10 size-40 rounded-full bg-primary/10 blur-3xl" />

                    <div className="flex size-11 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
                        <Crown size={22} />
                    </div>

                    <h2 className="mt-6 text-xl font-black">
                        Your Subscription
                    </h2>

                    <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                        Explore your current plan and unlock more ways to
                        grow your restaurant.
                    </p>

                    <div className="my-6 rounded-xl border border-border bg-muted/30 p-4">
                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            Current Plan
                        </p>

                        <p className="mt-2 text-lg font-black">
                            Plan details unavailable
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Your account subscription will appear here.
                        </p>
                    </div>

                    <Link
                        href="/dashboard/vendor/subscription"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:bg-primary/90"
                    >
                        Manage Subscription
                        <ArrowUpRight size={16} />
                    </Link>
                </section>
            </div>

            {/* Quick Actions */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                        Quick Actions
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Everything you need to manage your restaurant.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {quickActions.map((action, index) => {
                        const Icon = action.icon;

                        return (
                            <motion.div
                                key={action.title}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.2 + index * 0.08 }}
                            >
                                <Link
                                    href={action.href}
                                    className="group flex h-full items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
                                >
                                    <div className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${action.color} transition group-hover:scale-110`}>
                                        <Icon size={22} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-bold">
                                            {action.title}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            {action.description}
                                        </p>
                                    </div>

                                    <ArrowUpRight
                                        size={18}
                                        className="shrink-0 text-muted-foreground transition group-hover:text-primary"
                                    />
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Menu CTA */}
            <section className="flex flex-col gap-5 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
                <div className="flex items-center gap-4">
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Package size={23} />
                    </div>

                    <div>
                        <h3 className="font-bold">
                            Make your menu irresistible!
                        </h3>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Add delicious dishes and keep your menu up to date.
                        </p>
                    </div>
                </div>

                <Link
                    href="/dashboard/vendor/menu"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-primary/30 px-5 py-3 text-sm font-bold text-primary transition hover:bg-primary hover:text-primary-foreground"
                >
                    Manage Menu
                    <ArrowUpRight size={16} />
                </Link>
            </section>
        </div>
    );
}
