
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import type { OrderStatus } from "@/types/Order";

import {
    AlertCircle,
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    Eye,
    Loader2,
    MapPin,
    MessageSquare,
    Package,
    Phone,
    Pizza,
    RefreshCw,
    ShoppingBag,
    Store,
    X,
    XCircle,
} from "lucide-react";

import {
    Card,
    CardContent,
} from "@/components/ui/card";

import {
    Badge,
} from "@/components/ui/badge";

import {
    Button,
} from "@/components/ui/button";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type SessionUser = {
    id: string;
    name?: string;
    email?: string;
    role?: string;
    isBlocked?: boolean;
};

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

const filters: { label: string; value: FilterStatus }[] = [
    { label: "All Orders", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Accepted", value: "accepted" },
    { label: "Rejected", value: "rejected" },
    { label: "Cancelled", value: "cancelled" },
];

const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
    }).format(price || 0);

const formatDate = (date: string) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "Not available";

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
};

const getStatusStyle = (status: OrderStatus) => {
    switch (status) {
        case "pending":
            return "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400";

        case "accepted":
            return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";

        case "rejected":
            return "border-destructive/20 bg-destructive/10 text-destructive";

        case "cancelled":
            return "border-muted-foreground/20 bg-muted text-muted-foreground";

        default:
            return "border-border bg-muted text-muted-foreground";
    }
};

const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
        case "pending":
            return <Clock3 className="size-3.5" />;

        case "accepted":
            return <CheckCircle2 className="size-3.5" />;

        case "rejected":
            return <XCircle className="size-3.5" />;

        case "cancelled":
            return <X className="size-3.5" />;

        default:
            return null;
    }
};

export default function CustomerDashboard() {
    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    const user = session?.user as SessionUser | undefined;

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const [activeFilter, setActiveFilter] =
        useState<FilterStatus>("all");

    const [selectedOrder, setSelectedOrder] =
        useState<Order | null>(null);

    const [orderToCancel, setOrderToCancel] =
        useState<Order | null>(null);

    const [cancelling, setCancelling] = useState(false);

    // Fetch customer orders
    const fetchOrders = useCallback(
        async (customerId: string, isRefresh = false) => {
            if (!API_URL) {
                toast.error("API URL is not configured.");
                setLoading(false);
                setRefreshing(false);
                return;
            }

            if (isRefresh) {
                setRefreshing(true);
            } else {
                setLoading(true);
            }

            try {
                const response = await fetch(
                    `${API_URL}/orders?customerId=${encodeURIComponent(customerId)}`,
                    {
                        cache: "no-store",
                    }
                );

                const result = await response.json();

                if (!response.ok) {
                    throw new Error(
                        result.message || "Unable to load your orders."
                    );
                }

                const data = Array.isArray(result)
                    ? result
                    : result.data || [];

                setOrders(data);
            } catch (error) {
                console.error("Customer orders:", error);

                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load orders."
                );
            } finally {
                setLoading(false);
                setRefreshing(false);
            }
        },
        []
    );

    // Initial loading
    useEffect(() => {
        if (sessionLoading) return;

        let cancelled = false;

        Promise.resolve().then(() => {
            if (cancelled) return;

            if (user?.id) {
                void fetchOrders(user.id);
            } else {
                setOrders([]);
                setLoading(false);
            }
        });

        return () => {
            cancelled = true;
        };
    }, [sessionLoading, user?.id, fetchOrders]);

    // Order statistics
    const stats = useMemo(() => {
        return {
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
        };
    }, [orders]);

    // Filter orders
    const filteredOrders = useMemo(() => {
        if (activeFilter === "all") return orders;

        return orders.filter(
            (order) => order.status === activeFilter
        );
    }, [orders, activeFilter]);

    // Filter counts
    const filterCounts = useMemo(() => {
        return {
            all: orders.length,
            pending: stats.pending,
            accepted: stats.accepted,
            rejected: stats.rejected,
            cancelled: orders.filter(
                (order) => order.status === "cancelled"
            ).length,
        };
    }, [orders, stats]);

    // Cancel order
    const handleCancelOrder = async () => {
        if (!orderToCancel || !user?.id) return;

        if (orderToCancel.status !== "pending") {
            toast.error("Only pending orders can be cancelled.");
            setOrderToCancel(null);
            return;
        }

        if (!API_URL) {
            toast.error("API URL is not configured.");
            return;
        }

        setCancelling(true);

        try {
            const response = await fetch(
                `${API_URL}/orders/${orderToCancel._id}/cancel`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        customerId: user.id,
                    }),
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to cancel this order."
                );
            }

            setOrders((previous) =>
                previous.map((order) =>
                    order._id === orderToCancel._id
                        ? { ...order, status: "cancelled" }
                        : order
                )
            );

            setSelectedOrder((previous) =>
                previous?._id === orderToCancel._id
                    ? { ...previous, status: "cancelled" }
                    : previous
            );

            toast.success("Your order has been cancelled.");
            setOrderToCancel(null);
        } catch (error) {
            console.error("Cancel order:", error);

            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to cancel order."
            );
        } finally {
            setCancelling(false);
        }
    };

    const handleRefresh = () => {
        if (user?.id) {
            void fetchOrders(user.id, true);
        }
    };

    // Authentication loading
    if (sessionLoading) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <Loader2 className="size-8 animate-spin text-primary" />
            </div>
        );
    }

    // Authentication check
    if (!user?.id) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-4">
                <Card className="w-full max-w-md border-border/60">
                    <CardContent className="flex flex-col items-center p-8 text-center">
                        <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                            <ShoppingBag className="size-8 text-primary" />
                        </div>

                        <h2 className="text-xl font-bold">
                            Sign in to view your orders
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            Your order history and delivery updates will
                            appear here.
                        </p>
                        <Link href="/sign-in" className="mt-6 w-full rounded-xl">
                            Sign In
                            <ArrowRight className="ml-2 size-4" />
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (user.role !== "customer") {
        return (
            <div className="flex min-h-[70vh] items-center justify-center px-4">
                <Card className="w-full max-w-md border-border/60">
                    <CardContent className="flex flex-col items-center p-8 text-center">
                        <AlertCircle className="mb-4 size-10 text-destructive" />

                        <h2 className="text-xl font-bold">
                            Access Restricted
                        </h2>

                        <p className="mt-2 text-sm text-muted-foreground">
                            This dashboard is available to customer accounts.
                        </p>

                        <Link href="/dashboard" className="mt-6 rounded-xl">
                            Go to Dashboard
                        </Link>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">

                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
                >
                    <div>
                        <div className="mb-2 flex items-center gap-2">
                            <span className="size-2 rounded-full bg-primary" />
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                                Customer Dashboard
                            </p>
                        </div>

                        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                            Welcome back,{" "}
                            <span className="text-primary">
                                {user.name?.split(" ")[0] || "Foodie"}
                            </span>
                            !
                        </h1>

                        <p className="mt-2 text-sm text-muted-foreground sm:text-base">
                            Keep track of your delicious orders in one place.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <Button
                            variant="outline"
                            onClick={handleRefresh}
                            disabled={refreshing || loading}
                            className="rounded-xl"
                        >
                            <RefreshCw
                                className={`mr-2 size-4 ${refreshing ? "animate-spin" : ""}`}
                            />
                            Refresh
                        </Button>

                        <Link href="/menu" className="rounded-xl shadow-lg shadow-primary/20 flex items-center px-5 py-1 bg-primary border border-primary hover:bg-primary/90">
                            <Pizza className="mr-2 size-4" />
                            Explore Menu
                        </Link>
                    </div>
                </motion.div>

                {/* Overview */}
                <section className="space-y-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold">
                                Order Overview
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                A quick look at your order activity.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                        {[
                            {
                                label: "Total Orders",
                                value: stats.total,
                                icon: Package,
                                description: "All your orders",
                                color: "text-primary",
                                bg: "bg-primary/10",
                            },
                            {
                                label: "Pending",
                                value: stats.pending,
                                icon: Clock3,
                                description: "Awaiting response",
                                color: "text-amber-600 dark:text-amber-400",
                                bg: "bg-amber-500/10",
                            },
                            {
                                label: "Accepted",
                                value: stats.accepted,
                                icon: CheckCircle2,
                                description: "Confirmed orders",
                                color: "text-emerald-600 dark:text-emerald-400",
                                bg: "bg-emerald-500/10",
                            },
                            {
                                label: "Rejected",
                                value: stats.rejected,
                                icon: XCircle,
                                description: "Not accepted",
                                color: "text-destructive",
                                bg: "bg-destructive/10",
                            },
                        ].map((stat, index) => {
                            const Icon = stat.icon;

                            return (
                                <motion.div
                                    key={stat.label}
                                    initial={{ opacity: 0, y: 15 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.07 }}
                                >
                                    <Card className="h-full border-border/60 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                                        <CardContent className="p-4 sm:p-5">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className={`flex size-10 items-center justify-center rounded-xl ${stat.bg}`}>
                                                    <Icon className={`size-5 ${stat.color}`} />
                                                </div>

                                                <span className="text-2xl font-black tabular-nums sm:text-3xl">
                                                    {loading ? "—" : stat.value}
                                                </span>
                                            </div>

                                            <div className="mt-4">
                                                <p className="font-bold">
                                                    {stat.label}
                                                </p>
                                                <p className="mt-0.5 text-xs text-muted-foreground">
                                                    {stat.description}
                                                </p>
                                            </div>
                                        </CardContent>
                                    </Card>
                                </motion.div>
                            );
                        })}
                    </div>
                </section>

                {/* Orders */}
                <section className="space-y-5">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
                        <div>
                            <h2 className="text-xl font-bold sm:text-2xl">
                                My Orders
                            </h2>
                            <p className="mt-1 text-sm text-muted-foreground">
                                View your order details and track their status.
                            </p>
                        </div>

                        <p className="text-xs font-medium text-muted-foreground">
                            {filteredOrders.length}{" "}
                            {filteredOrders.length === 1 ? "order" : "orders"}{" "}
                            found
                        </p>
                    </div>

                    {/* Status Filters */}
                    <div className="flex gap-2 overflow-x-auto pb-2">
                        {filters.map((filter) => {
                            const isActive = activeFilter === filter.value;
                            const count = filterCounts[filter.value];

                            return (
                                <button
                                    key={filter.value}
                                    type="button"
                                    onClick={() => setActiveFilter(filter.value)}
                                    className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-semibold transition-all ${isActive
                                        ? "border-primary bg-primary text-primary-foreground shadow-md shadow-primary/15"
                                        : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
                                        }`}
                                >
                                    {filter.label}

                                    <span
                                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${isActive
                                            ? "bg-primary-foreground/20 text-primary-foreground"
                                            : "bg-muted text-muted-foreground"
                                            }`}
                                    >
                                        {count}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Loading */}
                    {loading ? (
                        <div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-2xl border border-dashed border-border">
                            <Loader2 className="size-8 animate-spin text-primary" />
                            <p className="text-sm text-muted-foreground">
                                Loading your orders...
                            </p>
                        </div>
                    ) : filteredOrders.length === 0 ? (
                        /* Empty State */
                        <Card className="border-dashed border-border/80 shadow-none">
                            <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                                <div className="mb-5 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                                    {activeFilter === "all" ? (
                                        <ShoppingBag className="size-8 text-primary" />
                                    ) : (
                                        <Package className="size-8 text-primary" />
                                    )}
                                </div>

                                <h3 className="text-lg font-bold">
                                    {activeFilter === "all"
                                        ? "No orders yet"
                                        : `No ${activeFilter} orders`}
                                </h3>

                                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                                    {activeFilter === "all"
                                        ? "Your next favorite pizza is waiting. Explore our menu and place your first order!"
                                        : `You don't have any ${activeFilter} orders at the moment.`}
                                </p>

                                {activeFilter === "all" ? (
                                    <Link href="/menu" className="rounded-xl shadow-lg shadow-primary/20 flex items-center px-5 py-1 bg-primary border border-primary hover:bg-primary/90 mt-3">
                                        Explore Menu
                                        <ArrowRight className="ml-2 size-4" />
                                    </Link>
                                ) : (
                                    <Button
                                        variant="outline"
                                        className="mt-6 rounded-xl"
                                        onClick={() => setActiveFilter("all")}
                                    >
                                        View All Orders
                                    </Button>
                                )}
                            </CardContent>
                        </Card>
                    ) : (
                        /* Order List */
                        <div className="space-y-4">
                            {filteredOrders.map((order, index) => (
                                <motion.div
                                    key={order._id}
                                    initial={{ opacity: 0, y: 12 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ delay: index * 0.04 }}
                                >
                                    <OrderCard
                                        order={order}
                                        onView={() => setSelectedOrder(order)}
                                        onCancel={() => setOrderToCancel(order)}
                                    />
                                </motion.div>
                            ))}
                        </div>
                    )}
                </section>
            </div>

            {/* Order Details Dialog */}
            <Dialog
                open={!!selectedOrder}
                onOpenChange={(open) => {
                    if (!open) setSelectedOrder(null);
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto p-0 sm:max-w-xl">
                    {selectedOrder && (
                        <>
                            <div className="border-b border-border/60 p-5 sm:p-6">
                                <DialogHeader>
                                    <div className="mb-3 flex items-center justify-between gap-3">
                                        <Badge
                                            variant="outline"
                                            className={`gap-1.5 rounded-full px-3 py-1.5 capitalize ${getStatusStyle(selectedOrder.status)}`}
                                        >
                                            {getStatusIcon(selectedOrder.status)}
                                            {selectedOrder.status}
                                        </Badge>

                                        <span className="text-xs text-muted-foreground">
                                            #{selectedOrder._id.slice(-8).toUpperCase()}
                                        </span>
                                    </div>

                                    <DialogTitle className="text-xl font-black">
                                        Order Details
                                    </DialogTitle>

                                    <DialogDescription>
                                        Review your order and delivery information.
                                    </DialogDescription>
                                </DialogHeader>
                            </div>

                            <div className="space-y-5 p-5 sm:p-6">
                                {/* Item */}
                                <div className="flex gap-4">
                                    <div className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-muted">
                                        {selectedOrder.item?.image ? (
                                            <Image
                                                src={selectedOrder.item.image}
                                                alt={selectedOrder.item.itemName || "Ordered item"}
                                                fill
                                                sizes="96px"
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="flex size-full items-center justify-center">
                                                <Pizza className="size-8 text-muted-foreground" />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex min-w-0 flex-1 flex-col justify-center">
                                        <h3 className="font-bold">
                                            {selectedOrder.item?.itemName || "Menu item"}
                                        </h3>

                                        {selectedOrder.item?.category && (
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {selectedOrder.item.category}
                                            </p>
                                        )}

                                        <p className="mt-2 text-lg font-black text-primary">
                                            {formatPrice(selectedOrder.item?.price || 0)}
                                        </p>

                                        <div className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                                            <Store className="size-3.5" />
                                            {selectedOrder.vendor?.businessName || "Restaurant"}
                                        </div>
                                    </div>
                                </div>

                                <div className="h-px bg-border/60" />

                                {/* Delivery Details */}
                                <div className="space-y-4">
                                    <h4 className="text-sm font-bold">
                                        Delivery Information
                                    </h4>

                                    <DetailRow
                                        icon={<CalendarDays />}
                                        label="Delivery Date"
                                        value={formatDate(selectedOrder.deliveryDate)}
                                    />

                                    <DetailRow
                                        icon={<MapPin />}
                                        label="Delivery Address"
                                        value={selectedOrder.deliveryAddress}
                                    />

                                    <DetailRow
                                        icon={<Phone />}
                                        label="Contact Number"
                                        value={selectedOrder.customerPhone || "Not provided"}
                                    />

                                    <DetailRow
                                        icon={<Clock3 />}
                                        label="Requested On"
                                        value={formatDate(selectedOrder.createdAt as string)}
                                    />

                                    {selectedOrder.message && (
                                        <DetailRow
                                            icon={<MessageSquare />}
                                            label="Additional Instructions"
                                            value={selectedOrder.message}
                                        />
                                    )}
                                </div>

                                <div className="h-px bg-border/60" />

                                {/* Payment */}
                                <div className="flex items-center justify-between gap-3 rounded-xl bg-muted/50 p-4">
                                    <div>
                                        <p className="text-sm font-semibold">
                                            Payment Method
                                        </p>
                                        <p className="mt-1 text-xs text-muted-foreground">
                                            Pay when your order arrives
                                        </p>
                                    </div>

                                    <Badge variant="secondary" className="rounded-full">
                                        Cash on Delivery
                                    </Badge>
                                </div>

                                {/* Actions */}
                                {selectedOrder.status === "pending" && (
                                    <Button
                                        variant="outline"
                                        className="w-full rounded-xl border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive"
                                        onClick={() => {
                                            setOrderToCancel(selectedOrder);
                                            setSelectedOrder(null);
                                        }}
                                    >
                                        <X className="mr-2 size-4" />
                                        Cancel This Order
                                    </Button>
                                )}
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Cancel Confirmation */}
            <AlertDialog
                open={!!orderToCancel}
                onOpenChange={(open) => {
                    if (!open && !cancelling) setOrderToCancel(null);
                }}
            >
                <AlertDialogContent className="rounded-2xl sm:max-w-md">
                    <AlertDialogHeader>
                        <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-destructive/10">
                            <AlertCircle className="size-6 text-destructive" />
                        </div>

                        <AlertDialogTitle>
                            Cancel this order?
                        </AlertDialogTitle>

                        <AlertDialogDescription>
                            Are you sure you want to cancel{" "}
                            <span className="font-semibold text-foreground">
                                {orderToCancel?.item?.itemName || "this order"}
                            </span>
                            ? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel
                            disabled={cancelling}
                            className="rounded-xl"
                        >
                            Keep Order
                        </AlertDialogCancel>

                        <AlertDialogAction
                            disabled={cancelling}
                            onClick={(event) => {
                                event.preventDefault();
                                void handleCancelOrder();
                            }}
                            className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {cancelling ? (
                                <>
                                    <Loader2 className="mr-2 size-4 animate-spin" />
                                    Cancelling...
                                </>
                            ) : (
                                "Yes, Cancel Order"
                            )}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}

// Order Card
function OrderCard({
    order,
    onView,
    onCancel,
}: {
    order: Order;
    onView: () => void;
    onCancel: () => void;
}) {
    return (
        <Card className="group overflow-hidden border-border/60 transition-all duration-300 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
            <CardContent className="p-0">
                {/* Main Content */}
                <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                    {/* Product */}
                    <div className="flex min-w-0 flex-1 items-center gap-4">
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted sm:size-24">
                            {order.item?.image ? (
                                <Image
                                    src={order.item.image}
                                    alt={order.item.itemName || "Ordered item"}
                                    fill
                                    sizes="96px"
                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            ) : (
                                <div className="flex size-full items-center justify-center">
                                    <Pizza className="size-8 text-muted-foreground" />
                                </div>
                            )}
                        </div>

                        <div className="min-w-0 space-y-1.5">
                            <h3 className="truncate font-bold sm:text-base">
                                {order.item?.itemName || "Menu item"}
                            </h3>

                            <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Store className="size-3.5 shrink-0" />
                                <span className="truncate">
                                    {order.vendor?.businessName || "Restaurant"}
                                </span>
                            </div>

                            <p className="text-base font-extrabold text-primary">
                                {formatPrice(order.item?.price || 0)}
                            </p>

                            <p className="text-[11px] text-muted-foreground">
                                Order #{order._id.slice(-8).toUpperCase()}
                            </p>
                        </div>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between gap-3 sm:flex-col sm:items-end sm:justify-center">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                            Order Status
                        </span>

                        <Badge
                            variant="outline"
                            className={`gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getStatusStyle(order.status)}`}
                        >
                            {getStatusIcon(order.status)}
                            {order.status}
                        </Badge>
                    </div>
                </div>

                {/* Delivery Summary */}
                <div className="grid gap-4 border-t border-border/60 bg-muted/20 px-4 py-4 sm:grid-cols-3 sm:px-5">
                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <CalendarDays className="size-4 text-primary" />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground">
                                Delivery Date
                            </p>
                            <p className="mt-1 text-sm font-semibold">
                                {formatDate(order.deliveryDate)}
                            </p>
                        </div>
                    </div>

                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <MapPin className="size-4 text-primary" />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground">
                                Delivery Address
                            </p>
                            <p className="mt-1 line-clamp-2 text-sm font-semibold leading-relaxed">
                                {order.deliveryAddress}
                            </p>
                        </div>
                    </div>

                    <div className="flex min-w-0 items-start gap-2.5">
                        <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                            <Clock3 className="size-4 text-primary" />
                        </div>

                        <div className="min-w-0">
                            <p className="text-[11px] text-muted-foreground">
                                Requested On
                            </p>
                            <p className="mt-1 text-sm font-semibold">
                                {formatDate(order.createdAt as string)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex flex-col gap-2 border-t border-border/60 p-3 sm:flex-row sm:justify-end sm:p-4">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={onView}
                        className="w-full rounded-xl sm:w-auto"
                    >
                        <Eye className="mr-2 size-4" />
                        View Details
                    </Button>

                    {order.status === "pending" && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onCancel}
                            className="w-full rounded-xl border border-red-400 text-destructive hover:bg-destructive hover:text-destructive flex items center sm:w-auto"
                        >
                            <X className="size-4" />
                            <span>Cancel Order</span>
                        </Button>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

// Reusable detail row
function DetailRow({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-start gap-3">
            <div className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground [&_svg]:size-4">
                {icon}
            </div>

            <div className="min-w-0 flex-1">
                <p className="text-xs text-muted-foreground">
                    {label}
                </p>
                <p className="mt-1 wrap-break-word text-sm font-medium leading-relaxed">
                    {value}
                </p>
            </div>
        </div>
    );
}
