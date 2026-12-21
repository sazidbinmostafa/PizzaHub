"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { motion } from "motion/react";

import {
    CalendarDays,
    Check,
    CheckCircle2,
    Clock3,
    Loader2,
    MapPin,
    MessageSquare,
    Package,
    Pizza,
    RefreshCw,
    Search,
    ShieldCheck,
    UserRound,
    X,
    XCircle,
    Phone,
    Inbox,
} from "lucide-react";

type OrderStatus = "pending" | "accepted" | "rejected" | "cancelled";
type FilterStatus = "all" | OrderStatus;

interface Order {
    _id: string;
    vendorId: string;
    customerId: string;
    itemId: string;
    deliveryDate: string;
    deliveryAddress: string;
    customerPhone?: string;
    message?: string;
    status: OrderStatus;
    createdAt?: string;

    // Optional because your current backend does not populate customer.
    customer?: {
        name?: string;
        email?: string;
        image?: string;
    };

    // Your order creation route stores an item snapshot.
    item?: {
        itemName?: string;
        category?: string;
        price?: number;
        image?: string;
        images?: string[];
    };

    vendor?: {
        businessName?: string;
    };
}

interface ApiResponse {
    success?: boolean;
    message?: string;
    status?: OrderStatus;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const filters: { label: string; value: FilterStatus }[] = [
    { label: "All Orders", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
];

function formatDate(date?: string) {
    if (!date) return "Not specified";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return date;

    return parsedDate.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
    });
}

function formatPrice(price?: number) {
    return `$${(price ?? 0).toFixed(2)}`;
}

function getStatusStyle(status: OrderStatus) {
    switch (status) {
        case "pending":
            return "border-amber-500/20 bg-amber-500/10 text-amber-600";
        case "accepted":
            return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600";
        case "rejected":
            return "border-red-500/20 bg-red-500/10 text-red-500";
        case "cancelled":
            return "border-border bg-muted text-muted-foreground";
    }
}

function StatusIcon({ status }: { status: OrderStatus }) {
    switch (status) {
        case "pending":
            return <Clock3 className="size-3.5" />;
        case "accepted":
            return <CheckCircle2 className="size-3.5" />;
        case "rejected":
            return <XCircle className="size-3.5" />;
        case "cancelled":
            return <X className="size-3.5" />;
    }
}

function getItemImage(order: Order) {
    return order.item?.image || order.item?.images?.[0] || "";
}

export default function VendorOrdersPage() {
    const { data: session, isPending } = authClient.useSession();

    const [orders, setOrders] = useState<Order[]>([]);
    const [loadedVendorId, setLoadedVendorId] = useState<string | null>(null);

    const [loadingAction, setLoadingAction] = useState<string | null>(null);
    const [refreshing, setRefreshing] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");
    const [activeFilter, setActiveFilter] = useState<FilterStatus>("all");

    const vendorId = session?.user?.id;

    const fetchOrders = useCallback(
        async (id: string, signal?: AbortSignal): Promise<Order[]> => {
            if (!API_URL) {
                throw new Error("API URL is not configured.");
            }

            const response = await fetch(
                `${API_URL}/vendor/orders?vendorId=${encodeURIComponent(id)}`,
                {
                    cache: "no-store",
                    signal,
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Failed to load customer orders."
                );
            }

            // Your backend returns a plain array.
            return Array.isArray(result) ? result : result.data ?? [];
        },
        []
    );

    // Load orders.
    useEffect(() => {
        if (isPending || !vendorId) return;

        const controller = new AbortController();

        const loadOrders = async () => {
            try {
                const data = await fetchOrders(
                    vendorId,
                    controller.signal
                );

                if (!controller.signal.aborted) {
                    setOrders(data);
                    setError("");
                }
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") {
                    return;
                }

                console.error("Vendor Orders Error:", err);

                if (!controller.signal.aborted) {
                    setError(
                        err instanceof Error
                            ? err.message
                            : "Unable to load your orders."
                    );
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoadedVendorId(vendorId);
                }
            }
        };

        // Defer the request so the effect does not synchronously
        // trigger state updates through loadOrders().
        void Promise.resolve().then(loadOrders);

        return () => controller.abort();
    }, [vendorId, isPending, fetchOrders]);

    const refreshOrders = async () => {
        if (!vendorId || refreshing) return;

        try {
            setRefreshing(true);
            setError("");
            setSuccess("");

            const data = await fetchOrders(vendorId);
            setOrders(data);
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Unable to refresh orders."
            );
        } finally {
            setRefreshing(false);
        }
    };

    // Accept or reject a pending order.
    const handleOrderAction = async (
        orderId: string,
        status: "accepted" | "rejected"
    ) => {
        if (!vendorId || loadingAction) return;

        const selectedOrder = orders.find(
            (order) => order._id === orderId
        );

        // Only pending orders can be modified.
        if (!selectedOrder || selectedOrder.status !== "pending") {
            return;
        }

        try {
            setLoadingAction(orderId);
            setError("");
            setSuccess("");

            if (!API_URL) {
                throw new Error("API URL is not configured.");
            }

            const response = await fetch(
                `${API_URL}/vendor/orders/${encodeURIComponent(orderId)}`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        vendorId,
                        status,
                    }),
                }
            );

            const result: ApiResponse = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.message || "Failed to update order."
                );
            }

            // IMPORTANT:
            // Your PATCH route returns { success, message, status },
            // NOT an updated order array.
            setOrders((currentOrders) =>
                currentOrders.map((order) =>
                    order._id === orderId
                        ? {
                              ...order,
                              status: result.status ?? status,
                          }
                        : order
                )
            );

            setSuccess(
                result.message ||
                    `Order ${status} successfully!`
            );
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : "Something went wrong."
            );
        } finally {
            setLoadingAction(null);
        }
    };

    // Statistics.
    const stats = useMemo(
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
        }),
        [orders]
    );

    // Search and status filtering.
    const filteredOrders = useMemo(() => {
        const query = search.trim().toLowerCase();

        return orders.filter((order) => {
            const matchesStatus =
                activeFilter === "all" ||
                order.status === activeFilter;

            const searchableValues = [
                order.customer?.name,
                order.customer?.email,
                order.customerId,
                order.customerPhone,
                order.item?.itemName,
                order.deliveryAddress,
                order._id,
            ];

            const matchesSearch =
                !query ||
                searchableValues.some((value) =>
                    value?.toLowerCase().includes(query)
                );

            return matchesStatus && matchesSearch;
        });
    }, [orders, activeFilter, search]);

    if (isPending || (vendorId && loadedVendorId !== vendorId)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="size-7 animate-spin text-orange-500" />
                    <p className="text-sm text-muted-foreground">
                        Loading your orders...
                    </p>
                </div>
            </div>
        );
    }

    if (!vendorId) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
                <div className="flex size-16 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                    <ShieldCheck className="size-8" />
                </div>

                <h2 className="text-xl font-bold">Sign in required</h2>

                <p className="text-sm text-muted-foreground">
                    Please sign in to manage customer orders.
                </p>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-6xl space-y-8 pb-12">
            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
            >
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold tracking-wider text-orange-500">
                        <Package className="size-4" />
                        ORDER MANAGEMENT
                    </div>

                    <h1 className="text-3xl font-bold tracking-tight">
                        Customer Orders
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Review incoming orders and manage your {"restaurant's"}
                        requests.
                    </p>
                </div>

                <button
                    onClick={refreshOrders}
                    disabled={refreshing}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RefreshCw
                        className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    {refreshing ? "Refreshing..." : "Refresh"}
                </button>
            </motion.div>

            {/* Statistics */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    {
                        label: "Total Orders",
                        value: stats.total,
                        icon: Package,
                        color: "text-foreground",
                        bg: "bg-muted",
                    },
                    {
                        label: "Pending",
                        value: stats.pending,
                        icon: Clock3,
                        color: "text-amber-600",
                        bg: "bg-amber-500/10",
                    },
                    {
                        label: "Accepted",
                        value: stats.accepted,
                        icon: CheckCircle2,
                        color: "text-emerald-600",
                        bg: "bg-emerald-500/10",
                    },
                    {
                        label: "Rejected",
                        value: stats.rejected,
                        icon: XCircle,
                        color: "text-red-500",
                        bg: "bg-red-500/10",
                    },
                ].map((stat, index) => (
                    <motion.div
                        key={stat.label}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.06 }}
                        className="rounded-2xl border border-border bg-card p-4 sm:p-5"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-sm text-muted-foreground">
                                {stat.label}
                            </p>

                            <div
                                className={`rounded-xl p-2.5 ${stat.bg} ${stat.color}`}
                            >
                                <stat.icon className="size-4" />
                            </div>
                        </div>

                        <p className="mt-3 text-2xl font-bold tabular-nums">
                            {stat.value}
                        </p>
                    </motion.div>
                ))}
            </div>

            {/* Notifications */}
            {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500">
                    <XCircle className="mt-0.5 size-4 shrink-0" />
                    <p>{error}</p>
                </div>
            )}

            {success && (
                <div className="flex items-start gap-3 rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-4 text-sm text-emerald-600">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
                    <p>{success}</p>
                </div>
            )}

            {/* Search and Filters */}
            <div className="space-y-4">
                <div className="relative max-w-lg">
                    <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                    <input
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                        placeholder="Search customer, item, phone or address..."
                        className="h-11 w-full rounded-xl border border-border bg-card pl-10 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10"
                    />
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1">
                    {filters.map((filter) => {
                        const count =
                            filter.value === "all"
                                ? stats.total
                                : orders.filter(
                                      (order) =>
                                          order.status === filter.value
                                  ).length;

                        const isActive =
                            activeFilter === filter.value;

                        return (
                            <button
                                key={filter.value}
                                onClick={() =>
                                    setActiveFilter(filter.value)
                                }
                                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                                    isActive
                                        ? "bg-orange-600 text-white shadow-sm shadow-orange-600/20"
                                        : "border border-border bg-card text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                            >
                                {filter.label}

                                <span
                                    className={`rounded-md px-1.5 py-0.5 text-xs ${
                                        isActive
                                            ? "bg-white/15 text-white"
                                            : "bg-muted text-muted-foreground"
                                    }`}
                                >
                                    {count}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Order Results */}
            <div className="space-y-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">
                        {activeFilter === "all"
                            ? "All Orders"
                            : `${activeFilter.charAt(0).toUpperCase()}${activeFilter.slice(1)} Orders`}
                    </h2>

                    <span className="text-xs text-muted-foreground">
                        {filteredOrders.length}{" "}
                        {filteredOrders.length === 1 ? "order" : "orders"}
                    </span>
                </div>

                {filteredOrders.length > 0 ? (
                    filteredOrders.map((order, index) => {
                        const image = getItemImage(order);
                        const isProcessing =
                            loadingAction === order._id;

                        return (
                            <motion.article
                                key={order._id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.04 }}
                                className="overflow-hidden rounded-2xl border border-border bg-card transition-all duration-300 hover:border-orange-500/25 hover:shadow-lg hover:shadow-orange-500/5"
                            >
                                <div className="space-y-5 p-4 sm:p-6">
                                    {/* Order heading */}
                                    <div className="flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <p className="text-[11px] font-semibold tracking-wider text-muted-foreground">
                                                ORDER ID
                                            </p>

                                            <p className="mt-1 font-mono text-sm font-bold">
                                                #{order._id.slice(-8).toUpperCase()}
                                            </p>
                                        </div>

                                        <span
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                                        >
                                            <StatusIcon status={order.status} />
                                            {order.status}
                                        </span>
                                    </div>

                                    <div className="h-px bg-border" />

                                    {/* Customer and item */}
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        {/* Customer */}
                                        <div className="min-w-0 space-y-3">
                                            <p className="text-[11px] font-bold tracking-wider text-muted-foreground">
                                                CUSTOMER
                                            </p>

                                            <div className="flex items-center gap-3">
                                                <div className="flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-orange-500/10 text-orange-600">
                                                    {order.customer?.image ? (
                                                        <Image
                                                            src={order.customer.image}
                                                            alt={
                                                                order.customer.name ||
                                                                "Customer"
                                                            }
                                                            width={44}
                                                            height={44}
                                                            className="size-full object-cover"
                                                        />
                                                    ) : (
                                                        <UserRound className="size-5" />
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">
                                                        {order.customer?.name ||
                                                            `Customer #${order.customerId.slice(-6)}`}
                                                    </p>

                                                    <p className="truncate text-xs text-muted-foreground">
                                                        {order.customer?.email ||
                                                            "Customer details"}
                                                    </p>
                                                </div>
                                            </div>

                                            {order.customerPhone && (
                                                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                    <Phone className="size-3.5 shrink-0 text-orange-500" />
                                                    {order.customerPhone}
                                                </div>
                                            )}
                                        </div>

                                        {/* Item */}
                                        <div className="min-w-0 space-y-3">
                                            <p className="text-[11px] font-bold tracking-wider text-muted-foreground">
                                                ORDERED ITEM
                                            </p>

                                            <div className="flex items-center gap-3">
                                                <div className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-muted">
                                                    {image ? (
                                                        <Image
                                                            src={image}
                                                            alt={
                                                                order.item?.itemName ||
                                                                "Menu item"
                                                            }
                                                            fill
                                                            sizes="56px"
                                                            className="object-cover"
                                                        />
                                                    ) : (
                                                        <div className="flex size-full items-center justify-center">
                                                            <Pizza className="size-6 text-muted-foreground" />
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold">
                                                        {order.item?.itemName ||
                                                            "Menu item"}
                                                    </p>

                                                    <p className="mt-1 text-xs text-muted-foreground">
                                                        {order.item?.category ||
                                                            "Food"}
                                                    </p>

                                                    <p className="mt-1 text-sm font-bold text-orange-500">
                                                        {formatPrice(
                                                            order.item?.price
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Delivery information */}
                                    <div className="grid gap-4 rounded-xl bg-muted/40 p-4 sm:grid-cols-2">
                                        <div className="flex items-start gap-3">
                                            <CalendarDays className="mt-0.5 size-4 shrink-0 text-orange-500" />

                                            <div>
                                                <p className="text-xs text-muted-foreground">
                                                    Delivery Date
                                                </p>

                                                <p className="mt-1 text-sm font-semibold">
                                                    {formatDate(
                                                        order.deliveryDate
                                                    )}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-start gap-3">
                                            <MapPin className="mt-0.5 size-4 shrink-0 text-orange-500" />

                                            <div className="min-w-0">
                                                <p className="text-xs text-muted-foreground">
                                                    Delivery Address
                                                </p>

                                                <p className="mt-1 wrap-break-word text-sm font-semibold">
                                                    {order.deliveryAddress ||
                                                        "Not provided"}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Customer message */}
                                    {order.message && (
                                        <div className="flex items-start gap-3">
                                            <MessageSquare className="mt-0.5 size-4 shrink-0 text-muted-foreground" />

                                            <div className="min-w-0">
                                                <p className="text-[11px] font-bold tracking-wider text-muted-foreground">
                                                    CUSTOMER MESSAGE
                                                </p>

                                                <p className="mt-1 text-sm leading-6">
                                                    {order.message}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {/* Footer */}
                                    <div className="flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
                                        <p className="text-xs text-muted-foreground">
                                            Requested on{" "}
                                            <span className="font-medium text-foreground">
                                                {formatDate(order.createdAt)}
                                            </span>
                                        </p>

                                        {order.status === "pending" ? (
                                            <div className="grid grid-cols-2 gap-2 sm:flex">
                                                <button
                                                    disabled={!!loadingAction}
                                                    onClick={() =>
                                                        handleOrderAction(
                                                            order._id,
                                                            "rejected"
                                                        )
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-500/20 px-4 py-2.5 text-sm font-semibold text-red-500 transition hover:bg-red-500/5 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {isProcessing ? (
                                                        <Loader2 className="size-4 animate-spin" />
                                                    ) : (
                                                        <X className="size-4" />
                                                    )}
                                                    Reject
                                                </button>

                                                <button
                                                    disabled={!!loadingAction}
                                                    onClick={() =>
                                                        handleOrderAction(
                                                            order._id,
                                                            "accepted"
                                                        )
                                                    }
                                                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700 disabled:cursor-not-allowed disabled:opacity-50"
                                                >
                                                    {isProcessing ? (
                                                        <Loader2 className="size-4 animate-spin" />
                                                    ) : (
                                                        <Check className="size-4" />
                                                    )}
                                                    Accept Order
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                                                <StatusIcon status={order.status} />
                                                This order has been {order.status}.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </motion.article>
                        );
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-5 py-16 text-center">
                        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                            {search || activeFilter !== "all" ? (
                                <Search className="size-7" />
                            ) : (
                                <Inbox className="size-7" />
                            )}
                        </div>

                        <h3 className="text-lg font-bold">
                            {search || activeFilter !== "all"
                                ? "No matching orders"
                                : "No orders yet"}
                        </h3>

                        <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                            {search || activeFilter !== "all"
                                ? "There are no orders matching your current search or filter."
                                : "When customers order from your restaurant, their orders will appear here."}
                        </p>

                        {(search || activeFilter !== "all") && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setActiveFilter("all");
                                }}
                                className="mt-5 text-sm font-semibold text-orange-500 transition hover:text-orange-600"
                            >
                                Clear filters
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
