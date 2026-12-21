
"use client";

import Link from "next/link";
import { motion } from "motion/react";
import {
    ArrowRight,
    Clock,
    Headphones,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    Pizza,
    Store,
    Users,
} from "lucide-react";

const contactOptions = [
    {
        icon: Mail,
        title: "Email Support",
        description: "Questions about orders or your account? Send us an email.",
        value: "support@pizzahub.com",
        href: "mailto:support@pizzahub.com",
        action: "Send an Email",
    },
    {
        icon: Phone,
        title: "Phone Support",
        description: "Need assistance? Get in touch with our support team.",
        value: "+1 (800) 555-0199",
        href: "tel:+18005550199",
        action: "Call Us",
    },
    {
        icon: MapPin,
        title: "Our Location",
        description: "Connect with the people behind your favorite pizza platform.",
        value: "Miami, Florida",
        href:"https://www.google.com/maps/search/Florida+US",
        action: "View on maps",
    },
];

const topics = [
    {
        icon: ShoppingBagIcon,
        title: "Order Assistance",
        description:
            "Need help with an order? Find support for ordering, delivery details, and order status.",
        href: "/dashboard/customer/orders",
        link: "View My Orders",
    },
    {
        icon: Store,
        title: "Restaurant Partnerships",
        description:
            "Own a pizzeria? Join PizzaHub and bring your restaurant and menu to more customers.",
        href: "/register",
        link: "Become a Vendor",
    },
    {
        icon: Users,
        title: "General Questions",
        description:
            "Want to know more about PizzaHub, our platform, or how everything works?",
        href: "/about",
        link: "About PizzaHub",
    },
];

function ShoppingBagIcon({ className }: { className?: string }) {
    return <MessageCircle className={className} />;
}

export default function ContactPage() {
    return (
        <main className="overflow-hidden">

            {/* Hero */}
            <section className="relative isolate overflow-hidden border-b border-border/60">
                <div className="absolute inset-0 -z-10 bg-linear-to-br from-primary/10 via-background to-orange-500/5" />
                <div className="absolute -right-32 -top-32 -z-10 size-96 rounded-full bg-primary/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-32 -z-10 size-96 rounded-full bg-orange-500/10 blur-3xl" />

                <div className="mx-auto max-w-7xl px-5 py-20 text-center sm:py-28">
                    <motion.div
                        initial={{ opacity: 0, y: 25 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <div className="mx-auto mb-6 flex size-16 items-center justify-center rounded-2xl bg-primary/10">
                            <Headphones className="size-8 text-primary" />
                        </div>

                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                            {"We're"} Here for You
                        </span>

                        <h1 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl lg:text-6xl">
                            {"Let's"} Talk
                            <span className="text-primary"> Pizza.</span>
                        </h1>

                        <p className="mx-auto mt-6 max-w-2xl text-sm leading-8 text-muted-foreground sm:text-base">
                            Have a question, need a little help, or want to
                            work with us? {"We'd"} love to hear from you. Choose
                            the best way to get in touch with the PizzaHub team.
                        </p>

                        <div className="mt-9 flex flex-wrap justify-center gap-3">
                            <a
                                href="mailto:support@pizzahub.com"
                                className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition hover:-translate-y-0.5 hover:brightness-110"
                            >
                                <Mail className="size-4" />
                                Contact Support
                            </a>

                            <Link
                                href="/about"
                                className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 text-sm font-bold transition hover:border-primary/40 hover:bg-primary/5"
                            >
                                About PizzaHub
                                <ArrowRight className="size-4" />
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Contact Options */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:py-24">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        Get in Touch
                    </span>

                    <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                        {"We'd"} Love to
                        <span className="text-primary"> Hear From You.</span>
                    </h2>

                    <p className="mt-4 text-sm leading-7 text-muted-foreground">
                        Reach out to us through any of the following channels.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {contactOptions.map((option, index) => {
                        const Icon = option.icon;

                        return (
                            <motion.div
                                key={option.title}
                                initial={{ opacity: 0, y: 25 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.45,
                                    delay: index * 0.1,
                                }}
                                className="group rounded-2xl border border-border/70 bg-card p-7 transition-all duration-300 hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl hover:shadow-primary/5"
                            >
                                <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 transition-colors group-hover:bg-primary">
                                    <Icon className="size-6 text-primary transition-colors group-hover:text-primary-foreground" />
                                </div>

                                <h3 className="mt-6 text-xl font-black">
                                    {option.title}
                                </h3>

                                <p className="mt-3 min-h-14 text-sm leading-7 text-muted-foreground">
                                    {option.description}
                                </p>

                                <p className="mt-5 break-all font-bold text-primary">
                                    {option.value}
                                </p>

                                {option.href && (
                                    <a
                                        href={option.href}
                                        className="mt-5 inline-flex items-center gap-2 text-sm font-bold transition-all hover:gap-3"
                                    >
                                        {option.action}
                                        <ArrowRight className="size-4 text-primary" />
                                    </a>
                                )}
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Support Banner */}
            <section className="border-y border-border/60 bg-muted/30">
                <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 lg:grid-cols-2 lg:py-20">
                    <motion.div
                        initial={{ opacity: 0, x: -25 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                    >
                        <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                            Customer Care
                        </span>

                        <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                            Your Experience
                            <span className="block text-primary">
                                Matters to Us.
                            </span>
                        </h2>

                        <p className="mt-5 max-w-xl text-sm leading-8 text-muted-foreground">
                            At PizzaHub, we believe great service is just as
                            important as great pizza. Whether {"you're"} placing
                            an order or managing your restaurant, {"we're"} here
                            to make your experience smooth and enjoyable.
                        </p>

                        <div className="mt-8 flex items-center gap-3">
                            <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10">
                                <Clock className="size-5 text-primary" />
                            </div>

                            <div>
                                <p className="text-sm font-bold">
                                    Support Availability
                                </p>
                                <p className="text-xs text-muted-foreground">
                                    Reach us anytime through email.
                                </p>
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5 }}
                        className="relative overflow-hidden rounded-3xl bg-linear-to-br from-primary to-orange-600 p-8 text-primary-foreground shadow-xl sm:p-10"
                    >
                        <div className="absolute -right-16 -top-16 size-64 rounded-full bg-white/10 blur-2xl" />

                        <div className="relative">
                            <div className="flex size-14 items-center text-accent justify-center rounded-2xl bg-white/15">
                                <Pizza className="size-7" />
                            </div>

                            <h3 className="mt-7 text-2xl font-black sm:text-3xl">
                                Good Conversations.
                                <br />
                                Great Pizza.
                            </h3>

                            <p className="mt-4 text-sm leading-7 text-white/80">
                                Your feedback, ideas, and questions help us
                                build a better experience for every pizza lover
                                and restaurant owner.
                            </p>

                            <a
                                href="mailto:support@pizzahub.com"
                                className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5 hover:bg-white/90 text-primary"
                            >
                                Get in Touch
                                <ArrowRight className="size-4" />
                            </a>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* How We Can Help */}
            <section className="mx-auto max-w-7xl px-5 py-20 sm:py-24">
                <div className="mx-auto mb-12 max-w-2xl text-center">
                    <span className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                        How Can We Help?
                    </span>

                    <h2 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
                        {"We're"} Just a Click Away.
                    </h2>

                    <p className="mt-4 text-sm leading-7 text-muted-foreground">
                        Find the right place to get started with PizzaHub.
                    </p>
                </div>

                <div className="grid gap-5 md:grid-cols-3">
                    {topics.map((topic, index) => {
                        const Icon = topic.icon;

                        return (
                            <motion.div
                                key={topic.title}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{
                                    duration: 0.4,
                                    delay: index * 0.1,
                                }}
                                className="rounded-2xl border border-border/70 bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/30 hover:shadow-lg"
                            >
                                <div className="flex size-12 items-center justify-center rounded-xl bg-primary/10">
                                    <Icon className="size-6 text-primary" />
                                </div>

                                <h3 className="mt-5 text-lg font-black">
                                    {topic.title}
                                </h3>

                                <p className="mt-3 min-h-20 text-sm leading-7 text-muted-foreground">
                                    {topic.description}
                                </p>

                                <Link
                                    href={topic.href}
                                    className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-primary transition-all hover:gap-3"
                                >
                                    {topic.link}
                                    <ArrowRight className="size-4" />
                                </Link>
                            </motion.div>
                        );
                    })}
                </div>
            </section>

            {/* Final CTA */}
            <section className="relative isolate overflow-hidden bg-primary">
                <div className="absolute -right-20 -top-32 -z-10 size-96 rounded-full bg-white/10 blur-3xl" />
                <div className="absolute -bottom-40 -left-20 -z-10 size-96 rounded-full bg-black/10 blur-3xl" />

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="mx-auto max-w-4xl px-5 py-20 text-center text-primary-foreground sm:py-24"
                >
                    <div className="mx-auto flex text-accent size-16 items-center justify-center rounded-2xl bg-white/15">
                        <Pizza className="size-9" />
                    </div>

                    <h2 className="mt-7 text-3xl font-black tracking-tight sm:text-5xl">
                        Have a Taste for
                        <br />
                        Something Delicious?
                    </h2>

                    <p className="mx-auto mt-5 max-w-xl text-sm leading-7 text-white/80 sm:text-base">
                        {"Don't"} wait around. Explore our menu and discover
                        something {"you'll"} love.
                    </p>

                    <Link
                        href="/menu"
                        className="mt-8 inline-flex items-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-sm font-black text-[#38251D] shadow-xl transition hover:-translate-y-1 hover:bg-accent/90"
                    >
                        Explore Menu
                        <ArrowRight className="size-4" />
                    </Link>
                </motion.div>
            </section>
        </main>
    );
}
