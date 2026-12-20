
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { authClient } from "@/lib/auth-client";
import {
    Check,
    Crown,
    Flame,
    Loader2,
    ShieldCheck,
    Sparkles,
    ArrowUpRight,
} from "lucide-react";
import { motion } from "motion/react";

interface Vendor {
    vendorId: string;
    premium?: boolean;
    businessName?: string;
}

const API_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function VendorSubscriptionPage() {
    const { data: session, isPending } = authClient.useSession();

    const [vendor, setVendor] = useState<Vendor | null>(null);
    const [error, setError] = useState("");
    const [loadedVendorId, setLoadedVendorId] = useState<string | null>(null);

    const vendorId = session?.user?.id;

    useEffect(() => {
        if (isPending || !vendorId) return;

        const controller = new AbortController();

        const fetchVendor = async () => {
            try {
                const response = await fetch(
                    `${API_URL}/vendors/me?vendorId=${encodeURIComponent(vendorId)}`,
                    {
                        cache: "no-store",
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch subscription details.");
                }

                const data = await response.json();
                setVendor(data);
                setError("");
            } catch (err) {
                if (err instanceof Error && err.name === "AbortError") return;

                console.error("Subscription Fetch Error:", err);
                setError("Unable to load your subscription details.");
            } finally {
                if (!controller.signal.aborted) {
                    setLoadedVendorId(vendorId);
                }
            }
        };

        fetchVendor();

        return () => controller.abort();
    }, [vendorId, isPending]);

    const isPremium = vendor?.premium === true;
    const loading = Boolean(vendorId && loadedVendorId !== vendorId);

    if (isPending || loading) {
        return (
            <div className="flex min-h-[65vh] items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                    <Loader2 className="h-7 w-7 animate-spin text-orange-500" />
                    <p className="text-sm text-muted-foreground">
                        Loading subscription...
                    </p>
                </div>
            </div>
        );
    }

    if (!vendorId) {
        return (
            <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
                <ShieldCheck className="h-10 w-10 text-orange-500" />
                <h2 className="text-xl font-bold">Sign in required</h2>
                <p className="text-sm text-muted-foreground">
                    Sign in to manage your vendor subscription.
                </p>
                <Link
                    href="/sign-in"
                    className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
                >
                    Sign In
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl space-y-8 pb-12">

            {/* Header */}
            <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-orange-500">
                    <Flame className="h-4 w-4" />
                    SUBSCRIPTION
                </div>

                <h1 className="text-3xl font-bold tracking-tight">
                    Your Membership
                </h1>

                <p className="mt-2 text-sm text-muted-foreground">
                    Manage your PizzaHub vendor membership.
                </p>
            </motion.div>

            {/* Error */}
            {error && (
                <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-500">
                    {error}
                </div>
            )}

            {/* Premium Membership */}
            {!error && (
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="relative overflow-hidden rounded-2xl border border-orange-500/20 bg-card"
                >
                    {/* Accent */}
                    <div className="h-1.5 w-full bg-linear-to-r from-orange-500 via-amber-400 to-red-500" />

                    <div className="relative p-6 sm:p-9">

                        {/* Decorative glow */}
                        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-orange-500/10 blur-3xl" />

                        <div className="relative flex flex-col justify-between gap-8 sm:flex-row sm:items-start">

                            {/* Membership info */}
                            <div className="space-y-5">
                                <div className="flex items-center gap-3">
                                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-500/10">
                                        <Crown className="h-6 w-6 text-orange-500" />
                                    </div>

                                    <div>
                                        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                                            Current membership
                                        </p>
                                        <h2 className="text-xl font-bold">
                                            {isPremium ? "Premium Plan" : "Free Plan"}
                                        </h2>
                                    </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                            isPremium
                                                ? "bg-green-500/10 text-green-600"
                                                : "bg-muted text-muted-foreground"
                                        }`}
                                    >
                                        <span className={`h-1.5 w-1.5 rounded-full ${
                                            isPremium ? "bg-green-500" : "bg-muted-foreground"
                                        }`} />
                                        {isPremium ? "Active" : "Free membership"}
                                    </span>

                                    {isPremium && (
                                        <span className="rounded-full bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-500">
                                            <Sparkles className="mr-1 inline h-3 w-3" />
                                            Premium Member
                                        </span>
                                    )}
                                </div>

                                <p className="max-w-lg text-sm leading-6 text-muted-foreground">
                                    {isPremium
                                        ? "Enjoy your Premium membership with unlimited active menu items and more room to grow your restaurant."
                                        : "You're currently on the Free membership. Upgrade to Premium to publish unlimited active menu items."}
                                </p>
                            </div>

                            {/* CTA */}
                            <div className="relative min-w-full rounded-xl border border-border bg-muted/30 p-5 sm:min-w-xs text-center my-auto">
                                {isPremium ? (
                                    <>
                                        <p className="text-xs font-medium text-muted-foreground">
                                            Your current plan
                                        </p>
                                        <p className="mt-1 text-2xl font-bold">
                                            Premium
                                        </p>
                                        <p className="mt-1 text-xs text-green-600">
                                            <Check className="mr-1 inline h-3.5 w-3.5" />
                                            Membership active
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <Link
                                            href="/explore-plans"
                                            className="my-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-orange-700"
                                        >
                                            Explore Plans
                                            <ArrowUpRight className="h-4 w-4" />
                                        </Link>
                                    </>
                                )}
                            </div>
                        </div>

                        {/* Benefits */}
                        <div className="relative mt-8 border-t border-border pt-6">
                            <p className="mb-4 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                                Premium benefits
                            </p>

                            <div className="grid gap-3 sm:grid-cols-3">
                                {[
                                    "Unlimited active menu items",
                                    "More room to grow",
                                    "Full vendor experience",
                                ].map((benefit) => (
                                    <div
                                        key={benefit}
                                        className="flex items-center gap-2 text-sm font-medium"
                                    >
                                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-orange-500/10 text-orange-500">
                                            <Check className="h-3 w-3" />
                                        </span>
                                        {benefit}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            )}

            {/* Support */}
            <p className="text-center text-sm text-muted-foreground">
                Need help with your membership?{" "}
                <Link
                    href="/contact"
                    className="font-medium text-orange-500 transition hover:text-orange-600"
                >
                    Contact support
                </Link>
            </p>
        </div>
    );
}
