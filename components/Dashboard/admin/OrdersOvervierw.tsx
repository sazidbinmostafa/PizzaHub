
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    RefreshCw,
    Search,
    ShoppingBag,
    Clock,
    CheckCircle2,
    XCircle,
    Ban,
    CalendarDays,
    MapPin,
    Store,
    UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
} from "@/components/ui/card";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { authClient } from "@/lib/auth-client";
import { redirect } from "next/navigation";
import { authClientFetch, requireClientRole } from "@/lib/core/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface PlatformOrder {
    _id: string;
    customerId: string;
    vendorId: string;
    deliveryDate: string;
    deliveryAddress: string;
    message?: string;
    status: "pending" | "accepted" | "rejected" | "cancelled";
    createdAt: string;

    customer?: {
        name?: string;
        email?: string;
        image?: string;
        phone?: string;
    };

    item?: {
        name?: string;
        image?: string;
        category?: string;
        price?: number;
    };

    vendor?: {
        businessName?: string;
        email?: string;
    };
}

const statusStyles = {
    pending: "bg-amber-500/10 text-amber-600 border-amber-500/20",
    accepted: "bg-green-500/10 text-green-600 border-green-500/20",
    rejected: "bg-red-500/10 text-red-600 border-red-500/20",
    cancelled: "bg-muted text-muted-foreground border-border",
};

export default function OrdersOverview() {
    const [orders, setOrders] = useState<PlatformOrder[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState<string | null>("all");
    const [error, setError] = useState("");
    const { data: session, isPending } = authClient.useSession();


    const fetchOrders = async () => {
        try {
            setError("");

            const response = await authClientFetch(session, `${API_URL}/admin/orders`);

            if (!response.ok) {
                throw new Error("Failed to load platform orders.");
            }

            const data = await response.json();
            setOrders(data);
        } catch (error) {
            console.error("Fetch Platform Orders Error:", error);
            setError("Unable to load platform orders. Please try again.");
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        const loadOrders = async () => {
            try {
                if(!isPending && session?.user.role !== "admin"){
                    return redirect("/")
                }

                const response = await authClientFetch(session, `${API_URL}/admin/orders`);

                if (!response.ok) {
                    throw new Error("Failed to load platform orders.");
                }

                const data = await response.json();
                setOrders(data);
            } catch (error) {
                console.error("Fetch Platform Orders Error:", error);
                setError("Unable to load platform orders. Please try again.");
            } finally {
                setLoading(false);
            }
        };

        loadOrders();
    }, [isPending, session]);

    const handleRefresh = () => {
        setRefreshing(true);
        fetchOrders();
    };

    const filteredOrders = useMemo(() => {
        return orders.filter((order) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                order.customer?.name?.toLowerCase().includes(searchValue) ||
                order.customer?.email?.toLowerCase().includes(searchValue) ||
                order.item?.name?.toLowerCase().includes(searchValue) ||
                order.vendor?.businessName?.toLowerCase().includes(searchValue) ||
                order._id.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" || order.status === statusFilter;

            return matchesSearch && matchesStatus;
        });
    }, [orders, search, statusFilter]);

    const stats = useMemo(() => ({
        total: orders.length,
        pending: orders.filter((order) => order.status === "pending").length,
        accepted: orders.filter((order) => order.status === "accepted").length,
        rejected: orders.filter((order) => order.status === "rejected").length,
        cancelled: orders.filter((order) => order.status === "cancelled").length,
    }), [orders]);

    const formatDate = (date?: string) => {
        if (!date) return "—";

        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
    };

    const formatPrice = (price?: number) => {
        if (price === undefined) return "—";

        return `$${price.toFixed(2)}`;
    };

    if(!isPending){
        requireClientRole(session, "admin")
    }

    return (
        <div className="space-y-8 mx-auto max-w-7xl">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <ShoppingBag className="size-4" />
                        Platform Management
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Platform Orders
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Monitor all customer orders across PizzaHub.
                    </p>
                </div>

                <Button
                    variant="outline"
                    onClick={handleRefresh}
                    disabled={loading || refreshing}
                    className="w-fit gap-2"
                >
                    <RefreshCw
                        className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    Refresh
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 grid-cols-2 xl:grid-cols-5">
                <StatCard
                    title="Total Orders"
                    value={stats.total}
                    icon={<ShoppingBag className="size-5" />}
                />

                <StatCard
                    title="Pending"
                    value={stats.pending}
                    icon={<Clock className="size-5" />}
                    iconClass="text-amber-500"
                />

                <StatCard
                    title="Accepted"
                    value={stats.accepted}
                    icon={<CheckCircle2 className="size-5" />}
                    iconClass="text-green-500"
                />

                <StatCard
                    title="Rejected"
                    value={stats.rejected}
                    icon={<XCircle className="size-5" />}
                    iconClass="text-red-500"
                />

                <StatCard
                    title="Cancelled"
                    value={stats.cancelled}
                    icon={<Ban className="size-5" />}
                    iconClass="text-muted-foreground"
                />
            </div>

            {/* Orders */}
            <Card className="border-border/60 shadow-sm">
                <CardContent className="space-y-5 p-4 sm:p-6">
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div>
                            <h2 className="text-lg font-semibold">
                                All Orders
                            </h2>
                            <p className="text-sm text-muted-foreground">
                                {filteredOrders.length} orders found
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    placeholder="Search orders..."
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    className="w-full pl-9 sm:w-64"
                                />
                            </div>

                            <Select
                                value={statusFilter}
                                onValueChange={setStatusFilter}
                            >
                                <SelectTrigger className="w-full sm:w-40">
                                    <SelectValue placeholder="All statuses" />
                                </SelectTrigger>

                                <SelectContent>
                                    <SelectItem value="all">
                                        All Statuses
                                    </SelectItem>
                                    <SelectItem value="pending">
                                        Pending
                                    </SelectItem>
                                    <SelectItem value="accepted">
                                        Accepted
                                    </SelectItem>
                                    <SelectItem value="rejected">
                                        Rejected
                                    </SelectItem>
                                    <SelectItem value="cancelled">
                                        Cancelled
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {error && (
                        <div className="rounded-lg border border-destructive/20 bg-destructive/5 p-4 text-sm text-destructive">
                            {error}
                        </div>
                    )}

                    <div className="overflow-x-auto rounded-lg border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/40">
                                    <TableHead className="min-w-28">
                                        Order
                                    </TableHead>
                                    <TableHead className="min-w-48">
                                        Customer
                                    </TableHead>
                                    <TableHead className="min-w-44">
                                        Ordered Item
                                    </TableHead>
                                    <TableHead className="min-w-40">
                                        Vendor
                                    </TableHead>
                                    <TableHead className="min-w-40">
                                        Delivery
                                    </TableHead>
                                    <TableHead className="min-w-32">
                                        Order Date
                                    </TableHead>
                                    <TableHead className="min-w-28">
                                        Status
                                    </TableHead>
                                </TableRow>
                            </TableHeader>

                            <TableBody>
                                {loading ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="h-32 text-center text-muted-foreground"
                                        >
                                            Loading platform orders...
                                        </TableCell>
                                    </TableRow>
                                ) : filteredOrders.length === 0 ? (
                                    <TableRow>
                                        <TableCell
                                            colSpan={7}
                                            className="h-40 text-center"
                                        >
                                            <div className="flex flex-col items-center gap-2 text-muted-foreground">
                                                <ShoppingBag className="size-8 opacity-40" />
                                                <p className="font-medium">
                                                    No orders found
                                                </p>
                                                <p className="text-xs">
                                                    Try changing your search or filter.
                                                </p>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredOrders.map((order) => (
                                        <TableRow key={order._id}>
                                            {/* Order ID */}
                                            <TableCell>
                                                <p className="font-medium">
                                                    #{order._id.slice(-7).toUpperCase()}
                                                </p>
                                            </TableCell>

                                            {/* Customer */}
                                            <TableCell>
                                                <div className="flex items-start gap-2">
                                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                        <UserRound className="size-4" />
                                                    </div>

                                                    <div className="min-w-0">
                                                        <p className="font-medium">
                                                            {order.customer?.name || "Unknown Customer"}
                                                        </p>
                                                        <p className="max-w-48 truncate text-xs text-muted-foreground">
                                                            {order.customer?.email || "No email"}
                                                        </p>
                                                        {order.customer?.phone && (
                                                            <p className="mt-1 text-xs text-muted-foreground">
                                                                {order.customer.phone}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {/* Item */}
                                            <TableCell className="">
                                                <div>
                                                    <p className="font-medium">
                                                        {order.item?.name}
                                                    </p>
                                                    <div className="flex items-center gap-5">
                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            {order.item?.category || "—"}
                                                        </p>
                                                        <Badge className="mt-1 text-xs text-primary bg-secondary">
                                                            {formatPrice(order.item?.price)}
                                                        </Badge>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {/* Vendor */}
                                            <TableCell>
                                                <div className="flex gap-2 items-center">
                                                    <Store className="mt-0.5 size-5 shrink-0 text-primary" />

                                                    <div className="min-w-0">
                                                        <p className="font-medium">
                                                            {order.vendor?.businessName || "Unknown Vendor"}
                                                        </p>
                                                        <p className="max-w-40 truncate text-xs text-muted-foreground">
                                                            {order.vendor?.email || "—"}
                                                        </p>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {/* Delivery */}
                                            <TableCell>
                                                <div className="space-y-2">
                                                    <div className="flex items-center gap-2 text-sm">
                                                        <CalendarDays className="size-3.5 text-muted-foreground" />
                                                        {formatDate(order.deliveryDate)}
                                                    </div>

                                                    <div className="flex max-w-48 items-start gap-2 text-xs text-muted-foreground">
                                                        <MapPin className="mt-0.5 size-3.5 shrink-0" />
                                                        <span className="line-clamp-2">
                                                            {order.deliveryAddress || "No address"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </TableCell>

                                            {/* Order Date */}
                                            <TableCell>
                                                <p className="text-sm">
                                                    {formatDate(order.createdAt)}
                                                </p>
                                            </TableCell>

                                            {/* Status */}
                                            <TableCell>
                                                <Badge
                                                    variant="outline"
                                                    className={`capitalize ${statusStyles[order.status]}`}
                                                >
                                                    {order.status}
                                                </Badge>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>

                    <p className="text-xs text-muted-foreground">
                        Orders are displayed for monitoring purposes only. No order actions are available to administrators on this page.
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
    iconClass,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
    iconClass?: string;
}) {
    return (
        <Card className="border-border/60 shadow-sm">
            <CardContent className="flex items-center justify-between gap-3 p-4">
                <div>
                    <p className="text-xs font-medium text-muted-foreground sm:text-sm">
                        {title}
                    </p>
                    <p className="mt-2 text-2xl font-bold tracking-tight">
                        {value}
                    </p>
                </div>

                <div className={`rounded-xl bg-muted p-2.5 ${iconClass || ""}`}>
                    {icon}
                </div>
            </CardContent>
        </Card>
    );
}
