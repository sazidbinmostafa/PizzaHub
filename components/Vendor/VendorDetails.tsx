
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
    MapPin,
    Phone,
    Mail,
    Clock,
    UtensilsCrossed,
    Store,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { MenuCard } from "@/components/Menu/MenuCard";
import { MenuItem } from "@/types/MenuItem";
import { authClient } from "@/lib/auth-client";
import { authClientFetch } from "@/lib/core/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface Vendor {
    _id: string;
    vendorId: string;
    businessName: string;
    description?: string;
    logo?: string;
    coverImage?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    area?: string;
    cuisineTypes?: string[];
    openingHours?: {
        open?: string;
        close?: string;
    };
}

export default function VendorDetails({
    vendorId,
}: {
    vendorId: string;
}) {
    const [vendor, setVendor] = useState<Vendor | null>(null);
    const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const { data: session, isPending } = authClient.useSession();

    useEffect(() => {
        const fetchVendor = async () => {
            try {
                const response = await authClientFetch(session, `${API_URL}/vendor/${encodeURIComponent(vendorId)}`)

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch restaurant profile.");
                }

                setVendor(data);
            } catch (error) {
                console.error(error);
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load restaurant profile."
                );
            }

            try {
                const response = await authClientFetch(session, `${API_URL}/menu-items?vendorId=${encodeURIComponent(vendorId)}&visibility=public`)

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || "Failed to fetch menu items.");
                }

                setMenuItems(data?.data ?? data ?? []);
            } catch (error) {
                console.error(error);
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to load restaurant menu."
                );
            }

            setLoading(false);
        };

        fetchVendor();
    }, [vendorId, session]);

    if (loading || isPending) {
        return (
            <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
                <div className="h-64 animate-pulse rounded-3xl bg-muted sm:h-80" />

                <div className="mt-8 flex items-center gap-4">
                    <div className="size-24 animate-pulse rounded-2xl bg-muted" />
                    <div className="space-y-3">
                        <div className="h-7 w-48 animate-pulse rounded bg-muted" />
                        <div className="h-4 w-32 animate-pulse rounded bg-muted" />
                    </div>
                </div>

                <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, index) => (
                        <div
                            key={index}
                            className="h-72 animate-pulse rounded-2xl bg-muted"
                        />
                    ))}
                </div>
            </main>
        );
    }

    if (!vendor) {
        return (
            <main className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
                <div className="flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                    <Store className="size-10" />
                </div>

                <h1 className="mt-6 text-2xl font-bold">
                    Restaurant Not Found
                </h1>

                <p className="mt-2 max-w-md text-sm text-muted-foreground">
                    {error || "We couldn't find the restaurant you're looking for."}
                </p>

                <Link
                    href="/menu"
                    className="mt-6 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                    Explore Menu
                </Link>
            </main>
        );
    }

    const location = [
        vendor.address,
        vendor.area,
        vendor.city,
    ].filter((value) => value?.trim()).join(", ");

    const openingHours =
        vendor.openingHours?.open && vendor.openingHours?.close
            ? `${vendor.openingHours.open} - ${vendor.openingHours.close}`
            : "";

    return (
        <main className="min-h-screen pb-20">
            <div className="mx-auto w-full max-w-7xl px-4 pt-6 sm:px-6 lg:px-8">

                {/* Restaurant Cover */}
                <section>
                    <div className="group relative h-64 overflow-hidden rounded-3xl border border-border/50 bg-muted sm:h-80 lg:h-95">
                        {vendor.coverImage ? (
                            <Image
                                src={vendor.coverImage}
                                alt={`${vendor.businessName} cover`}
                                fill
                                priority
                                sizes="(max-width: 1280px) 100vw, 1280px"
                                className="object-cover transition-transform duration-700 group-hover:scale-[1.02]"
                            />
                        ) : (
                            <div className="absolute inset-0 bg-linear-to-br from-primary/30 via-orange-500/15 to-muted" />
                        )}

                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/15 to-transparent" />

                        <div className="absolute bottom-1/4 md:bottom-1/5 left-6 right-6 sm:bottom-9 sm:left-9">
                            <Badge className="mb-3 border border-white/20 bg-white/15 text-white backdrop-blur-md">
                                <Store className="mr-1 size-3" />
                                Restaurant
                            </Badge>

                            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
                                {vendor.businessName}
                            </h1>

                            {location && (
                                <p className="mt-3 flex items-center gap-2 text-sm font-medium text-white/85">
                                    <MapPin className="size-4" />
                                    {location}
                                </p>
                            )}
                        </div>
                    </div>

                    {/* Restaurant Logo */}
                    <div className="relative -mt-12 ml-6 flex size-28 items-center justify-center overflow-hidden rounded-3xl border-4 border-background bg-card shadow-xl sm:ml-9 sm:size-32">
                        {vendor.logo ? (
                            <Image
                                src={vendor.logo}
                                alt={`${vendor.businessName} logo`}
                                fill
                                sizes="128px"
                                className="object-cover"
                            />
                        ) : (
                            <div className="flex size-full items-center justify-center bg-primary/10 text-primary">
                                <UtensilsCrossed className="size-11" />
                            </div>
                        )}
                    </div>
                </section>

                {/* Restaurant Information */}
                <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_350px] lg:gap-12">

                    {/* About Restaurant */}
                    <div>
                        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                            Welcome to
                        </p>

                        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                            {vendor.businessName}
                        </h2>

                        <p className="mt-4 max-w-3xl text-sm leading-7 text-muted-foreground sm:text-base">
                            {vendor.description}
                        </p>

                        {vendor.cuisineTypes?.length ? (
                            <div className="mt-6">
                                <h3 className="mb-3 text-sm font-semibold">
                                    Our Specialties
                                </h3>

                                <div className="flex flex-wrap gap-2">
                                    {vendor.cuisineTypes.map((cuisine) => (
                                        <Badge
                                            key={cuisine}
                                            variant="secondary"
                                            className="rounded-full border border-primary/10 px-3 py-1.5"
                                        >
                                            {cuisine}
                                        </Badge>
                                    ))}
                                </div>
                            </div>
                        ) : null}
                    </div>

                    {/* Contact Information */}
                    {(location || vendor.phone || vendor.email || openingHours) && (
                        <Card className="h-fit rounded-2xl border-border/60 shadow-sm">
                            <CardContent className="p-5 sm:p-6">
                                <h3 className="font-bold">
                                    Restaurant Information
                                </h3>

                                <div className="mt-5 space-y-5">
                                    {location && (
                                        <div className="flex gap-3">
                                            <MapPin className="mt-1 size-4 shrink-0 text-primary" />
                                            <div>
                                                <p className="text-xs font-semibold text-muted-foreground">
                                                    Location
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {location}
                                                </p>
                                            </div>
                                        </div>
                                    )}

                                    {vendor.phone && (
                                        <div className="flex gap-3">
                                            <Phone className="mt-1 size-4 shrink-0 text-primary" />
                                            <div>
                                                <p className="text-xs font-semibold text-muted-foreground">
                                                    Phone
                                                </p>
                                                <a
                                                    href={`tel:${vendor.phone}`}
                                                    className="mt-1 block text-sm hover:text-primary"
                                                >
                                                    {vendor.phone}
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {vendor.email && (
                                        <div className="flex gap-3">
                                            <Mail className="mt-1 size-4 shrink-0 text-primary" />
                                            <div className="min-w-0">
                                                <p className="text-xs font-semibold text-muted-foreground">
                                                    Email
                                                </p>
                                                <a
                                                    href={`mailto:${vendor.email}`}
                                                    className="mt-1 block break-all text-sm hover:text-primary"
                                                >
                                                    {vendor.email}
                                                </a>
                                            </div>
                                        </div>
                                    )}

                                    {openingHours && (
                                        <div className="flex gap-3">
                                            <Clock className="mt-1 size-4 shrink-0 text-primary" />
                                            <div>
                                                <p className="text-xs font-semibold text-muted-foreground">
                                                    Opening Hours
                                                </p>
                                                <p className="mt-1 text-sm">
                                                    {openingHours}
                                                </p>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </section>

                {/* Restaurant Menu */}
                <section className="mt-16 sm:mt-20">
                    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
                                Made with passion
                            </p>

                            <h2 className="mt-2 text-2xl font-extrabold tracking-tight sm:text-3xl lg:text-4xl">
                                Explore Our All Menu Items
                            </h2>

                            <p className="mt-3 text-sm text-muted-foreground">
                                Discover all the delicious dishes available at this restaurant.
                            </p>
                        </div>

                        <Badge
                            variant="secondary"
                            className="rounded-full px-4 py-2 text-sm font-semibold"
                        >
                            {menuItems.length} {menuItems.length === 1 ? "Item" : "Items"}
                        </Badge>
                    </div>

                    {menuItems.length === 0 ? (
                        <div className="rounded-3xl border border-dashed border-border bg-muted/20 px-5 py-16 text-center">
                            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                                <UtensilsCrossed className="size-8" />
                            </div>

                            <h3 className="mt-5 text-lg font-bold">
                                No Menu Items Available
                            </h3>

                            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                                This restaurant {"hasn't"} published any menu items yet.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                            {menuItems.map((item) => (
                                <MenuCard key={item._id} item={item} />
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
