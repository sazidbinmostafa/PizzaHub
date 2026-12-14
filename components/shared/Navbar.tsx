
"use client";

import { useState } from "react";
import Link from "next/link";
import { redirect, usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
    ChevronDown,
    LayoutDashboard,
    LogOut,
    Menu,
    Pizza,
    Settings,
    UserRound,
    X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import Image from "next/image";
import ThemeToggler from "./ThemeToggler";

type NavbarUser = {
    name: string;
    email: string;
    image?: string;
};

const currentUser: NavbarUser | null = null;

function Navbar() {
    const pathname = usePathname();
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const isLoggedIn = !!currentUser;

    const navLinks = [
        { label: "Home", href: "/" },
        { label: "Browse Menu", href: "/menu" },
    ];

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const closeMobileMenu = () => setMobileMenuOpen(false);

    const handleLogout = () => {

        closeMobileMenu();
    };

    return (
        <header className="sticky top-0 z-50 border-b border-border/60 bg-background/85 backdrop-blur-xl">
            <nav className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:px-8">

                {/* Logo */}
                <Link
                    href="/"
                    onClick={closeMobileMenu}
                    className="group flex items-center gap-2.5"
                >
                    <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/20 transition-transform duration-300 group-hover:rotate-12">
                        <Pizza className="size-6" />
                    </span>

                    <span className="text-2xl font-extrabold tracking-tight">
                        Pizza<span className="text-primary">Hub</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-2 lg:flex">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={`rounded-full px-4 py-2 text-sm font-medium transition-colors ${isActive(link.href)
                                ? "bg-primary/10 text-primary"
                                : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                }`}
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* Desktop Authentication and Theme Toggler */}
                <div className="flex items-center gap-3">
                    <div className="hidden lg:flex"><ThemeToggler /></div>
                    <div className="hidden items-center gap-3 lg:flex">
                        {!isLoggedIn ? (
                            <>
                                <Link
                                    href="/sign-in"
                                    className="rounded-full px-4 py-2 text-sm font-semibold transition-colors hover:bg-muted"
                                >
                                    Sign In
                                </Link>

                                <Link
                                    href="/register"
                                    className="rounded-full bg-primary px-6 py-2.5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:-translate-y-0.5 hover:shadow-lg"
                                >
                                    Register
                                </Link>
                            </>
                        ) : (
                            <DropdownMenu>
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            className="flex h-auto items-center gap-2 rounded-full px-2 py-1.5"
                                        />
                                    }
                                >
                                    {currentUser.image ? (
                                        <Image
                                            width={36}
                                            height={36}
                                            src={currentUser.image}
                                            alt={currentUser.name}
                                            className="size-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <UserRound className="size-5" />
                                        </span>
                                    )}

                                    <span className="max-w-28 truncate text-sm font-semibold">
                                        {currentUser.name}
                                    </span>

                                    <ChevronDown className="size-4 text-muted-foreground" />
                                </DropdownMenuTrigger>

                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuLabel>
                                        <p className="font-semibold">
                                            {currentUser.name}
                                        </p>
                                        <p className="text-xs font-normal text-muted-foreground">
                                            {currentUser.email}
                                        </p>
                                    </DropdownMenuLabel>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem onClick={() => { redirect("/dashboard") }}
                                    >
                                        <LayoutDashboard className="mr-2 size-4" />
                                        Dashboard
                                    </DropdownMenuItem>

                                    <DropdownMenuItem onClick={() => { redirect("/profile") }}>
                                        <Settings className="mr-2 size-4" />
                                        Profile Settings
                                    </DropdownMenuItem>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="text-destructive focus:text-destructive"
                                    >
                                        <LogOut className="mr-2 size-4" />
                                        Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                {/* Mobile Menu Button and Theme Toggler */}
                <div className="lg:hidden flex items-center gap-3">
                    <ThemeToggler />
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
                        onClick={() => setMobileMenuOpen((prev) => !prev)}
                    >
                        {mobileMenuOpen ? (
                            <X className="size-5" />
                        ) : (
                            <Menu className="size-5" />
                        )}
                    </Button>
                </div>
            </nav>

            {/* Mobile Navigation */}
            <AnimatePresence>
                {mobileMenuOpen && (
                    <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.25 }}
                        className="overflow-hidden border-t border-border/60 bg-background lg:hidden"
                    >
                        <div className="mx-auto max-w-7xl space-y-2 px-5 py-5 md:px-8">
                            {navLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    onClick={closeMobileMenu}
                                    className={`block rounded-xl px-4 py-3 text-sm font-medium transition-colors ${isActive(link.href)
                                        ? "bg-primary/10 text-primary"
                                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                        }`}
                                >
                                    {link.label}
                                </Link>
                            ))}

                            {!isLoggedIn ? (
                                <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-4">
                                    <Link
                                        href="/sign-in"
                                        onClick={closeMobileMenu}
                                        className="rounded-full border border-border px-4 py-2.5 text-center text-sm font-semibold transition-colors hover:bg-muted"
                                    >
                                        Sign In
                                    </Link>

                                    <Link
                                        href="/sign-up"
                                        onClick={closeMobileMenu}
                                        className="rounded-full bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground"
                                    >
                                        Sign Up
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-2 border-t border-border/60 pt-4">
                                    <div className="flex items-center gap-3 px-3 py-2">
                                        {currentUser.image ? (
                                            <Image
                                                width={40}
                                                height={40}
                                                src={currentUser.image}
                                                alt={currentUser.name}
                                                className="size-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                <UserRound className="size-5" />
                                            </span>
                                        )}

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {currentUser.name}
                                            </p>
                                            <p className="truncate text-xs text-muted-foreground">
                                                {currentUser.email}
                                            </p>
                                        </div>
                                    </div>

                                    <Link
                                        href="/dashboard"
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-muted"
                                    >
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>

                                    <Link
                                        href="/profile"
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-muted"
                                    >
                                        <Settings className="size-4" />
                                        Profile Settings
                                    </Link>

                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-destructive hover:bg-destructive/10"
                                    >
                                        <LogOut className="size-4" />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    );
}

export default Navbar;
