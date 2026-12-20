
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import { motion } from "motion/react";
import {
    ArrowLeft,
    ArrowRight,
    Check,
    CheckCircle2,
    CreditCard,
    Crown,
    LockKeyhole,
    ShieldCheck,
    Sparkles,
    Store,
    Zap,
    MapPin,
    Mail,
    User,
    Phone,
} from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type VendorProfile = {
    businessName?: string;
    restaurantName?: string;
    name?: string;
    phone?: string;
    email?: string;
    address?: string;
    location?: string;
    city?: string;
    [key: string]: unknown;
};

export default function CheckoutPage({ searchParams }: { searchParams: Promise<{ canceled?: string }> }) {

    const checkCancel = async () => {
        const { canceled } = await searchParams;
        if (canceled) {
            console.log(
                'Order canceled -- continue to shop around and check out when you\'re ready.'
            )
        }
    }
    checkCancel()

    const { data: session, isPending } = authClient.useSession();

    const [vendor, setVendor] = useState<VendorProfile | null>(null);
    const [profileLoading, setProfileLoading] = useState(true);
    const [profileError, setProfileError] = useState(false);

    const user = session?.user as
        | {
            id: string;
            name?: string;
            email?: string;
            role?: string;
        }
        | undefined;

    // Fetch Restaurant Profile
    useEffect(() => {
        if (!user?.id) return;

        const fetchVendorProfile = async () => {
            try {
                setProfileLoading(true);
                setProfileError(false);

                const response = await fetch(
                    `${API_URL}/vendors/me?vendorId=${encodeURIComponent(user.id)}`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch vendor profile.");
                }

                const data = await response.json();

                if (!data) {
                    throw new Error("Restaurant profile not found.");
                }

                setVendor(data);
            } catch (error) {
                console.error("Vendor Profile Error:", error);
                setProfileError(true);
            } finally {
                setProfileLoading(false);
            }
        };

        fetchVendorProfile();
    }, [user?.id]);


    const benefits = [
        "Everything included in Free",
        "Unlimited active menu items",
        "Premium vendor badge",
        "Complete menu management freedom",
        "Advanced business growth features",
        "Priority access to premium benefits",
    ];

    if (isPending || (user?.id && profileLoading)) {
        return (
            <div className="flex min-h-[70vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <div className="h-10 w-10 animate-spin rounded-full border-4 border-orange-500/20 border-t-orange-500" />
                    <p className="text-sm text-muted-foreground">
                        Loading checkout information...
                    </p>
                </div>
            </div>
        );
    }

    if (!session || !user) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
                <LockKeyhole className="h-12 w-12 text-orange-500" />
                <h2 className="text-2xl font-black">
                    Authentication Required
                </h2>
                <p className="text-sm text-muted-foreground">
                    Sign in to continue with your Premium subscription.
                </p>
                <Link
                    href="/sign-in"
                    className="rounded-xl bg-linear-to-r from-orange-500 to-red-600 px-6 py-3 font-bold text-white"
                >
                    Sign In
                </Link>
            </div>
        );
    }

    if (user.role !== "vendor") {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
                <Store className="h-12 w-12 text-orange-500" />
                <h2 className="text-2xl font-black">
                    Vendor Account Required
                </h2>
                <p className="text-sm text-muted-foreground">
                    Only vendors can purchase a Premium subscription.
                </p>
                <Link
                    href="/"
                    className="rounded-xl bg-orange-500 px-6 py-3 font-bold text-white"
                >
                    Back to Home
                </Link>
            </div>
        );
    }

    if (profileError || !vendor) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center gap-4 text-center">
                <Store className="h-12 w-12 text-orange-500" />
                <h2 className="text-2xl font-black">
                    Restaurant Profile Not Found
                </h2>
                <p className="max-w-md text-sm text-muted-foreground">
                    We {"couldn't"} retrieve your restaurant information.
                    Please complete your restaurant profile before upgrading.
                </p>
                <Link
                    href="/dashboard/vendor/profile"
                    className="rounded-xl bg-linear-to-r from-orange-500 to-red-600 px-6 py-3 font-bold text-white"
                >
                    Complete Restaurant Profile
                </Link>
            </div>
        );
    }

    const restaurantName =
        vendor.businessName ||
        vendor.restaurantName ||
        vendor.name ||
        "Not provided";

    const restaurantAddress =
        vendor.address ||
        vendor.location ||
        vendor.city ||
        "Not provided";

    // Reusable disabled input style
    const inputClass =
        "h-12 w-full cursor-not-allowed rounded-xl border border-border bg-muted/60 px-4 text-sm text-muted-foreground opacity-100 outline-none";

    return (
        <main className="relative min-h-screen overflow-hidden bg-background text-foreground">
            {/* Background */}
            <div className="pointer-events-none absolute -left-40 top-20 h-96 w-96 rounded-full bg-orange-500/10 blur-[120px]" />
            <div className="pointer-events-none absolute -right-40 top-80 h-96 w-96 rounded-full bg-red-500/10 blur-[120px]" />

            {/* Header */}
            <header className="relative z-10 border-b border-border/60">
                <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8 text-center">

                    <div className="flex items-center gap-2 text-sm text-muted-foreground mx-auto">
                        <LockKeyhole size={15} className="text-green-500" />
                        Secure Checkout
                    </div>
                </div>
            </header>

            <div className="relative z-10 mx-auto max-w-7xl px-5 py-10 lg:px-8 lg:py-16">
                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-10"
                >
                    <Link
                        href="/dashboard/vendor/explore-plans"
                        className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-orange-500"
                    >
                        <ArrowLeft size={16} />
                        Back to plans
                    </Link>

                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-orange-500/10 text-orange-500">
                            <CreditCard size={25} />
                        </div>

                        <div>
                            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                                Complete Your Upgrade
                            </h1>
                            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
                                Your next chapter of restaurant growth starts here.
                            </p>
                        </div>
                    </div>
                </motion.div>

                <div className="grid items-start gap-8 lg:grid-cols-[3fr_2fr]">
                    {/* Vendor Details */}
                    <motion.div
                        initial={{ opacity: 0, x: -25 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5 }}
                        className="space-y-6"
                    >
                        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                            <div className="mb-7 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                                    <Store size={21} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold">
                                        Vendor Information
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Your registered account details
                                    </p>
                                </div>

                                <span className="ml-auto rounded-full bg-green-500/10 px-3 py-1.5 text-xs font-bold text-green-600">
                                    Verified Account
                                </span>
                            </div>

                            <div className="grid gap-5 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <User size={15} className="text-orange-500" />
                                        Full Name
                                    </label>
                                    <input
                                        disabled
                                        readOnly
                                        value={user.name || ""}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Store size={15} className="text-orange-500" />
                                        Restaurant Name
                                    </label>
                                    <input
                                        disabled
                                        readOnly
                                        value={restaurantName}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-2 sm:col-span-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Mail size={15} className="text-orange-500" />
                                        Email Address
                                    </label>
                                    <input
                                        disabled
                                        readOnly
                                        value={user.email || ""}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <Phone size={15} className="text-orange-500" />
                                        Contact Number
                                    </label>
                                    <input
                                        disabled
                                        readOnly
                                        value={vendor.phone || "Not provided"}
                                        className={inputClass}
                                    />
                                </div>

                                <div className="space-y-2">
                                    <label className="flex items-center gap-2 text-sm font-semibold">
                                        <MapPin size={15} className="text-orange-500" />
                                        Restaurant Location
                                    </label>
                                    <input
                                        disabled
                                        readOnly
                                        value={restaurantAddress}
                                        className={inputClass}
                                    />
                                </div>
                            </div>

                            <div className="mt-6 flex items-start gap-2 rounded-xl bg-orange-500/5 p-4 text-xs leading-relaxed text-muted-foreground">
                                <ShieldCheck
                                    size={17}
                                    className="mt-0.5 shrink-0 text-orange-500"
                                />
                                Your information is automatically retrieved
                                from your PizzaHub account. No manual entry is
                                required.
                            </div>
                        </section>

                        {/* Payment Method */}
                        <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
                            <div className="mb-6 flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500">
                                    <CreditCard size={21} />
                                </div>

                                <div>
                                    <h2 className="text-lg font-bold">
                                        Payment Method
                                    </h2>
                                    <p className="text-sm text-muted-foreground">
                                        Powered by Stripe
                                    </p>
                                </div>
                            </div>

                            <div className="rounded-2xl border border-orange-500/30 bg-orange-500/5 p-5">
                                <div className="flex items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-background text-orange-500 shadow-sm">
                                            <CreditCard size={22} />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold">
                                                Stripe Checkout
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Secure hosted payment
                                            </p>
                                        </div>
                                    </div>

                                    <CheckCircle2
                                        size={22}
                                        className="text-orange-500"
                                    />
                                </div>
                            </div>

                            <p className="mt-4 flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                                <ShieldCheck
                                    size={16}
                                    className="mt-0.5 shrink-0 text-green-500"
                                />
                                Your payment information is handled securely
                                by Stripe. PizzaHub does not store your card
                                details.
                            </p>
                        </section>
                    </motion.div>

                    {/* Order Summary */}
                    <motion.aside
                        initial={{ opacity: 0, x: 25 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ duration: 0.5, delay: 0.1 }}
                        className="lg:sticky lg:top-8"
                    >
                        <div className="overflow-hidden rounded-3xl border border-orange-500/30 bg-card shadow-xl shadow-orange-500/5 mx-auto">
                            <div className="relative overflow-hidden bg-linear-to-br from-orange-500 via-red-500 to-rose-600 p-7 text-white">
                                <div className="absolute -right-8 -top-10 h-40 w-40 rounded-full border-25 border-white/10" />
                                <div className="absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl" />

                                <div className="relative">
                                    <div className="mb-5 flex items-center justify-between">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/20 bg-white/15">
                                            <Crown size={25} />
                                        </div>

                                        <span className="rounded-full border border-white/30 bg-white/15 px-3 py-1.5 text-xs font-bold uppercase tracking-wider">
                                            <Sparkles
                                                size={12}
                                                className="mr-1 inline"
                                            />
                                            Premium Plan
                                        </span>
                                    </div>

                                    <h2 className="text-3xl font-black">
                                        PizzaHub Premium
                                    </h2>

                                    <p className="mt-2 text-sm text-white/80">
                                        Unlock unlimited possibilities for
                                        your restaurant.
                                    </p>

                                    <div className="mt-7 flex items-end gap-2">
                                        <span className="text-5xl font-black">
                                            $99
                                        </span>
                                        <span className="pb-1.5 text-sm text-white/80">
                                            USD / year
                                        </span>
                                    </div>

                                    <p className="mt-1 text-xs text-white/75">
                                        Just $8.25 per month, billed annually.
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 sm:p-7">
                                <div className="mb-5 flex items-center gap-2">
                                    <Zap
                                        size={18}
                                        className="text-orange-500"
                                    />
                                    <h3 className="font-bold">
                                        What&apos;s Included
                                    </h3>
                                </div>

                                <ul className="space-y-4">
                                    {benefits.map((benefit, index) => (
                                        <motion.li
                                            key={benefit}
                                            initial={{ opacity: 0, x: 10 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{
                                                delay: 0.2 + index * 0.07,
                                            }}
                                            className="flex items-start gap-3 text-sm text-muted-foreground"
                                        >
                                            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
                                                <Check size={13} />
                                            </span>
                                            {benefit}
                                        </motion.li>
                                    ))}
                                </ul>

                                <div className="my-7 border-t border-dashed border-border" />

                                <div className="space-y-3 text-sm">
                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Premium Subscription</span>
                                        <span>$99.00</span>
                                    </div>

                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Billing Period</span>
                                        <span>1 Year</span>
                                    </div>

                                    <div className="flex justify-between text-muted-foreground">
                                        <span>Discount</span>
                                        <span className="font-semibold text-green-500">
                                            $0.00
                                        </span>
                                    </div>
                                </div>

                                <div className="my-5 border-t border-border" />

                                <div className="flex items-center justify-between">
                                    <span className="font-bold">
                                        Total Due Today
                                    </span>

                                    <div className="text-right">
                                        <p className="text-3xl font-black text-orange-500">
                                            $99.00
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            USD
                                        </p>
                                    </div>
                                </div>
                                <form action="/api/checkout_sessions" method="POST">
                                    <section>
                                        <button type="submit" role="link">
                                            Checkout
                                        </button>

                                        <button
                                            type="submit" role="link"
                                            className="group mt-7 flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-orange-500 to-red-600 px-5 font-bold text-white shadow-lg shadow-orange-500/20 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-orange-500/30 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                                        ><LockKeyhole size={18} />
                                            Proceed to Payment
                                            <ArrowRight
                                                size={18}
                                                className="transition-transform group-hover:translate-x-1"
                                            />
                                        </button>
                                    </section>
                                </form>

                                <div className="mt-5 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                                    <ShieldCheck
                                        size={15}
                                        className="text-green-500"
                                    />
                                    Secure checkout with Stripe
                                </div>

                                <div className="mt-5 rounded-xl bg-muted/50 p-4">
                                    <p className="text-xs leading-relaxed text-muted-foreground">
                                        Your Premium subscription will be
                                        activated only after successful
                                        payment verification.
                                    </p>
                                </div>
                            </div>
                        </div>
                    </motion.aside>
                </div>
            </div>
        </main>
    );
}
