
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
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
import Image from "next/image";

import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { authClient } from "@/lib/auth-client";
import ThemeToggler from "./ThemeToggler";
import { toast } from "sonner";

function Navbar() {
    const pathname = usePathname();
    const router = useRouter();

    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    // Better Auth session
    const { data: session, isPending } = authClient.useSession();

    const user = session?.user;
    const dashboardURL = user?.role === "vendor" ? "/dashboard/vendor" : user?.role === "customer" ? "/dashboard/customer" : "/dashboard/admin";

    const navLinks = [
        { label: "Home", href: "/" },
        { label: "Browse Menu", href: "/menu" },
        { label: "About Us", href: "/about" },
    ];

    const isActive = (href: string) => {
        if (href === "/") return pathname === "/";
        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const closeMobileMenu = () => setMobileMenuOpen(false);

    const handleLogout = async () => {
        try {
            const { error } = await authClient.signOut();

            if (error) {
                toast.error(error.message || "Logout Failed!");
                return;
            }
            toast.success("Successfully Logged Out")
            closeMobileMenu();
            router.push("/");
            router.refresh();
        } catch (error) {
            toast.error("Logout Failed! Try Again Later")
            console.error("Logout failed:", error);
        }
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
                    <div className="hidden lg:flex">
                        <ThemeToggler />
                    </div>

                    <div className="hidden items-center gap-3 lg:flex">
                        {isPending ? null : !user ? (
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
                                {/* Dropdown Trigger */}
                                <DropdownMenuTrigger
                                    render={
                                        <Button
                                            variant="ghost"
                                            className="flex h-auto items-center gap-2 rounded-full px-2 py-1.5 bg-primary/5 backdrop-blur-3xl"
                                        />
                                    }
                                >
                                    {user.image ? (
                                        <Image
                                            width={36}
                                            height={36}
                                            src={user.image}
                                            alt={user.name}
                                            className="size-9 rounded-full object-cover"
                                        />
                                    ) : (
                                        <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <UserRound className="size-5" />
                                        </span>
                                    )}

                                    <span className="max-w-28 truncate text-sm font-semibold">
                                        {user.name}
                                    </span>

                                    <ChevronDown className="size-4 text-muted-foreground" />
                                </DropdownMenuTrigger>

                                {/* Dropdown Content */}
                                <DropdownMenuContent align="end" className="w-56">
                                    <DropdownMenuGroup>
                                        <DropdownMenuLabel className="flex items-center gap-2">
                                            {user.image ? (
                                                <Image
                                                    width={36}
                                                    height={36}
                                                    src={user.image}
                                                    alt={user.name}
                                                    className="size-9 rounded-full object-cover"
                                                />
                                            ) : (
                                                <span className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                    <UserRound className="size-5" />
                                                </span>
                                            )}
                                            <div>
                                                <p className="font-semibold">
                                                    {user.name}
                                                </p>

                                                <p className="text-xs font-normal text-muted-foreground">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </DropdownMenuLabel>
                                    </DropdownMenuGroup>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuGroup>
                                        <DropdownMenuItem className="cursor-pointer" onClick={() => router.push(dashboardURL)}>
                                            <LayoutDashboard className="mr-2 size-4" />Dashboard
                                        </DropdownMenuItem>

                                        <DropdownMenuItem className="cursor-pointer" onClick={() => router.push("/profile")}>
                                            <Settings className="mr-2 size-4" />Profile Settings
                                        </DropdownMenuItem>
                                    </DropdownMenuGroup>

                                    <DropdownMenuSeparator />

                                    <DropdownMenuItem
                                        onClick={handleLogout}
                                        className="text-destructive focus:text-destructive cursor-pointer"
                                    >
                                        <LogOut className="mr-2 size-4" />Logout
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        )}
                    </div>
                </div>

                {/* Mobile Menu Button and Theme Toggler */}
                <div className="flex items-center gap-3 lg:hidden">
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

                            {/* Mobile Links */}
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

                            {/* Mobile Authentication */}
                            {isPending ? null : !user ? (
                                <div className="grid grid-cols-2 gap-3 border-t border-border/60 pt-4">
                                    <Link
                                        href="/sign-in"
                                        onClick={closeMobileMenu}
                                        className="rounded-full border border-border px-4 py-2.5 text-center text-sm font-semibold transition-colors hover:bg-muted"
                                    >
                                        Sign In
                                    </Link>

                                    <Link
                                        href="/register"
                                        onClick={closeMobileMenu}
                                        className="rounded-full bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground"
                                    >
                                        Register
                                    </Link>
                                </div>
                            ) : (
                                <div className="space-y-2 border-t border-border/60 pt-4">

                                    {/* User Information */}
                                    <div className="flex items-center gap-3 px-3 py-2">
                                        {user.image ? (
                                            <Image
                                                width={40}
                                                height={40}
                                                src={user.image}
                                                alt={user.name}
                                                className="size-10 rounded-full object-cover"
                                            />
                                        ) : (
                                            <span className="flex size-10 items-center justify-center rounded-full bg-primary/10 text-primary">
                                                <UserRound className="size-5" />
                                            </span>
                                        )}

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold">
                                                {user.name}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {user.email}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Dashboard */}
                                    <Link
                                        href={dashboardURL}
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-muted"
                                    >
                                        <LayoutDashboard className="size-4" />
                                        Dashboard
                                    </Link>

                                    {/* Profile */}
                                    <Link
                                        href="/profile"
                                        onClick={closeMobileMenu}
                                        className="flex items-center gap-3 rounded-xl px-4 py-3 text-sm hover:bg-muted"
                                    >
                                        <Settings className="size-4" />
                                        Profile Settings
                                    </Link>

                                    {/* Logout */}
                                    <button
                                        onClick={handleLogout}
                                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm text-destructive hover:bg-destructive/10"
                                    >
                                        <LogOut className="size-4" />Logout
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
