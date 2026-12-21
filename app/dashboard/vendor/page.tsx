
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { authClient } from "@/lib/auth-client";

import {
    ArrowRight,
    ArrowUpRight,
    CheckCircle2,
    Clock3,
    Crown,
    Flame,
    Loader2,
    Package,
    Plus,
    RefreshCw,
    ShoppingBag,
    Sparkles,
    UtensilsCrossed,
    Pizza,
    CalendarDays,
} from "lucide-react";

type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";

interface MenuItem {
    _id: string;
    itemName: string;
    image?: string;
    images?: string[];
    price?: number;
    status: "pending" | "approved" | "rejected" | "inactive";
}

interface Order {
    _id: string;
    customerId: string;
    itemId: string;
    deliveryDate: string;
    deliveryAddress: string;
    status: OrderStatus;
    createdAt?: string;
    item?: {
        itemName?: string;
        image?: string;
        category?: string;
        price?: number;
    };
    vendor?: {
        businessName?: string;
    };
}

interface VendorProfile {
    businessName?: string;
    isPremium?: boolean;
    premium?: boolean;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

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

const statusColors: Record<OrderStatus, string> = {
    pending: "bg-amber-500",
    accepted: "bg-emerald-500",
    rejected: "bg-red-500",
    cancelled: "bg-muted-foreground/50",
};

function formatDate(date?: string) {
    if (!date) return "N/A";

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return date;

    return parsed.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function getItemImage(order: Order) {
    return order.item?.image || "";
}

export default function VendorDashboardPage() {
    const { data: session, isPending } = authClient.useSession();

    const vendorId = session?.user?.id;

    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [orders, setOrders] = useState<Order[]>([]);
    const [vendor, setVendor] = useState<VendorProfile | null>(null);

    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [error, setError] = useState("");

    const loadDashboard = useCallback(async () => {
        if (!vendorId || !API_URL) return;

        try {
            setError("");

            const [menuResponse, orderResponse, vendorResponse] =
                await Promise.all([
                    fetch(
                        `${API_URL}/vendor/menu-items?vendorId=${encodeURIComponent(vendorId)}`,
                        { cache: "no-store" }
                    ),
                    fetch(
                        `${API_URL}/vendor/orders?vendorId=${encodeURIComponent(vendorId)}`,
                        { cache: "no-store" }
                    ),
                    fetch(
                        `${API_URL}/vendors/me?vendorId=${encodeURIComponent(vendorId)}`,
                        { cache: "no-store" }
                    ),
                ]);

            const [menuData, orderData, vendorData] = await Promise.all([
                menuResponse.json(),
                orderResponse.json(),
                vendorResponse.json(),
            ]);

            if (!menuResponse.ok) {
                throw new Error(
                    menuData.message || "Failed to load menu items."
                );
            }

            if (!orderResponse.ok) {
                throw new Error(
                    orderData.message || "Failed to load orders."
                );
            }

            if (!vendorResponse.ok) {
                throw new Error(
                    vendorData.message || "Failed to load restaurant profile."
                );
            }

            setMenuItems(Array.isArray(menuData) ? menuData : []);
            setOrders(Array.isArray(orderData) ? orderData : []);
            setVendor(vendorData || null);
        } catch (err) {
            console.error("Vendor Dashboard Error:", err);

            setError(
                err instanceof Error
                    ? err.message
                    : "Failed to load dashboard information."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [vendorId]);

    useEffect(() => {
        if (isPending || !vendorId) return;

        void Promise.resolve().then(loadDashboard);
    }, [isPending, vendorId, loadDashboard]);

    const handleRefresh = async () => {
        setRefreshing(true);
        await loadDashboard();
    };

    // Menu analytics
    const menuStats = useMemo(
        () => ({
            total: menuItems.length,
            active: menuItems.filter(
                (item) => item.status === "approved"
            ).length,
            pending: menuItems.filter(
                (item) => item.status === "pending"
            ).length,
            inactive: menuItems.filter(
                (item) => item.status === "inactive"
            ).length,
        }),
        [menuItems]
    );

    // Order analytics
    const orderStats = useMemo(
        () => ({
            total: orders.length,
            pending: orders.filter(
                (order) => order.status === "pending"
            ).length,
            accepted: orders.filter(
                (order) => order.status === "accepted"
            ).length,
            rejected: orders.filter(
                (order) => order.status === "rejected"
            ).length,
            cancelled: orders.filter(
                (order) => order.status === "cancelled"
            ).length,
        }),
        [orders]
    );

    const orderBreakdown = [
        {
            label: "Pending",
            value: orderStats.pending,
            color: statusColors.pending,
        },
        {
            label: "Accepted",
            value: orderStats.accepted,
            color: statusColors.accepted,
        },
        {
            label: "Rejected",
            value: orderStats.rejected,
            color: statusColors.rejected,
        },
        {
            label: "Cancelled",
            value: orderStats.cancelled,
            color: statusColors.cancelled,
        },
    ];

    const recentOrders = useMemo(
        () => orders.slice(0, 5),
        [orders]
    );

    const isPremium = vendor?.isPremium === true || vendor?.premium === true;

    if (isPending || loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="size-7 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                        Loading your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (!vendorId) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                <h2 className="text-xl font-bold">Sign in required</h2>
                <p className="mt-2 text-sm text-muted-foreground">
                    Please sign in to access your vendor dashboard.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-6xl space-y-8 pb-12">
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

            {/* Error */}
            {error && (
                <div className="flex flex-col gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm text-red-500">{error}</p>

                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-red-500"
                    >
                        <RefreshCw
                            className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                        />
                        Retry
                    </button>
                </div>
            )}

            {/* Business Overview */}
            <section>
                <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-lg font-bold tracking-tight sm:text-xl">
                            Business Overview
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Your {"restaurant's"} performance at a glance.
                        </p>
                    </div>

                    <button
                        onClick={handleRefresh}
                        disabled={refreshing}
                        className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold transition hover:bg-muted disabled:opacity-50"
                    >
                        <RefreshCw
                            size={14}
                            className={refreshing ? "animate-spin" : ""}
                        />
                        Refresh Analytics
                    </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                        {
                            title: "Total Menu Items",
                            value: menuStats.total,
                            description: `${menuStats.active} active items`,
                            icon: UtensilsCrossed,
                            color: "bg-orange-500/10 text-orange-600",
                            href: "/dashboard/vendor/menu",
                        },
                        {
                            title: "Pending Orders",
                            value: orderStats.pending,
                            description: "Awaiting your response",
                            icon: Clock3,
                            color: "bg-amber-500/10 text-amber-600",
                            href: "/dashboard/vendor/orders",
                        },
                        {
                            title: "Accepted Orders",
                            value: orderStats.accepted,
                            description: "Successfully accepted",
                            icon: CheckCircle2,
                            color: "bg-green-500/10 text-green-600",
                            href: "/dashboard/vendor/orders",
                        },
                        {
                            title: "Total Orders",
                            value: orderStats.total,
                            description: "All-time customer orders",
                            icon: ShoppingBag,
                            color: "bg-blue-500/10 text-blue-600",
                            href: "/dashboard/vendor/orders",
                        },
                    ].map((stat, index) => {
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
                            >
                                <Link
                                    href={stat.href}
                                    className="group block rounded-2xl border border-border bg-card p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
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

                                        <h3 className="mt-1 text-3xl font-black tracking-tight tabular-nums">
                                            {stat.value}
                                        </h3>

                                        <p className="mt-2 text-xs text-muted-foreground">
                                            {stat.description}
                                        </p>
                                    </div>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Analytics */}
            <section className="grid gap-6 lg:grid-cols-2">
                {/* Order Analytics */}
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold">
                                Order Analytics
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Breakdown of your customer orders.
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <ShoppingBag size={20} />
                        </div>
                    </div>

                    <div className="mt-7">
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Total Orders
                                </p>
                                <p className="mt-1 text-3xl font-black tabular-nums">
                                    {orderStats.total}
                                </p>
                            </div>

                            <Link
                                href="/dashboard/vendor/orders"
                                className="text-xs font-bold text-primary hover:underline"
                            >
                                View orders
                            </Link>
                        </div>

                        {/* Distribution bar */}
                        <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-muted">
                            {orderBreakdown.map((item) => (
                                <div
                                    key={item.label}
                                    className={`${item.color} transition-all duration-500`}
                                    style={{
                                        width:
                                            orderStats.total > 0
                                                ? `${(item.value / orderStats.total) * 100}%`
                                                : "0%",
                                    }}
                                />
                            ))}
                        </div>

                        <div className="mt-6 space-y-4">
                            {orderBreakdown.map((item) => (
                                <div
                                    key={item.label}
                                    className="flex items-center justify-between"
                                >
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`size-2.5 rounded-full ${item.color}`}
                                        />
                                        <span className="text-sm text-muted-foreground">
                                            {item.label}
                                        </span>
                                    </div>

                                    <span className="text-sm font-bold tabular-nums">
                                        {item.value}
                                    </span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Menu Analytics */}
                <div className="rounded-2xl border border-border bg-card p-5 shadow-sm sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold">
                                Menu Performance
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                Monitor your menu item availability.
                            </p>
                        </div>

                        <div className="flex size-10 items-center justify-center rounded-xl bg-orange-500/10 text-orange-600">
                            <UtensilsCrossed size={20} />
                        </div>
                    </div>

                    <div className="mt-7">
                        <div className="flex items-end justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">
                                    Total Menu Items
                                </p>
                                <p className="mt-1 text-3xl font-black tabular-nums">
                                    {menuStats.total}
                                </p>
                            </div>

                            <Link
                                href="/dashboard/vendor/menu"
                                className="text-xs font-bold text-primary hover:underline"
                            >
                                Manage menu
                            </Link>
                        </div>

                        <div className="mt-6 space-y-5">
                            {[
                                {
                                    label: "Active Items",
                                    value: menuStats.active,
                                    color: "bg-emerald-500",
                                },
                                {
                                    label: "Pending Approval",
                                    value: menuStats.pending,
                                    color: "bg-amber-500",
                                },
                                {
                                    label: "Inactive Items",
                                    value: menuStats.inactive,
                                    color: "bg-muted-foreground/50",
                                },
                            ].map((item) => (
                                <div key={item.label}>
                                    <div className="mb-2 flex items-center justify-between gap-3">
                                        <span className="text-sm text-muted-foreground">
                                            {item.label}
                                        </span>

                                        <span className="text-sm font-bold tabular-nums">
                                            {item.value}
                                        </span>
                                    </div>

                                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                                            style={{
                                                width:
                                                    menuStats.total > 0
                                                        ? `${(item.value / menuStats.total) * 100}%`
                                                        : "0%",
                                            }}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="mt-6 rounded-xl bg-muted/40 p-4">
                            <p className="text-xs leading-relaxed text-muted-foreground">
                                {menuStats.pending > 0
                                    ? `You have ${menuStats.pending} menu item${menuStats.pending > 1 ? "s" : ""} waiting for admin approval.`
                                    : "Your menu has no items waiting for approval."}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Recent Orders and Subscription */}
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

                    {recentOrders.length > 0 ? (
                        <div className="mt-6 divide-y divide-border">
                            {recentOrders.map((order) => {
                                const image = getItemImage(order);

                                return (
                                    <div
                                        key={order._id}
                                        className="flex items-center gap-3 py-4 first:pt-0 last:pb-0 sm:gap-4"
                                    >
                                        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                                            {image ? (
                                                <Image
                                                    src={image}
                                                    alt={
                                                        order.item?.itemName ||
                                                        "Menu item"
                                                    }
                                                    fill
                                                    sizes="48px"
                                                    className="object-cover"
                                                />
                                            ) : (
                                                <div className="flex size-full items-center justify-center text-muted-foreground">
                                                    <Pizza size={21} />
                                                </div>
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-bold">
                                                {order.item?.itemName ||
                                                    "Menu Item"}
                                            </p>

                                            <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                                <CalendarDays size={12} />
                                                {formatDate(order.deliveryDate)}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 flex-col items-end gap-2">
                                            <span
                                                className={`rounded-full px-2.5 py-1 text-[10px] font-bold capitalize ${
                                                    order.status === "pending"
                                                        ? "bg-amber-500/10 text-amber-600"
                                                        : order.status === "accepted"
                                                          ? "bg-emerald-500/10 text-emerald-600"
                                                          : order.status === "rejected"
                                                            ? "bg-red-500/10 text-red-500"
                                                            : "bg-muted text-muted-foreground"
                                                }`}
                                            >
                                                {order.status}
                                            </span>

                                            <span className="text-[10px] text-muted-foreground">
                                                #{order._id.slice(-6).toUpperCase()}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="mt-6 flex min-h-55 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-muted/20 px-5 py-8 text-center">
                            <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                <ShoppingBag size={25} />
                            </div>

                            <h3 className="mt-4 font-bold">
                                No orders yet
                            </h3>

                            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
                                When customers order from your menu, their
                                requests will appear here.
                            </p>

                            <Link
                                href="/dashboard/vendor/orders"
                                className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary hover:underline"
                            >
                                Go to Orders
                                <ArrowRight size={15} />
                            </Link>
                        </div>
                    )}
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
                            {isPremium ? "Premium Plan" : "Free Plan"}
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            {isPremium
                                ? "Your restaurant has Premium access."
                                : "Upgrade to unlock more menu publishing capacity."}
                        </p>
                    </div>

                    <Link
                        href="/dashboard/vendor/subscription"
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/15 transition hover:bg-primary/90"
                    >
                        {isPremium ? "Manage Subscription" : "Explore Premium"}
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
