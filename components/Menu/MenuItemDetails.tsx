
"use client";

import { use, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";

import {
    ArrowLeft,
    AlertCircle,
    MapPin,
    Store,
    ShoppingBag,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { MenuItem } from "@/types/MenuItem";


const API_URL = process.env.NEXT_PUBLIC_API_URL;

function formatPrice(price: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    }).format(price);
}

export default function MenuItemDetailsClient({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const { id } = use(params);
    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    const [item, setItem] = useState<MenuItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Fetch Menu Item
    useEffect(() => {
        if (!id) return;

        const controller = new AbortController();

        async function fetchMenuItem() {
            try {
                setLoading(true);
                setError("");

                const response = await fetch(
                    `${API_URL}/menu-items/${encodeURIComponent(id)}`,
                    {
                        cache: "no-store",
                    }
                );

                const data = await response.json()

                if (!response.ok) {
                    throw new Error(
                        data?.message ||
                        (response.status === 400
                            ? "This menu item has an invalid ID."
                            : response.status === 404
                                ? "This menu item does not exist or is no longer available."
                                : "Failed to load menu item details.")
                    );
                }

                if (!data?._id) {
                    throw new Error("Invalid menu item response.");
                }

                setItem(data);
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") return;

                console.error("Menu Item Details Error:", err);

                setError(
                    err instanceof Error
                        ? err.message
                        : "Something went wrong. Please try again."
                );
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        }

        void fetchMenuItem();

        return () => controller.abort();
    }, [id]);

    const user = session?.user;

    const userId = user?.id;
    const userRole = user?.role;

    const isLoggedIn = !!userId;
    const isCustomer = userRole === "customer";
    const isVendor = userRole === "vendor";
    const isAdmin = userRole === "admin";

    const isOwnItem =
        isVendor &&
        !!item?.vendorId &&
        String(userId) === String(item.vendorId);

    const isApproved = item?.status === "approved";
    const isActive = isApproved !== false;

    const canOrder =
        isLoggedIn &&
        isCustomer &&
        !user?.isBlocked &&
        isApproved &&
        isActive;

    const vendorName =
        item?.vendor?.businessName ||
        item?.vendorName ||
        "PizzaHub Restaurant";

    const vendorLocation =
        [item?.vendor?.area, item?.vendor?.city]
            .filter(Boolean)
            .join(", ") || item?.location;

    // Loading State
    if (loading || sessionLoading) {
        return (
            <main className="container mx-auto min-h-screen px-4 py-10 sm:px-6">
                <div className="mb-8 h-5 w-36 animate-pulse rounded bg-muted" />

                <div className="grid gap-8 lg:grid-cols-2">
                    <div className="aspect-5/4 animate-pulse rounded-2xl bg-muted" />

                    <div className="space-y-5 py-4">
                        <div className="h-6 w-24 animate-pulse rounded bg-muted" />
                        <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
                        <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
                        <div className="h-24 animate-pulse rounded bg-muted" />
                        <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
                    </div>
                </div>
            </main>
        );
    }

    // Error State
    if (error || !item) {
        return (
            <main className="flex min-h-[70vh] items-center justify-center px-4">
                <div className="max-w-md text-center">
                    <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-full bg-destructive/10">
                        <AlertCircle className="size-8 text-destructive" />
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight">
                        Menu Item Unavailable
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                        {error || "We couldn't find the menu item you're looking for."}
                    </p>

                    <Link
                        href="/menu"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Browse Menu
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="min-h-screen max-w-7xl mx-auto">
            <div className="container mx-auto px-4 py-8 sm:px-6 lg:py-10">
                {/* Back Navigation */}
                <Link
                    href="/menu"
                    className="mb-7 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                >
                    <ArrowLeft className="size-4" />
                    Back to Browse Menu
                </Link>

                <div className="grid items-start gap-8 lg:grid-cols-2 lg:gap-12">
                    {/* Image Gallery */}
                    <div className="space-y-3">
                        <div className="relative aspect-5/4 overflow-hidden rounded-2xl border border-border/60 bg-muted">
                            <Image
                                fill
                                src={item.image}
                                alt={item.itemName}
                                className="object-cover"
                            />

                            <Badge className="absolute left-4 top-4 border-0 bg-background/90 px-3 py-1 text-foreground shadow-sm backdrop-blur">
                                {item.category}
                            </Badge>
                        </div>
                    </div>

                    {/* Item Information */}
                    <div className="flex flex-col">
                        <div className="mb-4 flex flex-wrap items-center gap-2">
                            <Badge
                                variant="outline"
                                className="border-primary/30 text-primary"
                            >
                                {item.category}
                            </Badge>

                            {isApproved && isActive && (
                                <Badge
                                    variant="outline"
                                    className="border-emerald-500/30 text-emerald-600 dark:text-emerald-400"
                                >
                                    Available
                                </Badge>
                            )}

                            {(!isApproved || !isActive) && (
                                <Badge variant="destructive">
                                    Currently Unavailable
                                </Badge>
                            )}
                        </div>

                        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                            {item.itemName}
                        </h1>

                        <p className="mt-3 text-2xl font-bold text-primary">
                            {formatPrice(item.price)}
                        </p>

                        <div className="my-6 h-px bg-border" />

                        {/* Description */}
                        <section>
                            <h2 className="mb-2 text-sm font-bold uppercase tracking-wider">
                                About This Item
                            </h2>

                            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground">
                                {item.description}
                            </p>
                        </section>

                        <div className="my-6 h-px bg-border" />

                        {/* Location */}
                        <div className="flex items-start gap-3">
                            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                <MapPin className="size-5 text-primary" />
                            </div>

                            <div>
                                <p className="text-sm font-semibold">
                                    Restaurant Location
                                </p>

                                <p className="mt-1 text-sm text-muted-foreground">
                                    {vendorLocation || "Location not provided"}
                                </p>
                            </div>
                        </div>

                        {/* Vendor Information */}
                        <Link href={`/vendor/${item.vendorId}`} className="mt-6 rounded-xl border border-border/60 bg-card p-4 sm:p-5 hover:bg-primary/10">
                            <div className="flex items-center gap-3">
                                <div className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                                    {item.vendor?.logo ? (
                                        <div className="relative size-11 overflow-hidden rounded-xl">
                                            <Image
                                                src={item.vendor.logo}
                                                alt={vendorName}
                                                fill
                                                sizes="44px"
                                                className="object-cover"
                                            />
                                        </div>
                                    ) : (
                                        <Store className="size-5 text-primary" />
                                    )}
                                </div>

                                <div className="min-w-0">
                                    <p className="text-xs text-muted-foreground">
                                        Prepared by
                                    </p>
                                    <p className="truncate text-sm font-bold">
                                        {vendorName}
                                    </p>
                                </div>
                            </div>

                            {!item.vendor && !item.vendorName && (
                                <p className="mt-3 text-xs text-muted-foreground">
                                    Restaurant information is not available.
                                </p>
                            )}
                        </Link>

                        {/* Order Section */}
                        <div className="mt-6 rounded-xl border border-border/60 bg-muted/30 p-4 sm:p-5">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-sm font-semibold">Your Order</p>
                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {formatPrice(item.price)}
                                    </p>
                                </div>

                                <ShoppingBag className="size-5 text-primary" />
                            </div>

                            <div className="mt-4">
                                {!isLoggedIn ? (
                                    <Link
                                        href={`/sign-in?callbackURL=${encodeURIComponent(`/menu/${item._id}`)}`}
                                        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
                                    >
                                        Sign In to Order
                                        <ShoppingBag className="size-4" />
                                    </Link>
                                ) : isAdmin ? (
                                    <div className="rounded-lg bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
                                        Admin accounts cannot place customer orders.
                                    </div>
                                ) : isVendor ? (
                                    <div className="rounded-lg bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
                                        {isOwnItem
                                            ? "You cannot order your own menu item."
                                            : "Vendor accounts cannot place customer orders."}
                                    </div>
                                ) : user?.isBlocked ? (
                                    <div className="rounded-lg bg-destructive/10 px-4 py-3 text-center text-sm text-destructive">
                                        Your account is currently restricted from placing orders.
                                    </div>
                                ) : !isApproved || !isActive ? (
                                    <button
                                        type="button"
                                        disabled
                                        className="flex h-11 w-full cursor-not-allowed items-center justify-center rounded-full bg-muted text-sm font-semibold text-muted-foreground"
                                    >
                                        Currently Unavailable
                                    </button>
                                ) : canOrder ? (
                                    <Link
                                        href={`/dashboard/customer/orders/new?itemId=${encodeURIComponent(item._id)}`}
                                        className="flex h-11 w-full items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:bg-primary/90 hover:shadow-md"
                                    >
                                        Order Now
                                        <ShoppingBag className="size-4" />
                                    </Link>
                                ) : (
                                    <div className="rounded-lg bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
                                        Only customer accounts can place orders.
                                    </div>
                                )}
                            </div>

                            <p className="mt-3 text-center text-xs text-muted-foreground">
                                {canOrder
                                    ? "Continue to provide your delivery details."
                                    : "Ordering availability depends on your account and item status."}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </main>
    );
}
