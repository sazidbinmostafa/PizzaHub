
"use client";

import { Suspense, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import {
    LayoutDashboard,
    UtensilsCrossed,
    ShoppingBag,
    Crown,
    Settings,
    Globe,
    Pizza,
    Flame,
    ArrowUpRight,
    Menu,
    Store,
} from "lucide-react";

import { cn } from "@/lib/utils";

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { requireClientRole } from "@/lib/core/client";
import { authClient } from "@/lib/auth-client";

const navItems = [
    {
        label: "Overview",
        href: "/dashboard/vendor",
        icon: LayoutDashboard,
    },
    {
        label: "Restaurant Profile",
        href: "/dashboard/vendor/restaurant",
        icon: Store,
    },
    {
        label: "Menu Management",
        href: "/dashboard/vendor/menu",
        icon: UtensilsCrossed,
    },
    {
        label: "Customer Orders",
        href: "/dashboard/vendor/orders",
        icon: ShoppingBag,
    },
    {
        label: "Subscription",
        href: "/dashboard/vendor/subscription",
        icon: Crown,
    },
];

const generalItems = [
    {
        label: "Account Settings",
        href: "/profile",
        icon: Settings,
    },
    {
        label: "Main Website",
        href: "/",
        icon: Globe,
    },
];

function VendorDashboardContent({
    children,
}: {
    children: ReactNode;
}) {
    const pathname = usePathname();
    const [drawerOpen, setDrawerOpen] = useState(false);
    const { data: session, isPending } = authClient.useSession();

    const checkActive = (href: string) => {
        if (href === "/dashboard/vendor") {
            return pathname === href;
        }

        if (href === "/profile") {
            return pathname === href;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const currentPage =
        navItems.find((item) => checkActive(item.href))?.label ??
        (pathname === "/profile" ? "Account Settings" : "Vendor Workspace");

    if (!isPending) {
        requireClientRole(session, "vendor")
    }

    return (
        <div className="min-h-screen bg-background">

            {/* Dashboard Header */}
            <header className="sticky top-18 z-40 flex h-18 items-center justify-between border-b border-border bg-background/90 px-4 backdrop-blur-xl sm:px-6 lg:px-8">

                <div className="flex min-w-0 items-center gap-3">

                    {/* Sidebar Drawer */}
                    <Sheet open={drawerOpen} onOpenChange={setDrawerOpen}>
                        <SheetTrigger
                            className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-border bg-card transition-colors hover:bg-muted"
                            aria-label="Open dashboard navigation"
                        >
                            <Menu className="size-5" />
                        </SheetTrigger>

                        <SheetContent
                            side="left"
                            className="flex w-72.5 flex-col gap-0 overflow-hidden border-r border-border bg-card p-0 sm:w-80"
                        >
                            <SheetHeader className="sr-only">
                                <SheetTitle>PizzaHub Vendor Workspace</SheetTitle>
                            </SheetHeader>

                            <div className="flex h-full flex-col overflow-y-auto">

                                {/* Logo */}
                                <div className="border-b border-border px-6 py-6">
                                    <Link
                                        href="/dashboard/vendor"
                                        onClick={() => setDrawerOpen(false)}
                                        className="flex items-center gap-3"
                                    >
                                        <div className="flex size-11 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                                            <Pizza className="size-6" />
                                        </div>

                                        <div>
                                            <h2 className="text-xl font-black tracking-tight">
                                                PizzaHub
                                            </h2>
                                            <p className="text-xs font-medium text-muted-foreground">
                                                Vendor Workspace
                                            </p>
                                        </div>
                                    </Link>
                                </div>

                                {/* Main Navigation */}
                                <div className="flex-1 px-4 py-6">
                                    <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                        Workspace
                                    </p>

                                    <nav className="space-y-1.5">
                                        {navItems.map((item) => {
                                            const active = checkActive(item.href);
                                            const Icon = item.icon;

                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => setDrawerOpen(false)}
                                                    aria-current={active ? "page" : undefined}
                                                    className={cn(
                                                        "relative flex items-center gap-3 overflow-hidden rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                                                        active
                                                            ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    )}
                                                >
                                                    {active && (
                                                        <motion.span
                                                            layoutId="vendor-sidebar-active"
                                                            className="absolute inset-0 rounded-xl bg-primary"
                                                            transition={{
                                                                type: "spring",
                                                                stiffness: 350,
                                                                damping: 30,
                                                            }}
                                                        />
                                                    )}

                                                    <Icon className="relative z-10 size-5 shrink-0" />

                                                    <span className="relative z-10">
                                                        {item.label}
                                                    </span>

                                                    {active && (
                                                        <span className="relative z-10 ml-auto size-1.5 rounded-full bg-white" />
                                                    )}
                                                </Link>
                                            );
                                        })}
                                    </nav>

                                    {/* General Navigation */}
                                    <div className="mb-3 mt-9 px-3">
                                        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-muted-foreground">
                                            General
                                        </p>
                                    </div>

                                    <nav className="space-y-1.5">
                                        {generalItems.map((item) => {
                                            const active = checkActive(item.href);
                                            const Icon = item.icon;

                                            return (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onClick={() => setDrawerOpen(false)}
                                                    aria-current={active ? "page" : undefined}
                                                    className={cn(
                                                        "flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-colors",
                                                        active
                                                            ? "bg-primary text-primary-foreground"
                                                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                                                    )}
                                                >
                                                    <Icon className="size-5 shrink-0" />
                                                    {item.label}
                                                </Link>
                                            );
                                        })}
                                    </nav>
                                </div>

                                {/* Premium Promotion */}
                                <div className="px-4 pb-5">
                                    <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-br from-primary/15 via-primary/5 to-accent/10 p-4">
                                        <div className="absolute -right-5 -top-5 size-20 rounded-full bg-primary/10 blur-2xl" />

                                        <div className="relative">
                                            <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                                                <Flame className="size-5" />
                                            </div>

                                            <h3 className="text-sm font-bold">
                                                Unlock Premium
                                            </h3>

                                            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                                Grow your restaurant and unlock more opportunities with PizzaHub Premium.
                                            </p>

                                            <Link
                                                href="/explore-plans"
                                                onClick={() => setDrawerOpen(false)}
                                                className="mt-4 flex items-center justify-between rounded-lg bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:brightness-110"
                                            >
                                                Explore Plans
                                                <ArrowUpRight className="size-4" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                {/* Sidebar Footer */}
                                <div className="border-t border-border px-6 py-4">
                                    <p className="text-center text-[10px] font-medium text-muted-foreground">
                                        PizzaHub Vendor Workspace
                                    </p>
                                </div>
                            </div>
                        </SheetContent>
                    </Sheet>

                    {/* Page Title */}
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <h1 className="truncate text-sm font-bold sm:text-base">
                                {currentPage}
                            </h1>

                            <span className="hidden rounded-full border border-primary/20 bg-primary/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-primary sm:inline-flex">
                                Vendor
                            </span>
                        </div>

                        <p className="hidden text-xs text-muted-foreground sm:block">
                            Manage your restaurant and grow your business.
                        </p>
                    </div>
                </div>

                {/* Header Actions */}
                <div className="flex shrink-0 items-center gap-2 sm:gap-3">
                    <div className="hidden items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 sm:flex">
                        <span className="relative flex size-2">
                            <span className="absolute inline-flex size-full animate-ping rounded-full bg-green-500 opacity-50" />
                            <span className="relative inline-flex size-2 rounded-full bg-green-500" />
                        </span>

                        <span className="text-xs font-semibold text-muted-foreground">
                            Workspace Active
                        </span>
                    </div>

                    <Link
                        href="/profile"
                        aria-label="Account settings"
                        className="flex size-10 items-center justify-center rounded-xl border border-border bg-card text-muted-foreground transition-colors hover:border-primary/30 hover:bg-primary/5 hover:text-primary"
                    >
                        <Settings className="size-5" />
                    </Link>
                </div>
            </header>

            {/* Dashboard Page Content */}
            <main className="mx-auto w-full max-w-400 p-4 sm:p-6 lg:p-8">
                {children}
            </main>
        </div>
    );
}

export default function VendorDashboardLayout({
    children,
}: {
    children: ReactNode;
}) {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen bg-background">
                    <div className="h-18 border-b border-border" />
                </div>
            }
        >
            <VendorDashboardContent>
                {children}
            </VendorDashboardContent>
        </Suspense>
    );
}
