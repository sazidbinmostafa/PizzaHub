"use client";

import { use, useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";

import { authClient } from "@/lib/auth-client";

import {
    ArrowLeft,
    AlertCircle,
    MapPin,
    Store,
    ShoppingBag,
    Loader2,
    CalendarDays,
    CreditCard,
    CheckCircle2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

import { toast } from "sonner";
import { MenuItem } from "@/types/MenuItem";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function formatPrice(price: number) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        maximumFractionDigits: 0,
    }).format(price);
}

function getTodayDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function formatUSPhone(value: string) {
    const digits = value.replace(/\D/g, "").slice(0, 10);

    if (digits.length <= 3) {
        return digits.length ? `(${digits}` : "";
    }

    if (digits.length <= 6) {
        return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
    }

    return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export default function MenuItemDetailsClient({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);

    const { data: session, isPending: sessionLoading } =
        authClient.useSession();

    const router = useRouter();

    const [item, setItem] = useState<MenuItem | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Order Dialog
    const [orderDialogOpen, setOrderDialogOpen] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const [phone, setPhone] = useState("");
    const [deliveryDate, setDeliveryDate] = useState(getTodayDate());
    const [deliveryAddress, setDeliveryAddress] = useState("");
    const [message, setMessage] = useState("");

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
                        signal: controller.signal,
                    }
                );

                const data = await response.json().catch(() => null);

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
    const isActive = isApproved;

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

    // Open Order Dialog
    function handleOrderClick() {
        if (!isLoggedIn) {
            router.push(`/sign-in?callbackURL=${encodeURIComponent(
                `/menu/${item?._id}`
            )}`)
            return;
        }

        if (!canOrder) return;

        setOrderDialogOpen(true);
    }

    // Reset Order Form
    function resetOrderForm() {
        setDeliveryDate(getTodayDate());
        setDeliveryAddress("");
        setPhone("");
        setMessage("");
    }

    // Submit Order
    async function handleSubmitOrder(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        console.log(phone)

        if (!userId || !item?._id || !canOrder) {
            toast.error("You are not allowed to place this order.");
            return;
        }

        if (!deliveryDate || !deliveryAddress.trim()) {
            toast.error("Please provide your delivery date and address.");
            return;
        }

        if (deliveryDate < getTodayDate()) {
            toast.error("Please select today or a future delivery date.");
            return;
        }

        if (phone.replace(/\D/g, "").length !== 10) {
            toast.error("Please enter a valid 10-digit US phone number.");
            return;
        }

        if (!API_URL) {
            toast.error("API URL is not configured.");
            return;
        }

        try {
            setSubmitting(true);

            const response = await fetch(`${API_URL}/orders`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    itemId: item._id,
                    customerId: user.id,
                    customerInfo: {
                        name: user.name,
                        email: user.email,
                        image: user?.image,
                        phone: phone,
                    },
                    deliveryDate,
                    deliveryAddress: deliveryAddress.trim(),
                    message: message.trim(),
                }),
            });

            const data = await response.json().catch(() => null);

            if (!response.ok) {
                throw new Error(
                    data?.message || "Failed to place your order. Please try again."
                );
            }

            toast.success(data?.message || "Your order has been placed successfully!");

            setOrderDialogOpen(false);
            resetOrderForm();
        } catch (err) {
            console.error("Place Order Error:", err);

            toast.error(
                err instanceof Error
                    ? err.message
                    : "Something went wrong while placing your order."
            );
        } finally {
            setSubmitting(false);
        }
    }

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
        <main className="mx-auto min-h-screen max-w-7xl">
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

                            {!isApproved && (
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
                        <Link
                            href={`/vendor/${item.vendorId}`}
                            className="mt-6 rounded-xl border border-border/60 bg-card p-4 transition-colors hover:bg-primary/10 sm:p-5"
                        >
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
                                    <p className="text-sm font-semibold">
                                        Your Order
                                    </p>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        {formatPrice(item.price)}
                                    </p>
                                </div>

                                <ShoppingBag className="size-5 text-primary" />
                            </div>

                            <div className="mt-4">
                                {!isLoggedIn ? (
                                    <Link
                                        href={`/sign-in?callbackURL=${encodeURIComponent(
                                            `/menu/${item._id}`
                                        )}`}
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
                                    <Button
                                        type="button"
                                        disabled
                                        className="h-11 w-full rounded-full"
                                    >
                                        Currently Unavailable
                                    </Button>
                                ) : canOrder ? (
                                    <Button
                                        type="button"
                                        onClick={handleOrderClick}
                                        className="h-11 w-full rounded-full shadow-sm transition-all hover:shadow-md"
                                    >
                                        Order Now
                                        <ShoppingBag className="ml-2 size-4" />
                                    </Button>
                                ) : (
                                    <div className="rounded-lg bg-muted px-4 py-3 text-center text-sm text-muted-foreground">
                                        Only customer accounts can place orders.
                                    </div>
                                )}
                            </div>

                            <p className="mt-3 text-center text-xs text-muted-foreground">
                                {canOrder
                                    ? "Choose your delivery details to place your order."
                                    : "Ordering availability depends on your account and item status."}
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Order Dialog */}
            <Dialog
                open={orderDialogOpen}
                onOpenChange={(open) => {
                    setOrderDialogOpen(open);

                    if (!open && !submitting) {
                        resetOrderForm();
                    }
                }}
            >
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
                    <DialogHeader>
                        <div className="mb-2 flex size-12 items-center justify-center rounded-2xl bg-primary/10">
                            <ShoppingBag className="size-6 text-primary" />
                        </div>

                        <DialogTitle className="text-xl font-bold">
                            Complete Your Order
                        </DialogTitle>

                        <DialogDescription>
                            Just provide your delivery details. {"We'll"} take care
                            of the rest.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmitOrder} className="space-y-5">
                        {/* Item Summary */}
                        <div className="flex items-center gap-3 rounded-xl border border-border bg-muted/30 p-3">
                            <div className="relative size-16 shrink-0 overflow-hidden rounded-lg">
                                <Image
                                    src={item.image}
                                    alt={item.itemName}
                                    fill
                                    sizes="64px"
                                    className="object-cover"
                                />
                            </div>

                            <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold">
                                    {item.itemName}
                                </p>

                                <p className="mt-1 text-xs text-muted-foreground">
                                    {vendorName}
                                </p>

                                <p className="mt-1 text-sm font-bold text-primary">
                                    {formatPrice(item.price)}
                                </p>
                            </div>
                        </div>

                        {/* Delivery Date */}
                        <div className="space-y-2">
                            <Label htmlFor="deliveryDate">
                                Delivery Date
                            </Label>

                            <div className="relative">
                                <CalendarDays className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                                <Input
                                    id="deliveryDate"
                                    type="date"
                                    min={getTodayDate()}
                                    value={deliveryDate}
                                    onChange={(e) =>
                                        setDeliveryDate(e.target.value)
                                    }
                                    className="pl-10"
                                    required
                                    disabled={submitting}
                                />
                            </div>
                        </div>
                        {/* Customer Phone Number */}
                        <div className="space-y-2">
                            <Label htmlFor="phone">
                                Customer Phone Number
                            </Label>

                            <Input
                                id="phone"
                                type="tel"
                                placeholder="(123) 456-7890"
                                value={phone}
                                onChange={(e) => setPhone(formatUSPhone(e.target.value))}
                                maxLength={14}
                                required
                                disabled={submitting}
                                autoComplete="tel"
                                inputMode="numeric"
                            />

                            <p className="text-xs text-muted-foreground">
                                Enter your 10-digit US phone number.
                            </p>
                        </div>
                        {/* Delivery Address */}
                        <div className="space-y-2">
                            <Label htmlFor="deliveryAddress">
                                Delivery Address
                            </Label>

                            <Textarea
                                id="deliveryAddress"
                                placeholder="Enter your complete delivery address..."
                                value={deliveryAddress}
                                onChange={(e) =>
                                    setDeliveryAddress(e.target.value)
                                }
                                rows={3}
                                required
                                disabled={submitting}
                                className="resize-none"
                            />
                        </div>

                        {/* Additional Message */}
                        <div className="space-y-2">
                            <Label htmlFor="message">
                                Additional Instructions{" "}
                                <span className="font-normal text-muted-foreground">
                                    (Optional)
                                </span>
                            </Label>

                            <Textarea
                                id="message"
                                placeholder="Any special instructions for the restaurant?"
                                value={message}
                                onChange={(e) => setMessage(e.target.value)}
                                rows={2}
                                disabled={submitting}
                                className="resize-none"
                            />
                        </div>

                        {/* Payment Method */}
                        <div className="space-y-2">
                            <Label>Payment Method</Label>

                            <div className="flex items-center gap-3 rounded-xl border border-primary/30 bg-primary/5 p-3">
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10">
                                    <CreditCard className="size-5 text-primary" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold">
                                        Cash on Delivery
                                    </p>

                                    <p className="mt-1 text-xs text-muted-foreground">
                                        Pay when your order arrives.
                                    </p>
                                </div>

                                <CheckCircle2 className="size-5 shrink-0 text-primary" />
                            </div>
                        </div>

                        {/* Total */}
                        <div className="flex items-center justify-between border-t border-border pt-4">
                            <span className="text-sm font-medium text-muted-foreground">
                                Order Total
                            </span>

                            <span className="text-xl font-bold text-primary">
                                {formatPrice(item.price)}
                            </span>
                        </div>

                        <DialogFooter className="gap-2 sm:gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                disabled={submitting}
                                onClick={() => setOrderDialogOpen(false)}
                                className="rounded-full"
                            >
                                Cancel
                            </Button>

                            <Button
                                type="submit"
                                disabled={submitting}
                                className="rounded-full"
                            >
                                {submitting ? (
                                    <>
                                        <Loader2 className="mr-2 size-4 animate-spin" />
                                        Placing Order...
                                    </>
                                ) : (
                                    <>
                                        Place Order
                                        <ShoppingBag className="ml-2 size-4" />
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </main>
    );
}