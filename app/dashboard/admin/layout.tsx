"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion } from "motion/react";

import {
    LayoutDashboard,
    Users,
    UtensilsCrossed,
    Receipt,
    Settings,
    Globe,
    Pizza,
    Flame,
    ArrowUpRight,
    Menu,
    ShieldCheck,
    LogOut,
    ShoppingBag,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";

import {
    Sheet,
    SheetContent,
    SheetHeader,
    SheetTitle,
    SheetTrigger,
} from "@/components/ui/sheet";
import { requireClientRole } from "@/lib/core/client";

const navItems = [
    {
        label: "Overview",
        href: "/dashboard/admin",
        icon: LayoutDashboard,
    },
    {
        label: "Manage Users",
        href: "/dashboard/admin/users",
        icon: Users,
    },
    {
        label: "Manage Menu",
        href: "/dashboard/admin/menu",
        icon: UtensilsCrossed,
    },
    {
        label: "All Orders",
        href: "/dashboard/admin/orders",
        icon: ShoppingBag,
    },
    {
        label: "Transactions",
        href: "/dashboard/admin/transactions",
        icon: Receipt,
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

function AdminDashboardContent({children,}: {children: ReactNode;}) {

    const pathname = usePathname();
    const router = useRouter();

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);

    const { data: session, isPending } = authClient.useSession();
    const currentUser = session?.user;

    useEffect(() => {
        if (isPending) return;

        if (!currentUser) {
            router.replace("/sign-in");
            return;
        }

        if (currentUser.role !== "admin") {
            router.replace("/dashboard");
        }
    }, [currentUser, isPending, router]);

    const checkActive = (href: string) => {
        if (href === "/dashboard/admin" || href === "/profile") {
            return pathname === href;
        }

        return pathname === href || pathname.startsWith(`${href}/`);
    };

    const currentPage =
        navItems.find((item) => checkActive(item.href))?.label ??
        (pathname === "/profile" ? "Account Settings" : "Admin Workspace");

    const handleLogout = async () => {
        try {
            setLoggingOut(true);

            await authClient.signOut();

            toast.success("Logged out successfully.");
            router.replace("/sign-in");
            router.refresh();
        } catch {
            toast.error("Unable to log out. Please try again.");
        } finally {
            setLoggingOut(false);
        }
    };

    if (
        isPending ||
        !currentUser ||
        currentUser.role !== "admin"
    ) {
        return (
            <div className="flex min-h-screen items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                    <div className="relative flex size-14 items-center justify-center">
                        <div className="absolute inset-0 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
                        <Flame className="size-6 text-primary" />
                    </div>

                    <p className="text-sm font-medium text-muted-foreground">
                        Preparing your admin workspace...
                    </p>
                </div>
            </div>
        );
    }
    if(!isPending){
        requireClientRole(session, "admin")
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
                            aria-label="Open admin navigation"
                        >
                            <Menu className="size-5" />
                        </SheetTrigger>

                        <SheetContent
                            side="left"
                            className="flex w-72.5 flex-col gap-0 overflow-hidden border-r border-border bg-card p-0 sm:w-80"
                        >
                            <SheetHeader className="sr-only">
                                <SheetTitle>PizzaHub Admin Workspace</SheetTitle>
                            </SheetHeader>

                            <div className="flex h-full flex-col overflow-y-auto">

                                {/* Logo */}
                                <div className="border-b border-border px-6 py-6">
                                    <Link
                                        href="/dashboard/admin"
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
                                                Admin Workspace
                                            </p>
                                        </div>
                                    </Link>
                                </div>

                                {/* Admin Information */}
                                <div className="border-b border-border px-6 py-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                            <ShieldCheck className="size-5" />
                                        </div>

                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-bold">
                                                {currentUser.name}
                                            </p>

                                            <p className="truncate text-xs text-muted-foreground">
                                                {currentUser.email}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-2.5 py-1">
                                        <ShieldCheck className="size-3 text-primary" />
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                                            Administrator
                                        </span>
                                    </div>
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
                                                            layoutId="admin-sidebar-active"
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

                                {/* Admin Control Promotion */}
                                <div className="px-4 pb-5">
                                    <div className="relative overflow-hidden rounded-2xl border border-primary/20 bg-linear-to-br from-primary/15 via-primary/5 to-accent/10 p-4">
                                        <div className="absolute -right-5 -top-5 size-20 rounded-full bg-primary/10 blur-2xl" />

                                        <div className="relative">
                                            <div className="mb-3 flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/20">
                                                <Flame className="size-5" />
                                            </div>

                                            <h3 className="text-sm font-bold">
                                                Platform Control Center
                                            </h3>

                                            <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                                                Keep PizzaHub running smoothly. Review
                                                submissions, manage users, and monitor
                                                platform activity.
                                            </p>

                                            <Link
                                                href="/dashboard/admin"
                                                onClick={() => setDrawerOpen(false)}
                                                className="mt-4 flex items-center justify-between rounded-lg bg-primary px-3 py-2.5 text-xs font-bold text-primary-foreground shadow-md shadow-primary/20 transition-all hover:brightness-110"
                                            >
                                                Go to Overview
                                                <ArrowUpRight className="size-4" />
                                            </Link>
                                        </div>
                                    </div>
                                </div>

                                {/* Sidebar Footer */}
                                <div className="border-t border-border px-4 py-4">
                                    <button
                                        type="button"
                                        onClick={handleLogout}
                                        disabled={loggingOut}
                                        className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
                                    >
                                        <LogOut className="size-5 shrink-0" />
                                        {loggingOut ? "Logging out..." : "Log Out"}
                                    </button>

                                    <p className="mt-3 text-center text-[10px] font-medium text-muted-foreground">
                                        PizzaHub Admin Workspace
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
                                Admin
                            </span>
                        </div>

                        <p className="hidden text-xs text-muted-foreground sm:block">
                            Manage your platform and keep everything running smoothly.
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
                            Admin Workspace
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

export default function AdminDashboardLayout({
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
            <AdminDashboardContent>
                {children}
            </AdminDashboardContent>
        </Suspense>
    );
}
