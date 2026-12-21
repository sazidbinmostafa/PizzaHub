
"use client";

import Link from "next/link";
import {
    ArrowRight,
    Heart,
    MapPin,
    Pizza,
    ShieldCheck,
    ShoppingBag,
    Store,
    Truck,
    Users,
    Utensils,
} from "lucide-react";
import { motion } from "motion/react";

const features = [
    {
        icon: Store,
        title: "Discover Local Pizzerias",
        description:
            "Explore restaurants and discover pizza options from different vendors in your area.",
    },
    {
        icon: Utensils,
        title: "Fresh Menu Selection",
        description:
            "Browse detailed menus, compare prices, and find something delicious for every craving.",
    },
    {
        icon: ShoppingBag,
        title: "Simple Ordering",
        description:
            "Place your order with a straightforward checkout experience and share your delivery details.",
    },
    {
        icon: Truck,
        title: "Track Your Order",
        description:
            "Stay informed as restaurants review and update the status of your order.",
    },
    {
        icon: ShieldCheck,
        title: "Trusted Restaurants",
        description:
            "Our menu approval process helps keep restaurant listings organized and reliable.",
    },
    {
        icon: Heart,
        title: "Made for Pizza Lovers",
        description:
            "A convenient place to explore new flavors and enjoy your favorite pizza moments.",
    },
];

const steps = [
    {
        number: "01",
        title: "Explore",
        description:
            "Browse available pizzas and discover restaurants that match your taste.",
        icon: SearchIcon,
    },
    {
        number: "02",
        title: "Choose",
        description:
            "Select your favorite menu item and provide your delivery information.",
        icon: Pizza,
    },
    {
        number: "03",
        title: "Order",
        description:
            "Submit your order and let the restaurant review your request.",
        icon: ShoppingBag,
    },
];

function SearchIcon({ className }: { className?: string }) {
    return <MapPin className={className} />;
}

export default function AboutPage() {
    return (
        <main className="overflow-hidden">

            {/* Hero */}
            <section className="relative isolate overflow-hidden border-b border-border/60">
                <div className="absolute inset-0 -z-10 bg-linear-to-br from-primary/10 via-background to-orange-500/5" />

                <div className="absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-32 -z-10 size-96 rounded-full bg-orange-500/10 blur-3xl" />

                <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:py-28 lg:grid-cols-2 lg:gap-16 text-center lg:text-start">
                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-primary">
                            <Pizza className="size-4" />
                            More Than Just Pizza
                        </div>

                        <h1 className="text-4xl font-black leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                            Bringing Great Pizza
                            <span className="block text-primary">
                                Closer to You.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg mx-auto">
                            PizzaHub makes discovering local pizzerias and
                            ordering your favorite pizza easier. We bring
                            customers and restaurants together through one
                            convenient platform.
                        </p>

                        <div className="mt-9 flex-wrap gap-3 hidden lg:flex">
                            <Link
                                href="/menu"
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:brightness-110"
                            >
                                Explore Menu
                                <ArrowRight className="size-4" />
                            </Link>

                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-bold transition hover:border-primary/40 hover:bg-primary/5"
                            >
                                Join PizzaHub
                            </Link>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
                        animate={{ opacity: 1, scale: 1, rotate: 0 }}
                        transition={{ duration: 0.7, delay: 0.15 }}
                        className="relative"
                    >
                        <div className="absolute -inset-4 rounded-4xl bg-linear-to-br from-primary/20 to-orange-500/10 blur-2xl" />

                        <div className="relative overflow-hidden rounded-4xl border border-border/60 bg-card p-3 shadow-2xl">
                            <div className="relative aspect-4/3 overflow-hidden rounded-4xl">
                                <div className="absolute inset-0 bg-linear-to-br from-orange-500/20 to-primary/20" />
                                <div
                                    className="absolute inset-0 bg-cover bg-center"
                                    style={{
                                        backgroundImage:
                                            "url('https://images.unsplash.com/photo-1625395005224-0fce68a3cdc8?auto=format&fit=crop&w=1200&q=85')",
                                    }}
                                />
                                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
                            </div>
                        </div>

                        <div className="absolute -bottom-5 -left-4 flex items-center gap-3 rounded-2xl border border-border bg-card p-4 shadow-xl sm:-left-8">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                                <Heart className="size-5 fill-primary text-primary" />
                            </div>
                            <div>
                                <p className="text-sm font-black">
                                    Made for Pizza Lovers
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Every Slice Matters.
                                </p>
                            </div>
                        </div>
                    </motion.div>
                    <div className="mt-9 flex flex-wrap gap-3 lg:hidden mx-auto">
                            <Link
                                href="/menu"
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:brightness-110"
                            >
                                Explore Menu
                                <ArrowRight className="size-4" />
                            </Link>

                            <Link
                                href="/register"
                                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-bold transition hover:border-primary/40 hover:bg-primary/5"
                            >
                                Join PizzaHub
                            </Link>
                        </div>
                </div>
            </section>

            {/* About Us */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:py-24">
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5 }}
                    className="mx-auto max-w-3xl text-center"
                >
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        Who We Are
                    </span>

                    <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                        A Better Way to Enjoy
                        <span className="text-primary"> Pizza.</span>
                    </h2>

                    <p className="mt-6 text-sm leading-8 text-muted-foreground sm:text-base">
                        PizzaHub is a pizza ordering and delivery platform
                        designed to connect hungry customers with local
                        restaurants. We believe finding great food should be
                        simple, convenient, and enjoyable.
                    </p>

                    <p className="mt-4 text-sm leading-8 text-muted-foreground sm:text-base">
                        Whether you are looking for a classic cheese pizza or
                        something new, PizzaHub helps you discover available
                        menu items, explore restaurants, and place orders
                        without unnecessary hassle.
                    </p>
                </motion.div>
            </section>

            {/* Features */}
            <section className="border-y border-border/60 bg-muted/30">
                <div className="mx-auto max-w-7xl px-5 py-20 sm:py-24">
                    <div className="mx-auto mb-12 max-w-2xl text-center">
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                            Why PizzaHub
                        </span>

                        <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                            Everything You Need,
                            <span className="text-primary"> In One Place.</span>
                        </h2>

                        <p className="mt-4 text-sm leading-7 text-muted-foreground">
                            A simple platform built to make the pizza ordering
                            experience more convenient for everyone.
                        </p>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                        {features.map((feature, index) => {
                            const Icon = feature.icon;

                            return (
                                <motion.div
                                    key={feature.title}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{
                                        duration: 0.4,
                                        delay: index * 0.07,
                                    }}
                                    className="rounded-2xl border border-border/70 bg-card p-6 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
                                >
                                    <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                                        <Icon className="size-6 text-primary" />
                                    </div>

                                    <h3 className="mt-5 text-lg font-black">
                                        {feature.title}
                                    </h3>

                                    <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                        {feature.description}
                                    </p>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </section>

            {/* How It Works */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:py-24">
                <div className="mx-auto mb-14 max-w-2xl text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        Simple Process
                    </span>

                    <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                        How <span className="text-primary">PizzaHub</span> Works
                    </h2>

                    <p className="mt-4 text-sm leading-7 text-muted-foreground">
                        Your next favorite pizza is just a few steps away.
                    </p>
                </div>

                <div className="grid gap-8 md:grid-cols-3">
                    {steps.map((step, index) => {
                        const Icon = step.icon;

                        return (
                            <motion.div
                                key={step.number}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.4,
                                    delay: index * 0.1,
                                }}
                                className="relative text-center"
                            >
                                <div className="mx-auto flex size-20 items-center justify-center rounded-3xl border border-primary/20 bg-primary/10">
                                    <Icon className="size-9 text-primary" />
                                </div>

                                <p className="mt-6 text-xs font-black tracking-[0.2em] text-primary">
                                    STEP {step.number}
                                </p>

                                <h3 className="mt-2 text-xl font-black">
                                    {step.title}
                                </h3>

                                <p className="mx-auto mt-3 max-w-xs text-sm leading-7 text-muted-foreground">
                                    {step.description}
                                </p>

                                {index !== steps.length - 1 && (
                                    <div className="absolute left-[calc(50%+60px)] top-10 hidden w-[calc(100%-120px)] border-t-2 border-dashed border-primary/20 md:block" />
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* For Customers and Vendors */}
            <section className="border-y border-border/60 bg-muted/30">
                <div className="mx-auto grid max-w-7xl gap-6 px-5 py-20 md:grid-cols-2">
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="rounded-3xl border border-border bg-card p-8 sm:p-10"
                    >
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
                            <Users className="size-7 text-primary" />
                        </div>

                        <h3 className="mt-6 text-2xl font-black">
                            For Pizza Lovers
                        </h3>

                        <p className="mt-4 text-sm leading-7 text-muted-foreground">
                            Discover restaurants, explore their menus, and
                            order the food you love. Keep track of your orders
                            from your personal dashboard.
                        </p>

                        <Link
                            href="/menu"
                            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-primary transition hover:gap-3"
                        >
                            Browse Menu
                            <ArrowRight className="size-4" />
                        </Link>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="rounded-3xl border border-primary/20 bg-linear-to-br from-primary/10 via-card to-orange-500/5 p-8 sm:p-10"
                    >
                        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10">
                            <Store className="size-7 text-primary" />
                        </div>

                        <h3 className="mt-6 text-2xl font-black">
                            For Restaurant Owners
                        </h3>

                        <p className="mt-4 text-sm leading-7 text-muted-foreground">
                            Bring your restaurant online, manage your menu,
                            receive customer orders, and grow your presence
                            through PizzaHub.
                        </p>

                        <Link
                            href="/register"
                            className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-primary transition hover:gap-3"
                        >
                            Become a Vendor
                            <ArrowRight className="size-4" />
                        </Link>
                    </motion.div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="relative isolate overflow-hidden">
                <div className="absolute inset-0 -z-10 bg-primary" />
                <div className="absolute -right-20 -top-32 -z-10 size-96 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-20 -z-10 size-96 rounded-full bg-black/10 blur-3xl" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-4xl px-5 py-20 text-center text-primary-foreground sm:py-24"
                >
                    <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-white/15 text-accent">
                        <Pizza className="size-9" />
                    </div>

                    <h2 className="mt-7 text-3xl font-black tracking-tight sm:text-5xl">
                        Your Next Pizza
                        <br />
                        Adventure Starts Here.
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-primary-foreground/80 sm:text-base">
                        Discover local restaurants, explore delicious menus,
                        and find your next favorite slice with PizzaHub.
                    </p>

                    <Link
                        href="/menu"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-black shadow-xl transition hover:-translate-y-1 text-[#38251D] bg-accent hover:bg-accent"
                    >
                        Explore Menu
                        <ArrowRight className="size-4" />
                    </Link>
                </motion.div>
            </section>
        </main>
    );
}
