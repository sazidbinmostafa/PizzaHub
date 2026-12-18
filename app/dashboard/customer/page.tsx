
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    MapPin,
    Package,
    Pizza,
    RefreshCw,
    ShoppingBag,
    X,
    XCircle,
    Eye,
    Loader2,
    Store,
    MessageSquare,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

import {
    Card,
    CardContent,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type OrderStatus =
    | "pending"
    | "accepted"
    | "rejected"
    | "cancelled";

type Order = {
    _id: string;
    itemId: string;
    vendorId: string;
    customerId: string;
    deliveryDate: string;
    deliveryAddress: string;
    message?: string;
    status: OrderStatus;
    createdAt: string;
    item: {
        itemName: string;
        images: string[];
        category?: string;
        price: number;
    };
    vendor: {
        businessName: string;
        logo?: string;
        city?: string;
        area?: string;
        phone?: string;
    };
};

type SessionUser = {
    id: string;
    role?: "customer" | "vendor" | "admin";
    isBlocked?: boolean;
};

function formatPrice(price: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    }).format(price);
}

function formatDate(date: string) {
    if (!date) return "Not specified";

    return new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function getStatusStyle(status: OrderStatus) {
    switch (status) {
        case "pending":
            return "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400";
        case "accepted":
            return "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400";
        case "rejected":
            return "border-red-500/20 bg-red-500/10 text-red-600 dark:text-red-400";
        case "cancelled":
            return "border-muted-foreground/20 bg-muted text-muted-foreground";
        default:
            return "border-muted bg-muted text-muted-foreground";
    }
}

function getStatusIcon(status: OrderStatus) {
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

async function readResponse(response: Response) {
    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
    }

    return data;
}

export default function CustomerDashboardPage() {
    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    const user = session?.user as SessionUser | undefined;

    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
    const [cancelling, setCancelling] = useState(false);

    async function fetchOrders(customerId: string) {
        try {
            setLoading(true);
            setError("");

            const response = await fetch(
                `${API_URL}/orders?customerId=${customerId}`
            );

            const result = await readResponse(response);
            setOrders(Array.isArray(result) ? result : result.data || []);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Failed to load your orders.";

            setError(message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (sessionLoading) return;

        Promise.resolve().then(() => {
            if (user?.id) {
                fetchOrders(user.id);
            } else {
                setLoading(false);
            }
        });
    }, [sessionLoading, user?.id]);

    async function handleCancelOrder() {
        if (!orderToCancel || !user?.id) return;

        if (
            orderToCancel.customerId !== user.id ||
            orderToCancel.status !== "pending"
        ) {
            toast.error("This order can no longer be cancelled.");
            setOrderToCancel(null);
            return;
        }

        try {
            setCancelling(true);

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

            const result = await readResponse(response);

            setOrders((current) =>
                current.map((order) =>
                    order._id === orderToCancel._id
                        ? { ...order, status: "cancelled" }
                        : order
                )
            );

            if (selectedOrder?._id === orderToCancel._id) {
                setSelectedOrder((current) =>
                    current
                        ? { ...current, status: "cancelled" }
                        : null
                );
            }

            toast.success(result.message || "Order cancelled successfully.");
            setOrderToCancel(null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to cancel order."
            );
        } finally {
            setCancelling(false);
        }
    }

    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
        (order) => order.status === "pending"
    ).length;
    const acceptedOrders = orders.filter(
        (order) => order.status === "accepted"
    ).length;
    const rejectedOrders = orders.filter(
        (order) => order.status === "rejected"
    ).length;

    const statistics = [
        {
            title: "Total Orders",
            value: totalOrders,
            icon: ShoppingBag,
            description: "All your orders",
            color: "text-primary",
            background: "bg-primary/10",
        },
        {
            title: "Pending",
            value: pendingOrders,
            icon: Clock3,
            description: "Waiting for confirmation",
            color: "text-amber-600 dark:text-amber-400",
            background: "bg-amber-500/10",
        },
        {
            title: "Accepted",
            value: acceptedOrders,
            icon: CheckCircle2,
            description: "Confirmed by restaurants",
            color: "text-emerald-600 dark:text-emerald-400",
            background: "bg-emerald-500/10",
        },
        {
            title: "Rejected",
            value: rejectedOrders,
            icon: XCircle,
            description: "Orders not accepted",
            color: "text-red-600 dark:text-red-400",
            background: "bg-red-500/10",
        },
    ];

    if (sessionLoading || (loading && !orders.length)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
                        <Loader2 className="size-7 animate-spin text-primary" />
                    </div>
                    <p className="text-sm text-muted-foreground">
                        Preparing your dashboard...
                    </p>
                </div>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Card className="w-full max-w-md border-border/60">
                    <CardContent className="flex flex-col items-center p-8 text-center">
                        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                            <ShoppingBag className="size-8 text-primary" />
                        </div>
                        <h2 className="text-xl font-bold">Sign in required</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            Please sign in to access your customer dashboard.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    if (user.role !== "customer") {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Card className="w-full max-w-md border-border/60">
                    <CardContent className="flex flex-col items-center p-8 text-center">
                        <Package className="mb-4 size-10 text-primary" />
                        <h2 className="text-xl font-bold">Access restricted</h2>
                        <p className="mt-2 text-sm text-muted-foreground">
                            This dashboard is available to customer accounts only.
                        </p>
                    </CardContent>
                </Card>
            </div>
        );
    }

    return (
        <div className="space-y-8 py-10 max-w-7xl mx-auto px-5">
            {/* Welcome Header */}
            <motion.section
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-3xl border border-primary/15 bg-linear-to-br from-primary/15 via-card to-orange-500/5 p-6 sm:p-8"
            >
                <div className="pointer-events-none absolute -right-12 -top-20 size-64 rounded-full bg-primary/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 right-1/3 size-52 rounded-full bg-orange-500/10 blur-3xl" />

                <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
                    <div className="max-w-xl">
                        <Badge className="mb-4 border-primary/20 bg-primary/10 text-primary hover:bg-primary/10">
                            <Pizza className="mr-1.5 size-3.5" />
                            Customer Dashboard
                        </Badge>

                        <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                            Welcome back,{" "}
                            <span className="text-primary">
                                {session?.user?.name?.split(" ")[0] || "Pizza Lover"}!
                            </span>
                        </h1>

                        <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground sm:text-base">
                            Your next favorite bite is just around the corner.
                            Keep track of your orders and stay updated on every request.
                        </p>
                    </div>

                    <div className="flex size-20 shrink-0 items-center justify-center self-start rounded-3xl border border-primary/20 bg-background/70 shadow-xl shadow-primary/5 sm:size-28 sm:self-center">
                        <Pizza className="size-10 text-primary sm:size-14" />
                    </div>
                </div>
            </motion.section>

            {/* Overview */}
            <section className="space-y-4">
                <div>
                    <h2 className="text-xl font-bold tracking-tight">
                        Order Overview
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                        A quick look at your ordering activity.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {statistics.map((stat, index) => {
                        const Icon = stat.icon;

                        return (
                            <motion.div
                                key={stat.title}
                                initial={{ opacity: 0, y: 14 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: index * 0.07 }}
                            >
                                <Card className="group h-full border-border/60 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5">
                                    <CardContent className="flex items-center justify-between gap-3 p-5">
                                        <div>
                                            <p className="text-sm font-medium text-muted-foreground">
                                                {stat.title}
                                            </p>
                                            <p className="mt-2 text-3xl font-black tracking-tight">
                                                {stat.value}
                                            </p>
                                            <p className="mt-1 text-xs text-muted-foreground">
                                                {stat.description}
                                            </p>
                                        </div>

                                        <div className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${stat.background} ${stat.color} transition-transform group-hover:scale-110`}>
                                            <Icon className="size-6" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* My Orders */}
            <section className="space-y-5">
                <div className="flex flex-wrap items-end justify-between gap-3">
                    <div>
                        <h2 className="text-xl font-bold tracking-tight">
                            My Orders
                        </h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Track your requests and manage pending orders.
                        </p>
                    </div>

                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => fetchOrders(user.id)}
                        disabled={loading}
                    >
                        <RefreshCw className={`mr-2 size-4 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
                </div>

                {error ? (
                    <Card className="border-destructive/20">
                        <CardContent className="flex flex-col items-center p-8 text-center">
                            <XCircle className="mb-3 size-9 text-destructive" />
                            <h3 className="font-semibold">{"Couldn't"} load your orders</h3>
                            <p className="mt-2 text-sm text-muted-foreground">
                                {error}
                            </p>
                            <Button
                                className="mt-5"
                                variant="outline"
                                onClick={() => fetchOrders(user.id)}
                            >
                                <RefreshCw className="mr-2 size-4" />
                                Try again
                            </Button>
                        </CardContent>
                    </Card>
                ) : orders.length === 0 ? (
                    <Card className="overflow-hidden border-dashed border-border/80">
                        <CardContent className="flex flex-col items-center px-6 py-14 text-center">
                            <div className="mb-5 flex size-20 items-center justify-center rounded-3xl bg-primary/10">
                                <ShoppingBag className="size-9 text-primary" />
                            </div>
                            <h3 className="text-lg font-bold">No orders yet</h3>
                            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                Your delicious pizza journey starts here.
                                Explore the menu and place your first order!
                            </p>
                            <Link
                                href="/menu"
                                className="mt-6 inline-flex h-10 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground shadow transition-colors hover:bg-primary/90"
                            >
                                <Pizza className="mr-2 size-4" />
                                Explore Menu
                            </Link>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="space-y-4">
                        {orders.map((order, index) => (
                            <motion.div
                                key={order._id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: Math.min(index * 0.04, 0.3) }}
                            >
                                <Card className="overflow-hidden border-border/60 transition-all duration-300 hover:border-primary/25 hover:shadow-lg hover:shadow-primary/5">
                                    <CardContent className="p-4 sm:p-5">
                                        <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
                                            {/* Item */}
                                            <div className="flex min-w-0 flex-1 items-center gap-4">
                                                <div className="relative size-20 shrink-0 overflow-hidden rounded-2xl bg-muted sm:size-24">
                                                    {order.item?.images?.[0] ? (
                                                        <Image
                                                            src={order.item.images[0]}
                                                            alt={order.item.itemName || "Ordered item"}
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

                                                <div className="min-w-0 space-y-1.5">
                                                    <h3 className="truncate font-bold">
                                                        {order.item?.itemName || "Menu item"}
                                                    </h3>

                                                    <p className="text-sm font-semibold text-primary">
                                                        {formatPrice(order.item?.price || 0)}
                                                    </p>

                                                    <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                                        <Store className="size-3.5 shrink-0" />
                                                        <span className="truncate">
                                                            {order.vendor?.businessName || "Restaurant"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Delivery Details */}
                                            <div className="grid flex-1 gap-3 text-sm sm:grid-cols-2 lg:max-w-md">
                                                <div className="flex items-start gap-2">
                                                    <CalendarDays className="mt-0.5 size-4 shrink-0 text-primary" />
                                                    <div className="min-w-0">
                                                        <p className="text-xs text-muted-foreground">
                                                            Delivery Date
                                                        </p>
                                                        <p className="mt-0.5 font-medium">
                                                            {formatDate(order.deliveryDate)}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-start gap-2">
                                                    <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                                                    <div className="min-w-0">
                                                        <p className="text-xs text-muted-foreground">
                                                            Delivery Address
                                                        </p>
                                                        <p className="mt-0.5 line-clamp-2 font-medium">
                                                            {order.deliveryAddress}
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="flex items-start gap-2 sm:col-span-2">
                                                    <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" />
                                                    <div>
                                                        <p className="text-xs text-muted-foreground">
                                                            Requested On
                                                        </p>
                                                        <p className="mt-0.5 font-medium">
                                                            {formatDate(order.createdAt)}
                                                        </p>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Status and Actions */}
                                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-4 lg:w-44 lg:flex-col lg:items-end lg:border-l lg:border-t-0 lg:pl-5 lg:pt-0">
                                                <Badge
                                                    variant="outline"
                                                    className={`gap-1.5 rounded-full px-3 py-1.5 capitalize ${getStatusStyle(order.status)}`}
                                                >
                                                    {getStatusIcon(order.status)}
                                                    {order.status}
                                                </Badge>

                                                <div className="flex items-center gap-2">
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => setSelectedOrder(order)}
                                                    >
                                                        <Eye className="mr-1.5 size-4" />
                                                        Details
                                                    </Button>

                                                    {order.status === "pending" && (
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                                                            onClick={() => setOrderToCancel(order)}
                                                        >
                                                            <X className="mr-1 size-4" />
                                                            Cancel
                                                        </Button>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        ))}
                    </div>
                )}
            </section>

            {/* Order Details Dialog */}
            <Dialog
                open={!!selectedOrder}
                onOpenChange={(open) => !open && setSelectedOrder(null)}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    {selectedOrder && (
                        <>
                            <DialogHeader>
                                <DialogTitle className="text-xl">
                                    Order Details
                                </DialogTitle>
                                <DialogDescription>
                                    Your order information and current status.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="space-y-5">
                                <div className="relative aspect-video overflow-hidden rounded-2xl bg-muted">
                                    {selectedOrder.item?.images?.[0] ? (
                                        <Image
                                            src={selectedOrder.item.images[0]}
                                            alt={selectedOrder.item.itemName}
                                            fill
                                            sizes="(max-width: 640px) 100vw, 500px"
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-full items-center justify-center">
                                            <Pizza className="size-12 text-muted-foreground" />
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-start justify-between gap-3">
                                    <div>
                                        <h3 className="text-lg font-bold">
                                            {selectedOrder.item?.itemName}
                                        </h3>
                                        <p className="mt-1 font-semibold text-primary">
                                            {formatPrice(selectedOrder.item?.price || 0)}
                                        </p>
                                    </div>

                                    <Badge
                                        variant="outline"
                                        className={`gap-1.5 capitalize ${getStatusStyle(selectedOrder.status)}`}
                                    >
                                        {getStatusIcon(selectedOrder.status)}
                                        {selectedOrder.status}
                                    </Badge>
                                </div>

                                <div className="rounded-2xl border bg-muted/30 p-4">
                                    <div className="flex items-center gap-3">
                                        {selectedOrder.vendor?.logo ? (
                                            <div className="relative size-12 overflow-hidden rounded-xl bg-background">
                                                <Image
                                                    src={selectedOrder.vendor.logo}
                                                    alt={selectedOrder.vendor.businessName}
                                                    fill
                                                    sizes="48px"
                                                    className="object-cover"
                                                />
                                            </div>
                                        ) : (
                                            <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                                <Store className="size-5" />
                                            </div>
                                        )}

                                        <div className="min-w-0">
                                            <p className="text-xs text-muted-foreground">
                                                Restaurant
                                            </p>
                                            <p className="truncate font-semibold">
                                                {selectedOrder.vendor?.businessName || "Restaurant"}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                {[selectedOrder.vendor?.area, selectedOrder.vendor?.city]
                                                    .filter(Boolean)
                                                    .join(", ")}
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Delivery Date
                                        </p>
                                        <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                                            <CalendarDays className="size-4 text-primary" />
                                            {formatDate(selectedOrder.deliveryDate)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Request Date
                                        </p>
                                        <p className="mt-1 flex items-center gap-2 text-sm font-medium">
                                            <Clock3 className="size-4 text-primary" />
                                            {formatDate(selectedOrder.createdAt)}
                                        </p>
                                    </div>
                                </div>

                                <div>
                                    <p className="text-xs text-muted-foreground">
                                        Delivery Address
                                    </p>
                                    <p className="mt-1 flex items-start gap-2 text-sm font-medium">
                                        <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                                        {selectedOrder.deliveryAddress}
                                    </p>
                                </div>

                                {selectedOrder.message && (
                                    <div>
                                        <p className="text-xs text-muted-foreground">
                                            Additional Message
                                        </p>
                                        <p className="mt-1 flex items-start gap-2 text-sm">
                                            <MessageSquare className="mt-0.5 size-4 shrink-0 text-primary" />
                                            {selectedOrder.message}
                                        </p>
                                    </div>
                                )}

                                <div className="border-t pt-4">
                                    {selectedOrder.status === "pending" ? (
                                        <Button
                                            variant="destructive"
                                            className="w-full"
                                            onClick={() => setOrderToCancel(selectedOrder)}
                                        >
                                            <X className="mr-2 size-4" />
                                            Cancel This Order
                                        </Button>
                                    ) : (
                                        <p className="text-center text-sm text-muted-foreground">
                                            {selectedOrder.status === "accepted"
                                                ? "This order has been accepted and can no longer be cancelled."
                                                : selectedOrder.status === "rejected"
                                                    ? "This order was rejected and cannot be cancelled."
                                                    : "This order has already been cancelled."}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Cancel Confirmation */}
            <AlertDialog
                open={!!orderToCancel}
                onOpenChange={(open) => !open && !cancelling && setOrderToCancel(null)}
            >
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Cancel this order?</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to cancel{" "}
                            <span className="font-semibold text-foreground">
                                {orderToCancel?.item?.itemName || "this order"}
                            </span>
                            ? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>

                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={cancelling}>
                            Keep Order
                        </AlertDialogCancel>
                        <AlertDialogAction
                            onClick={(event: React.MouseEvent<HTMLButtonElement>) => {
                                event.preventDefault();
                                void handleCancelOrder();
                            }}
                            disabled={cancelling}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            {cancelling && (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            )}
                            {cancelling ? "Cancelling..." : "Yes, Cancel Order"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}
