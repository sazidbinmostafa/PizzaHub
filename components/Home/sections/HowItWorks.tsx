
"use client";

import { motion } from "motion/react";
import {
    Search,
    ShoppingBag,
    ArrowRight,
    CheckCircle2,
    Pizza,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

const steps = [
    {
        number: "01",
        title: "Explore the Menu",
        description:
            "Discover mouthwatering pizzas from your favorite local restaurants. Find the perfect slice for your cravings.",
        icon: Search,
        color: "bg-primary/10 text-primary",
    },
    {
        number: "02",
        title: "Place Your Order",
        description:
            "Choose your favorite pizza, customize your order, and share your delivery details. Your feast is just a few clicks away.",
        icon: ShoppingBag,
        color: "bg-primary/10 text-primary",
    },
    {
        number: "03",
        title: "Enjoy Your Pizza",
        description:
            "Follow your order as it makes its way to you. Get ready to enjoy a fresh, hot, and delicious pizza!",
        icon: Pizza,
        color: "bg-primary/10 text-primary ",
    },
];

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.2,
        },
    },
};

const cardVariants = {
    hidden: {
        opacity: 0,
        y: 60,
        scale: 0.9,
    },
    visible: {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: {
            duration: 0.7,
            ease: "easeOut" as const,
        },
    },
};

export default function HowItWorks() {
    return (
        <section className="relative overflow-hidden bg-muted/30 py-24">
            {/* Background decorations */}
            <div className="pointer-events-none absolute -left-32 top-20 size-72 rounded-full bg-primary/5 blur-3xl" />
            <div className="pointer-events-none absolute -right-32 bottom-0 size-72 rounded-full bg-orange-500/5 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 md:px-8 cursor-default">
                {/* Section heading */}
                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.5 }}
                    transition={{ duration: 0.7 }}
                    className="mx-auto mb-16 max-w-2xl text-center"
                >
                    <Badge variant="secondary" className="mb-4 gap-2 px-4 py-1.5">
                        <CheckCircle2 className="size-4" />
                        Simple Process
                    </Badge>

                    <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl md:text-5xl">
                        Your Favorite Pizza,
                        <span className="mt-2 block text-primary">
                            Just 3 Steps Away!
                        </span>
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted-foreground md:text-lg">
                        From exploring delicious options to that first cheesy
                        bite, getting your favorite pizza has never been easier.
                    </p>
                </motion.div>

                {/* Steps */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, amount: 0.2 }}
                    className="relative grid gap-7 md:grid-cols-3 md:gap-8"
                >
                    {/* Connecting line */}
                    <div className="absolute left-[16.66%] right-[16.66%] top-12 hidden border-t-2 border-dashed border-primary/20 md:block" />

                    {steps.map((step) => {
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={step.number}
                                variants={cardVariants}
                                whileHover={{ y: -12 }}
                                transition={{ type: "spring", stiffness: 250, damping: 18 }}
                                className="relative"
                            >
                                <Card className="group relative h-full overflow-hidden border-border/60 bg-card shadow-sm transition-shadow duration-300 hover:shadow-xl hover:shadow-primary/5">
                                    {/* Hover accent */}
                                    <div className="absolute inset-x-0 top-0 h-1 origin-left scale-x-0 bg-primary transition-transform duration-500 group-hover:scale-x-100" />

                                    <CardContent className="relative flex h-full flex-col items-center px-7 py-9 text-center">
                                        {/* Icon */}
                                        <div
                                            className={`relative z-10 flex size-24 items-center justify-center rounded-3xl ${step.color} ring-8 ring-background transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110`}
                                        >
                                            <Icon className="size-10" strokeWidth={1.7} />
                                        </div>

                                        {/* Step number */}
                                        <span className="mt-7 text-sm font-bold tracking-[0.25em] text-primary">
                                            STEP {step.number}
                                        </span>

                                        <h3 className="mt-3 text-xl font-bold tracking-tight md:text-2xl">
                                            {step.title}
                                        </h3>

                                        <p className="mt-4 text-sm leading-7 text-muted-foreground md:text-base">
                                            {step.description}
                                        </p>

                                        {/* Decorative bottom arrow */}
                                        <div className="mt-7 flex size-10 items-center justify-center rounded-full bg-muted text-muted-foreground transition-all duration-300 group-hover:bg-primary group-hover:text-primary-foreground">
                                            <ArrowRight className="size-5 transition-transform duration-300 group-hover:translate-x-1" />
                                        </div>
                                    </CardContent>
                                </Card>
                            </motion.div>
                        );
                    })}
                </motion.div>
            </div>
        </section>
    );
}
