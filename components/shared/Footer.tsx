import Link from "next/link";
import { SiFacebook, SiInstagram, SiX } from '@icons-pack/react-simple-icons';
import {
    Pizza,
    MapPin,
    Mail,
    Phone,
    ArrowUpRight,
} from "lucide-react";
import CurrentYear from "./CurrentYear";
import { Suspense } from "react";

const footerLinks = {
    explore: [
        { label: "Home", href: "/" },
        { label: "Browse Menu", href: "/menu" },
        { label: "Sign In", href: "/sign-in" },
        { label: "Create Account", href: "/sign-up" },
    ],
    support: [
        { label: "About Us", href: "/about" },
        { label: "Contact Us", href: "/contact" },
        { label: "FAQs", href: "/faq" },
        { label: "Privacy Policy", href: "/privacy-policy" },
    ],
};

const contactInfo = [
    {
        icon: MapPin,
        label: "Location",
        value: "Dhaka, Bangladesh",
        href: "https://maps.google.com/?q=Dhaka+Bangladesh",
    },
    {
        icon: Mail,
        label: "Email",
        value: "hello@pizzahub.com",
        href: "mailto:hello@pizzahub.com",
    },
    {
        icon: Phone,
        label: "Phone",
        value: "+880 1234-567890",
        href: "tel:+8801234567890",
    },
];

const socialLinks = [
    {
        label: "Facebook",
        href: "https://facebook.com",
        icon: SiFacebook,
    },
    {
        label: "Instagram",
        href: "https://instagram.com",
        icon: SiInstagram,
    },
    {
        label: "X",
        href: "https://x.com",
        icon: SiX,
    },
];

function Footer() {
    return (
        <footer className="relative overflow-hidden border-t border-border bg-card">
            {/* Decorative background */}
            <div className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-primary/5 blur-3xl" />

            <div className="relative mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
                {/* Main Footer */}
                <div className="grid gap-12 pb-14 sm:grid-cols-2 lg:grid-cols-4 lg:gap-10">

                    {/* Brand */}
                    <div className="sm:col-span-2 lg:col-span-1">
                        <Link
                            href="/"
                            className="group inline-flex items-center gap-2.5"
                        >
                            <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20 transition-transform duration-300 group-hover:rotate-12">
                                <Pizza className="size-6" />
                            </span>

                            <span className="text-2xl font-extrabold tracking-tight">
                                Pizza<span className="text-primary">Hub</span>
                            </span>
                        </Link>

                        <p className="mt-5 max-w-sm text-sm leading-7 text-muted-foreground">
                            Your cravings, our passion! Discover delicious
                            pizzas from your favorite local restaurants and
                            get fresh, hot slices delivered right to your door.
                        </p>

                        {/* Social Links */}
                        <div className="mt-6 flex items-center gap-3">
                            {socialLinks.map((social) => {
                                const Icon = social.icon;

                                return (
                                    <Link
                                        key={social.label}
                                        href={social.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={social.label}
                                        className="flex size-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-all duration-300 hover:-translate-y-1 hover:border-primary hover:bg-primary hover:text-primary-foreground"
                                    >
                                        <Icon className="size-4" />
                                    </Link>
                                );
                            })}
                        </div>
                    </div>

                    {/* Explore */}
                    <div>
                        <h3 className="text-base font-bold">
                            Explore
                        </h3>

                        <ul className="mt-6 space-y-4">
                            {footerLinks.explore.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        {link.label}
                                        <ArrowUpRight className="size-3 opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Support */}
                    <div>
                        <h3 className="text-base font-bold">
                            Quick Links
                        </h3>

                        <ul className="mt-6 space-y-4">
                            {footerLinks.support.map((link) => (
                                <li key={link.href}>
                                    <Link
                                        href={link.href}
                                        className="group inline-flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-primary"
                                    >
                                        {link.label}
                                        <ArrowUpRight className="size-3 opacity-0 transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Contact */}
                    <div>
                        <h3 className="text-base font-bold">
                            Get in Touch
                        </h3>

                        <ul className="mt-6 space-y-5">
                            {contactInfo.map((contact) => {
                                const Icon = contact.icon;

                                return (
                                    <li key={contact.label}>
                                        <Link
                                            href={contact.href}
                                            target={
                                                contact.label === "Location"
                                                    ? "_blank"
                                                    : undefined
                                            }
                                            rel={
                                                contact.label === "Location"
                                                    ? "noopener noreferrer"
                                                    : undefined
                                            }
                                            className="group flex items-start gap-3"
                                        >
                                            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                                                <Icon className="size-4" />
                                            </span>

                                            <span>
                                                <span className="block text-xs text-muted-foreground">
                                                    {contact.label}
                                                </span>
                                                <span className="mt-1 block text-sm font-medium transition-colors group-hover:text-primary">
                                                    {contact.value}
                                                </span>
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </div>

                {/* Bottom Footer */}
                <div className="flex flex-col items-center justify-between gap-4 border-t border-border py-6 text-center sm:flex-row sm:text-left">
                    <p className="text-sm text-muted-foreground">
                        © <Suspense fallback={<span>2026</span>}><CurrentYear/></Suspense> PizzaHub. All rights
                        reserved.
                    </p>

                    <p className="text-sm text-muted-foreground">
                        Made with{" "}
                        <span className="text-primary">♥</span>{" "}
                        for pizza lovers.
                    </p>
                </div>
            </div>
        </footer>
    );
}


export default Footer;