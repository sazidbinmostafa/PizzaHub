
"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import {
    Search,
    RefreshCw,
    Pizza,
    Clock,
    CheckCircle2,
    XCircle,
    EyeOff,
    Trash2,
    Check,
    X,
    UtensilsCrossed,
    MapPin,
    Store,
    Filter,
    AlertCircle,
    TriangleAlert,
    ArrowUpDown,
} from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { MenuItem } from "@/types/MenuItem";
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

type MenuStatus = "pending" | "approved" | "rejected" | "inactive";

const statusOptions = [
    { label: "All Items", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Rejected", value: "rejected" },
    { label: "Inactive", value: "inactive" },
];

const sortOptions = [
    { label: "Newest First", value: "newest" },
    { label: "Oldest First", value: "oldest" },
    { label: "Price: Low to High", value: "price-asc" },
    { label: "Price: High to Low", value: "price-desc" },
    { label: "Name: A to Z", value: "name-asc" },
    { label: "Name: Z to A", value: "name-desc" },
];

const statusStyles: Record<MenuStatus, string> = {
    pending: "border-amber-500/20 bg-amber-500/10 text-amber-600",
    approved: "border-green-500/20 bg-green-500/10 text-green-600",
    rejected: "border-red-500/20 bg-red-500/10 text-red-500",
    inactive: "border-muted-foreground/20 bg-muted text-muted-foreground",
};

const statusIcons = {
    pending: Clock,
    approved: CheckCircle2,
    rejected: XCircle,
    inactive: EyeOff,
};

export default function ManageMenu() {
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [sortBy, setSortBy] = useState("newest");
    const [updatingId, setUpdatingId] = useState<string | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    // Fetch menu items
    const fetchMenuItems = async () => {
        try {
            setRefreshing(true);

            const response = await fetch(`${API_URL}/admin/menu-items`);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to load menu items.");
            }

            const items = Array.isArray(data)
                ? data
                : data.menuItems || data.items || [];

            setMenuItems(items);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to load menu items."
            );
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    // Initial loading
    useEffect(() => {
        const loadMenuItems = async () => {
            try {
                const response = await fetch(`${API_URL}/admin/menu-items`);
                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Failed to load menu items."
                    );
                }

                const items = Array.isArray(data)
                    ? data
                    : data.menuItems || data.items || [];

                setMenuItems(items);
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Failed to load menu items."
                );
            } finally {
                setLoading(false);
            }
        };

        loadMenuItems();
    }, []);

    // Update menu item status
    const handleStatusChange = async (
        id: string,
        status: MenuStatus
    ) => {
        try {
            setUpdatingId(id);

            const response = await fetch(
                `${API_URL}/admin/menu-items/${id}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({ status }),
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to update menu item status."
                );
            }

            setMenuItems((previous) =>
                previous.map((item) =>
                    item._id === id
                        ? { ...item, status }
                        : item
                )
            );

            toast.success(
                `Menu item ${status === "approved"
                    ? "approved"
                    : status === "rejected"
                        ? "rejected"
                        : status === "inactive"
                            ? "deactivated"
                            : "activated"
                } successfully.`
            );
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    // Delete menu item
    const handleDelete = async (id: string) => {
        try {
            setDeletingId(id);

            const response = await fetch(
                `${API_URL}/admin/menu-items/${id}`,
                {
                    method: "DELETE",
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.message || "Failed to delete menu item."
                );
            }

            setMenuItems((previous) =>
                previous.filter((item) => item._id !== id)
            );

            toast.success("Menu item deleted successfully.");
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Failed to delete menu item."
            );
        } finally {
            setDeletingId(null);
        }
    };

    // Search, filter, and sort
    const filteredItems = useMemo(() => {
        const filtered = menuItems.filter((item) => {
            const vendor = item.vendorName || "";

            const searchValue = search.toLowerCase();

            const matchesSearch =
                item.itemName?.toLowerCase().includes(searchValue) ||
                item.category?.toLowerCase().includes(searchValue) ||
                vendor.toLowerCase().includes(searchValue);

            const matchesStatus =
                statusFilter === "all" ||
                item.status === statusFilter;

            return matchesSearch && matchesStatus;
        });

        return filtered.sort((a, b) => {
            switch (sortBy) {
                case "oldest":
                    return (
                        new Date(a.createdAt || 0).getTime() -
                        new Date(b.createdAt || 0).getTime()
                    );

                case "price-asc":
                    return Number(a.price || 0) - Number(b.price || 0);

                case "price-desc":
                    return Number(b.price || 0) - Number(a.price || 0);

                case "name-asc":
                    return (a.itemName || "").localeCompare(b.itemName || "");

                case "name-desc":
                    return (b.itemName || "").localeCompare(a.itemName || "");

                case "newest":
                default:
                    return (
                        new Date(b.createdAt || 0).getTime() -
                        new Date(a.createdAt || 0).getTime()
                    );
            }
        });
    }, [menuItems, search, statusFilter, sortBy]);

    const stats = useMemo(() => ({
        total: menuItems.length,
        pending: menuItems.filter((item) => item.status === "pending").length,
        approved: menuItems.filter((item) => item.status === "approved").length,
        rejected: menuItems.filter((item) => item.status === "rejected").length,
        inactive: menuItems.filter((item) => item.status === "inactive").length,
    }), [menuItems]);

    const statCards = [
        {
            label: "Total Items",
            value: stats.total,
            icon: Pizza,
            color: "text-primary",
            background: "bg-primary/10",
        },
        {
            label: "Pending Review",
            value: stats.pending,
            icon: Clock,
            color: "text-amber-500",
            background: "bg-amber-500/10",
        },
        {
            label: "Approved",
            value: stats.approved,
            icon: CheckCircle2,
            color: "text-green-500",
            background: "bg-green-500/10",
        },
        {
            label: "Rejected",
            value: stats.rejected,
            icon: XCircle,
            color: "text-red-500",
            background: "bg-red-500/10",
        },
    ];

    return (
        <div className="space-y-8 max-w-7xl mx-auto px-5">

            {/* Page Heading */}
            <motion.div
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
                <div>
                    <div className="mb-2 flex items-center gap-2">
                        <span className="size-2 rounded-full bg-primary" />
                        <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                            Platform Management
                        </p>
                    </div>

                    <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                        Manage <span className="text-primary">Menu Items</span>
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Review restaurant submissions and manage published menu items.
                    </p>
                </div>

                <button
                    type="button"
                    onClick={fetchMenuItems}
                    disabled={refreshing}
                    className="inline-flex w-fit items-center justify-center gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-sm font-semibold transition hover:border-primary/40 hover:bg-primary/5 disabled:opacity-50"
                >
                    <RefreshCw
                        className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    Refresh
                </button>
            </motion.div>

            {/* Statistics */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statCards.map((card, index) => {
                    const Icon = card.icon;

                    return (
                        <motion.div
                            key={card.label}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.06 }}
                            className="rounded-2xl border border-border/70 bg-card p-5"
                        >
                            <div className="flex items-center justify-between">
                                <div className={`flex size-11 items-center justify-center rounded-xl ${card.background}`}>
                                    <Icon className={`size-5 ${card.color}`} />
                                </div>

                                <span className="text-xs font-semibold text-muted-foreground">
                                    PizzaHub
                                </span>
                            </div>

                            <p className="mt-4 text-sm font-medium text-muted-foreground">
                                {card.label}
                            </p>

                            <h2 className="mt-1 text-3xl font-black tabular-nums">
                                {loading ? (
                                    <span className="inline-block h-9 w-16 animate-pulse rounded-lg bg-muted" />
                                ) : (
                                    card.value.toLocaleString()
                                )}
                            </h2>
                        </motion.div>
                    );
                })}
            </section>

            {/* Pending Notice */}
            {!loading && stats.pending > 0 && (
                <div className="flex flex-col gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 sm:flex-row sm:items-center">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                        <AlertCircle className="size-5 text-amber-500" />
                    </div>

                    <div>
                        <p className="text-sm font-bold">
                            {stats.pending} menu {stats.pending === 1 ? "item needs" : "items need"} review
                        </p>

                        <p className="mt-1 text-xs text-muted-foreground">
                            Review pending submissions before they appear on the public menu.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setStatusFilter("pending")}
                        className="sm:ml-auto rounded-lg bg-amber-500 px-4 py-2 text-xs font-bold text-white transition hover:bg-amber-600"
                    >
                        Review Pending
                    </button>
                </div>
            )}

            {/* Menu Management */}
            <section className="space-y-5">

                {/* Search and Filters */}
                <div className="rounded-2xl border border-border/70 bg-card p-4 sm:p-5">
                    <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h2 className="text-lg font-bold">
                                All Menu Submissions
                            </h2>

                            <p className="mt-1 text-xs text-muted-foreground">
                                Search, filter, sort, and manage restaurant menu items.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative sm:w-72">
                                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <input
                                    type="text"
                                    value={search}
                                    onChange={(event) => setSearch(event.target.value)}
                                    placeholder="Search item, category, vendor..."
                                    className="h-11 w-full rounded-xl border border-border bg-background pl-10 pr-4 text-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-primary/10"
                                />
                            </div>

                            <div className="relative sm:w-44">
                                <Filter className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <select
                                    value={statusFilter}
                                    onChange={(event) => setStatusFilter(event.target.value)}
                                    className="h-11 w-full appearance-none rounded-xl border border-border bg-background pl-10 pr-4 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                                >
                                    {statusOptions.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Sorting */}
                            <div className="relative sm:w-52">
                                <ArrowUpDown className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <select
                                    value={sortBy}
                                    onChange={(event) => setSortBy(event.target.value)}
                                    className="h-11 w-full appearance-none rounded-xl border border-border bg-background pl-10 pr-4 text-sm font-medium outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/10"
                                >
                                    {sortOptions.map((option) => (
                                        <option
                                            key={option.value}
                                            value={option.value}
                                        >
                                            {option.label}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Filter Tabs */}
                    <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
                        {statusOptions.map((option) => {
                            const active = statusFilter === option.value;

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => setStatusFilter(option.value)}
                                    className={`shrink-0 rounded-full border px-4 py-2 text-xs font-bold transition ${active
                                        ? "border-primary bg-primary text-primary-foreground"
                                        : "border-border bg-background text-muted-foreground hover:border-primary/30 hover:text-foreground"
                                        }`}
                                >
                                    {option.label}
                                    {option.value === "pending" && (
                                        <span className="ml-2 opacity-80">
                                            {stats.pending}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Results */}
                <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                        Showing{" "}
                        <span className="font-bold text-foreground">
                            {filteredItems.length}
                        </span>{" "}
                        of{" "}
                        <span className="font-bold text-foreground">
                            {menuItems.length}
                        </span>{" "}
                        menu items
                    </p>
                </div>

                {loading ? (
                    <div key={"loading"} className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="aspect-16/10 animate-pulse bg-muted" />
                            <div className="space-y-3 p-5">
                                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="aspect-16/10 animate-pulse bg-muted" />
                            <div className="space-y-3 p-5">
                                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="aspect-16/10 animate-pulse bg-muted" />
                            <div className="space-y-3 p-5">
                                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="aspect-16/10 animate-pulse bg-muted" />
                            <div className="space-y-3 p-5">
                                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="aspect-16/10 animate-pulse bg-muted" />
                            <div className="space-y-3 p-5">
                                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                        <div className="overflow-hidden rounded-2xl border border-border bg-card">
                            <div className="aspect-16/10 animate-pulse bg-muted" />
                            <div className="space-y-3 p-5">
                                <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                <div className="h-4 w-1/2 animate-pulse rounded bg-muted" />
                                <div className="h-10 animate-pulse rounded bg-muted" />
                            </div>
                        </div>
                    </div>
                ) : filteredItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/50 px-5 py-16 text-center">
                        <div className="mb-4 flex size-16 items-center justify-center rounded-2xl bg-muted">
                            <UtensilsCrossed className="size-7 text-muted-foreground" />
                        </div>

                        <h3 className="text-lg font-bold">
                            No menu items found
                        </h3>

                        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                            {search || statusFilter !== "all"
                                ? "Try changing your search or filter to find menu items."
                                : "There are currently no submitted menu items."}
                        </p>

                        {(search || statusFilter !== "all") && (
                            <button
                                type="button"
                                onClick={() => {
                                    setSearch("");
                                    setStatusFilter("all");
                                }}
                                className="mt-5 rounded-xl bg-primary px-4 py-2.5 text-sm font-bold text-primary-foreground transition hover:brightness-110"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                        {filteredItems.map((item, index) => {
                            const StatusIcon = statusIcons[item.status];
                            const vendor = item.vendorName || "";

                            const imageUrl = item.image;

                            return (
                                <div key={item._id}>
                                    <motion.article
                                        key={item._id}
                                        initial={{ opacity: 0, y: 15 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            duration: 0.3,
                                            delay: Math.min(index * 0.04, 0.3),
                                        }}
                                        className="group overflow-hidden rounded-2xl border border-border/70 bg-card transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
                                    >
                                        {/* Item Image */}
                                        <div className="relative aspect-16/10 overflow-hidden bg-muted">
                                            {imageUrl ? (
                                                <Image
                                                    src={imageUrl}
                                                    alt={item.itemName}
                                                    fill
                                                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                                                    className="object-cover transition-transform duration-500 group-hover:scale-105"
                                                />
                                            ) : (
                                                <div className="flex h-full items-center justify-center">
                                                    <Pizza className="size-12 text-muted-foreground/40" />
                                                </div>
                                            )}

                                            <div className="absolute left-3 top-3">
                                                <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur-md ${statusStyles[item.status]}`}>
                                                    <StatusIcon className="size-3" />
                                                    {item.status}
                                                </span>
                                            </div>

                                            <div className="absolute bottom-3 right-3 rounded-xl bg-background/90 px-3 py-2 font-black text-foreground shadow-lg backdrop-blur-md">
                                                ${Number(item.price || 0).toFixed(2)}
                                            </div>
                                        </div>

                                        {/* Item Details */}
                                        <div className="space-y-4 p-5">
                                            <div>
                                                <div className="mb-2 flex items-center justify-between gap-2">
                                                    <span className="rounded-lg bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-primary">
                                                        {item.category || "Uncategorized"}
                                                    </span>

                                                    <span className="text-[10px] text-muted-foreground">
                                                        {item.createdAt
                                                            ? new Date(item.createdAt).toLocaleDateString()
                                                            : "Date unavailable"}
                                                    </span>
                                                </div>

                                                <h3 className="line-clamp-1 text-lg font-black">
                                                    {item.itemName}
                                                </h3>

                                                <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-relaxed text-muted-foreground">
                                                    {item.description || "No description provided."}
                                                </p>
                                            </div>

                                            {/* Vendor Details */}
                                            <div className="space-y-2 rounded-xl bg-muted/50 p-3">
                                                <div className="flex items-center gap-2 text-xs">
                                                    <Store className="size-3.5 shrink-0 text-primary" />

                                                    <span className="truncate font-semibold">
                                                        {vendor}
                                                    </span>
                                                </div>

                                                {item.location && (
                                                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                                        <MapPin className="size-3.5 shrink-0" />
                                                        <span className="truncate">
                                                            {item.location}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Actions */}
                                            <div className="flex flex-wrap gap-2 border-t border-border pt-4">
                                                {item.status === "pending" && (
                                                    <>
                                                        <button
                                                            type="button"
                                                            disabled={updatingId === item._id}
                                                            onClick={() =>
                                                                handleStatusChange(item._id, "approved")
                                                            }
                                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                                                        >
                                                            <Check className="size-3.5" />
                                                            Approve
                                                        </button>

                                                        <button
                                                            type="button"
                                                            disabled={updatingId === item._id}
                                                            onClick={() =>
                                                                handleStatusChange(item._id, "rejected")
                                                            }
                                                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-500/10 px-3 py-2.5 text-xs font-bold text-red-500 transition hover:bg-red-500/20 disabled:opacity-50"
                                                        >
                                                            <X className="size-3.5" />
                                                            Reject
                                                        </button>
                                                    </>
                                                )}

                                                {item.status === "approved" && (
                                                    <button
                                                        type="button"
                                                        disabled={updatingId === item._id}
                                                        onClick={() =>
                                                            handleStatusChange(item._id, "rejected")
                                                        }
                                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-yellow-500/10 px-3 py-2.5 text-xs font-bold text-yellow-500 transition hover:bg-yellow-500/20 disabled:opacity-50"
                                                    >
                                                        <TriangleAlert className="size-3.5" />
                                                        Reject Approval
                                                    </button>
                                                )}

                                                {item.status === "inactive" && (
                                                    <button
                                                        type="button"
                                                        disabled
                                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border px-3 py-2.5 text-xs font-bold text-muted-foreground transition cursor-not-allowed"
                                                    >
                                                        <TriangleAlert className="size-3.5" />
                                                        Inactive
                                                    </button>
                                                )}

                                                {item.status === "rejected" && (
                                                    <button
                                                        type="button"
                                                        disabled={updatingId === item._id}
                                                        onClick={() =>
                                                            handleStatusChange(item._id, "approved")
                                                        }
                                                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-green-600 px-3 py-2.5 text-xs font-bold text-white transition hover:bg-green-700 disabled:opacity-50"
                                                    >
                                                        <Check className="size-3.5" />
                                                        Approve
                                                    </button>
                                                )}

                                                <button
                                                    type="button"
                                                    disabled={deletingId === item._id}
                                                    onClick={() => setDeletingId(item._id)}
                                                    aria-label={`Delete ${item.itemName}`}
                                                    className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition hover:border-red-500/30 hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50"
                                                >
                                                    {deletingId === item._id ? (
                                                        <RefreshCw className="size-4 animate-spin" />
                                                    ) : (
                                                        <Trash2 className="size-4" />
                                                    )}
                                                </button>
                                            </div>

                                            {updatingId === item._id && (
                                                <p className="text-center text-[11px] text-muted-foreground">
                                                    Updating menu item...
                                                </p>
                                            )}
                                        </div>
                                    </motion.article>

                                    <AlertDialog
                                        open={deletingId === item._id}
                                        onOpenChange={(open) => !open && setDeletingId(null)}
                                    >
                                        <AlertDialogContent className="rounded-2xl">
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Delete Menu Item?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    Are you sure you want to permanently delete{" "}
                                                    <strong className="text-foreground">{item.itemName}</strong>?
                                                    This action cannot be undone.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>

                                            <AlertDialogFooter>
                                                <AlertDialogCancel className="rounded-xl">
                                                    Cancel
                                                </AlertDialogCancel>

                                                <AlertDialogAction
                                                    onClick={() => {
                                                        void handleDelete(item._id);
                                                    }}
                                                    className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                                >
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </div>
                            );
                        })}
                    </div>
                )}
            </section>

            {/* Footer */}
            <div className="border-t border-border/60 pt-5">
                <p className="text-center text-xs text-muted-foreground">
                    PizzaHub Admin · Menu Management
                </p>
            </div>
        </div>
    );
}
