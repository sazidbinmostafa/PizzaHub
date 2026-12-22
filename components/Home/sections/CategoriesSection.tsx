"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowUpRight, Beef, ChefHat, Coffee, Leaf, Pizza, Utensils } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

export default function CategoriesSection() {
    const categories = [
        { name: "Classic Pizzas", icon: Pizza },
        { name: "Vegetarian", icon: Leaf },
        { name: "Meat Lovers", icon: Beef },
        { name: "Specialty", icon: ChefHat },
        { name: "Sides & Appetizers", icon: Utensils },
        { name: "Drinks & Desserts", icon: Coffee },
    ];

    return (
        <section className="bg-muted/40 py-20">

            <div className="mx-auto max-w-7xl px-5 md:px-8 cursor-default">
                <div className="mb-10 text-center">
                    <h2 className="text-3xl font-bold tracking-tight md:text-4xl">
                        Explore Categories
                    </h2>
                    <p className="mt-3 text-muted-foreground">
                        Find the perfect flavor for every craving.
                    </p>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
                    {categories.map((category) => {
                        const Icon = category.icon;

                        return (
                            <motion.div
                                key={category.name}
                                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                                whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{
                                    type: "spring",
                                    stiffness: 120,
                                    damping: 12,
                                }}
                                whileHover={{
                                    y: -10,
                                    rotate: 2,
                                    scale: 1.05,
                                }}
                            >

                                <Link
                                    href={`/menu?category=${encodeURIComponent(category.name)}`}
                                    className="group block h-full"
                                >

                                    <Card className="h-full transition-all group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:shadow-md">
                                        <CardContent className="flex flex-col items-center gap-4 p-5 text-center">
                                            <div className="rounded-full bg-primary/10 p-4 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                                <Icon className="size-7" />
                                            </div>

                                            <h3 className="text-sm font-semibold">
                                                {category.name}
                                            </h3>

                                            <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-primary" />
                                        </CardContent>
                                    </Card>
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
