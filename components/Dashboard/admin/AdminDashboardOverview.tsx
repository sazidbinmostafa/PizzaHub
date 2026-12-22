"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
    Users,
    Store,
    UserRound,
    Pizza,
    Clock,
    Receipt,
    ArrowUpRight,
    Flame,
    ShieldCheck,
    RefreshCw,
    ChevronRight,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { authClientFetch, requireClientRole } from "@/lib/core/client";
import { authClient } from "@/lib/auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface DashboardStats {
    totalUsers: number;
    totalVendors: number;
    totalCustomers: number;
    totalMenuItems: number;
    pendingMenuItems: number;
    totalTransactions: number;
}

const initialStats: DashboardStats = {
    totalUsers: 0,
    totalVendors: 0,
    totalCustomers: 0,
    totalMenuItems: 0,
    pendingMenuItems: 0,
    totalTransactions: 0,
};

const statCards = [
    {
        title: "Total Users",
        key: "totalUsers" as const,
        description: "Registered platform users",
        icon: Users,
        color: "text-blue-500",
        background: "bg-blue-500/10",
        href: "/dashboard/admin/users",
    },
    {
        title: "Total Vendors",
        key: "totalVendors" as const,
        description: "Registered restaurant owners",
        icon: Store,
        color: "text-orange-500",
        background: "bg-orange-500/10",
        href: "/dashboard/admin/users",
    },
    {
        title: "Total Customers",
        key: "totalCustomers" as const,
        description: "Pizza lovers on the platform",
        icon: UserRound,
        color: "text-purple-500",
        background: "bg-purple-500/10",
        href: "/dashboard/admin/users",
    },
    {
        title: "Menu Items",
        key: "totalMenuItems" as const,
        description: "Total submitted menu items",
        icon: Pizza,
        color: "text-pink-500",
        background: "bg-pink-500/10",
        href: "/dashboard/admin/menu",
    },
    {
        title: "Pending Reviews",
        key: "pendingMenuItems" as const,
        description: "Items waiting for approval",
        icon: Clock,
        color: "text-amber-500",
        background: "bg-amber-500/10",
        href: "/dashboard/admin/menu",
    },
    {
        title: "Transactions",
        key: "totalTransactions" as const,
        description: "Recorded subscription payments",
        icon: Receipt,
        color: "text-green-500",
        background: "bg-green-500/10",
        href: "/dashboard/admin/transactions",
    },
];

const quickActions = [
    {
        title: "Manage Users",
        description: "View, search, and manage customers and vendors.",
        icon: Users,
        href: "/dashboard/admin/users",
        color: "text-blue-500",
        background: "bg-blue-500/10",
    },
    {
        title: "Review Menu Items",
        description: "Approve, reject, or manage submitted menu items.",
        icon: Pizza,
        href: "/dashboard/admin/menu",
        color: "text-orange-500",
        background: "bg-orange-500/10",
    },
    {
        title: "View Transactions",
        description: "Monitor vendor subscription payment records.",
        icon: Receipt,
        href: "/dashboard/admin/transactions",
        color: "text-green-500",
        background: "bg-green-500/10",
    },
];

export default function AdminDashboardOverview() {
    const [stats, setStats] = useState<DashboardStats>(initialStats);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const { data: session, isPending } = authClient.useSession();
    const fetchStats = async () => {
        try {
            setRefreshing(true);

            const response = await authClientFetch(session, `${API_URL}/admin/stats`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load dashboard statistics.");
            }

            setStats({
                totalUsers: data.totalUsers || 0,
                totalVendors: data.totalVendors || 0,
                totalCustomers: data.totalCustomers || 0,
                totalMenuItems: data.totalMenuItems || 0,
                pendingMenuItems: data.pendingMenuItems || 0,
                totalTransactions: data.totalTransactions || 0,
            });
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong while loading statistics."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Initial data loading
    useEffect(() => {
        const loadStats = async () => {
            try {
                const response = await authClientFetch(session, `${API_URL}/admin/stats`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load dashboard statistics."
                    );
                }

                setStats({
                    totalUsers: data.totalUsers || 0,
                    totalVendors: data.totalVendors || 0,
                    totalCustomers: data.totalCustomers || 0,
                    totalMenuItems: data.totalMenuItems || 0,
                    pendingMenuItems: data.pendingMenuItems || 0,
                    totalTransactions: data.totalTransactions || 0,
                });
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load dashboard statistics."
                );
            } finally {
                setLoading(false);
            }
        };

        loadStats();
    }, [session]);

    if(!isPending){
        requireClientRole(session, "admin")
    }

    return (
        <div className="space-y-8 my-8 max-w-7xl mx-auto">
            {/* Page Heading */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-orange-500" />
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">
                            Administration
                        </p>
                    </div>

                    <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                        Dashboard <span className="text-orange-500">Overview</span>
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                        Monitor your platform, manage users, and keep everything running smoothly.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchStats}
                    disabled={refreshing}
                    className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:border-orange-500/50 hover:bg-orange-500/5 disabled:opacity-50"
                >
                    <RefreshCw
                        className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    Refresh Data
                </button>
            </motion.div>

            {/* Welcome Banner */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                className="relative overflow-hidden rounded-3xl bg-linear-to-br from-orange-500 via-red-500 to-red-700 p-6 text-white shadow-xl shadow-orange-500/15 sm:p-8"
            >
                <div className="absolute -right-12 -top-20 h-64 w-64 rounded-full border-35 border-white/10" />
                <div className="absolute -bottom-24 right-36 h-64 w-64 rounded-full border-35 border-white/10" />

                <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
                    <div className="max-w-xl">
                        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold backdrop-blur-md">
                            <ShieldCheck className="h-4 w-4" />
                            Admin Control Center
                        </div>

                        <h2 className="text-2xl font-black leading-tight sm:text-3xl">
                            Welcome to PizzaHub Administration!
                        </h2>

                        <p className="mt-3 max-w-lg text-sm leading-relaxed text-white/80 sm:text-base">
                            Your platform, your control. Manage restaurant owners,
                            customers, menu approvals, and subscription transactions
                            from one place.
                        </p>
                    </div>

                    <div className="hidden shrink-0 items-center justify-center md:flex">
                        <div className="flex h-32 w-32 items-center justify-center rounded-full border border-white/20 bg-white/10 shadow-2xl backdrop-blur-md">
                            <Flame className="h-16 w-16 text-white drop-shadow-lg" />
                        </div>
                    </div>
                </div>
            </motion.div>

            {/* Statistics */}
            <section>
                <div className="mb-5 flex items-center justify-between">
                    <div>
                        <h2 className="text-lg font-bold">Platform Statistics</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            A quick look at your {"platform's"} performance.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {statCards.map((card, index) => {
                        const Icon = card.icon;

                        return (
                            <motion.div
                                key={card.key}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.35,
                                    delay: 0.1 + index * 0.06,
                                }}
                            >
                                <Link
                                    href={card.href}
                                    className="group block rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/40 hover:shadow-xl hover:shadow-orange-500/5"
                                >
                                    <div className="flex items-start justify-between">
                                        <div
                                            className={`flex h-12 w-12 items-center justify-center rounded-2xl ${card.background}`}
                                        >
                                            <Icon className={`h-6 w-6 ${card.color}`} />
                                        </div>

                                        <ArrowUpRight className="h-5 w-5 text-muted-foreground transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-orange-500" />
                                    </div>

                                    <div className="mt-5">
                                        <p className="text-sm font-medium text-muted-foreground">
                                            {card.title}
                                        </p>

                                        <h3 className="mt-1 text-3xl font-black tracking-tight tabular-nums">
                                            {loading ? (
                                                <span className="inline-block h-9 w-20 animate-pulse rounded-lg bg-muted" />
                                            ) : (
                                                stats[card.key].toLocaleString()
                                            )}
                                        </h3>

                                        <p className="mt-2 text-xs text-muted-foreground">
                                            {card.description}
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Quick Actions */}
            <section>
                <div className="mb-5">
                    <h2 className="text-lg font-bold">Quick Actions</h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Jump directly to the tools you need.
                    </p>
                </div>

                <div className="grid gap-4 lg:grid-cols-3">
                    {quickActions.map((action, index) => {
                        const Icon = action.icon;

                        return (
                            <motion.div
                                key={action.href}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{
                                    duration: 0.35,
                                    delay: 0.2 + index * 0.08,
                                }}
                            >
                                <Link
                                    href={action.href}
                                    className="group flex h-full items-center gap-4 rounded-2xl border border-border/70 bg-card p-5 transition-all duration-300 hover:border-orange-500/40 hover:bg-orange-500/3"
                                >
                                    <div
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${action.background}`}
                                    >
                                        <Icon className={`h-6 w-6 ${action.color}`} />
                                    </div>

                                    <div className="min-w-0 flex-1">
                                        <h3 className="font-bold transition group-hover:text-orange-500">
                                            {action.title}
                                        </h3>

                                        <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                                            {action.description}
                                        </p>
                                    </div>

                                    <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground transition group-hover:translate-x-1 group-hover:text-orange-500" />
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Pending Review Notice */}
            {!loading && stats.pendingMenuItems > 0 && (
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col gap-4 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-5 sm:flex-row sm:items-center sm:justify-between"
                >
                    <div className="flex items-start gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                            <Clock className="h-5 w-5 text-amber-500" />
                        </div>

                        <div>
                            <h3 className="font-bold">
                                Menu items need your attention
                            </h3>

                            <p className="mt-1 text-sm text-muted-foreground">
                                You have{" "}
                                <span className="font-bold text-amber-500">
                                    {stats.pendingMenuItems}
                                </span>{" "}
                                pending menu item
                                {stats.pendingMenuItems === 1 ? "" : "s"} waiting for review.
                            </p>
                        </div>
                    </div>

                    <Link
                        href="/dashboard/admin/menu"
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-amber-600"
                    >
                        Review Items
                        <ArrowUpRight className="h-4 w-4" />
                    </Link>
                </motion.div>
            )}

            {/* Footer */}
            <div className="border-t border-border/60 pt-5">
                <p className="text-center text-xs text-muted-foreground">
                    PizzaHub Admin Dashboard · Manage your platform with confidence.
                </p>
            </div>
        </div>
    );
}