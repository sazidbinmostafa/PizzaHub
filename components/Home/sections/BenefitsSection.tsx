"use client";

import { motion } from "motion/react";
import { Card, CardContent } from "@/components/ui/card";
import { ShieldCheck, ShoppingBag, Store, Truck } from "lucide-react";

export default function BenefitsSection() {
    const benefits = [
        {
            title: "Local Pizza Shops",
            description:
                "Discover amazing pizzas from local restaurants and independent vendors.",
            icon: Store,
        },
        {
            title: "Trusted Restaurants",
            description:
                "Explore approved vendors and enjoy quality food from trusted shops.",
            icon: ShieldCheck,
        },
        {
            title: "Easy Ordering",
            description:
                "Browse the menu and place your pizza order in just a few steps.",
            icon: ShoppingBag,
        },
        {
            title: "Order Tracking",
            description:
                "Stay updated on your order as the restaurant prepares it.",
            icon: Truck,
        },
    ];
    return (
        <section className="mx-auto max-w-7xl px-5 py-20 md:px-8">
            <div className="mb-12 text-center">
                <h2 className="text-3xl font-bold tracking-tight md:text-4xl cursor-default">
                    Why Choose PizzaHub?
                </h2>
                <p className="mt-3 text-muted-foreground cursor-default">
                    Everything you need for a better pizza-ordering experience.
                </p>
            </div>

            <motion.div
                variants={{
                    hidden: {},
                    visible: {
                        transition: {
                            staggerChildren: 0.18,
                        },
                    },
                }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
            >
                {benefits.map((benefit) => {
                    const Icon = benefit.icon;

                    return (<motion.div
                            key={benefit.title}
                            variants={{
                                hidden: {
                                    opacity: 0,
                                    x: -50,
                                    scale: 0.9,
                                },
                                visible: {
                                    opacity: 1,
                                    x: 0,
                                    scale: 1,
                                    transition: {
                                        duration: 0.65,
                                        ease: "easeOut" as const,
                                    },
                                },
                            }}
                            whileHover={{ y: -10, scale: 1.03 }}
                        >
                            <Card key={benefit.title} className="border-border/70">
                                <CardContent className="p-6">
                                    <div className="mb-5 inline-flex rounded-xl bg-primary/10 p-3 text-primary">
                                        <Icon className="size-7" />
                                    </div>

                                    <h3 className="text-lg font-semibold cursor-default">
                                        {benefit.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-6 text-muted-foreground cursor-default">
                                        {benefit.description}
                                    </p>
                                </CardContent>
                            </Card>
                        </motion.div>)
                })}
            </motion.div>
        </section>
    );
}
