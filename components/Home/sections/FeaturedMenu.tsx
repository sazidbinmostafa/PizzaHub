
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Crown } from "lucide-react";

import { MenuCard } from "@/components/Menu/MenuCard";
import { MenuItem } from "@/types/MenuItem";

import { Badge } from "@/components/ui/badge";

export default function FeaturedMenu() {
    const [items, setItems] = useState<MenuItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchFeaturedMenu = async () => {
            try {
                const response = await fetch(
                    `${process.env.NEXT_PUBLIC_API_URL}/featured`
                );

                if (!response.ok) {
                    throw new Error("Failed to fetch featured menu");
                }

                const data = await response.json();
                console.log(data)
                setItems(data);
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchFeaturedMenu();
    }, []);

    if (!loading && items.length === 0) return null;

    return (
        <section className="py-16 sm:py-20 max-w-6xl mx-auto">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">

                {/* Heading */}
                <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                    <div>
                        <Badge
                            variant="secondary"
                            className="mb-3 gap-1.5 rounded-full px-3 py-1"
                        >
                            <Crown className="size-3.5 text-amber-500" />
                            Premium Selection
                        </Badge>

                        <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                            Featured{" "}
                            <span className="text-primary">Menu</span>
                        </h2>

                        <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                            Explore handpicked favorites from our premium
                            restaurant partners.
                        </p>
                    </div>

                    <Link
                        href="/menu"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-primary/80"
                    >
                        Explore All Menu
                        <ArrowRight className="size-4" />
                    </Link>
                </div>

                {/* Menu Grid */}
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">

                    {loading
                        ? Array.from({ length: 3 }).map((_, index) => (
                            <div
                                key={index}
                                className="overflow-hidden rounded-2xl border bg-card"
                            >
                                <div className="aspect-16/11 animate-pulse bg-muted" />
                                <div className="space-y-3 p-5">
                                    <div className="h-5 w-2/3 animate-pulse rounded bg-muted" />
                                    <div className="h-4 w-full animate-pulse rounded bg-muted" />
                                    <div className="h-9 w-full animate-pulse rounded bg-muted" />
                                </div>
                            </div>
                        ))
                        : items.map((item) => (
                            <div key={item._id} className="relative">
                                <Badge className="absolute right-3 top-3 z-10 gap-1 border-0 bg-amber-500 text-white shadow-md hover:bg-amber-500">
                                    <Crown className="size-3.5" />
                                    Premium
                                </Badge>

                                <MenuCard item={item} />
                            </div>
                        ))}
                </div>
            </div>
        </section>
    );
}
