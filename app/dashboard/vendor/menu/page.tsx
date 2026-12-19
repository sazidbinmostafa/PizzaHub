
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Flame,
  ImageOff,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShoppingBag,
  Trash2,
  UtensilsCrossed,
  X,
  XCircle,
  Power,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const categories = [
  "Pizza",
  "Appetizer",
  "Sides",
  "Dessert",
  "Beverages",
  "Other",
];

type MenuStatus = "pending" | "approved" | "rejected" | "inactive";
type StatusFilter = "all" | MenuStatus;

interface MenuItem {
  _id: string;
  vendorId: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  image: string;
  status: MenuStatus;
  createdAt?: string;
}

function getStatusStyle(status: string) {
  switch (status) {
    case "approved":
      return {
        label: "Approved",
        className:
          "border-emerald-500/20 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
        icon: CheckCircle2,
      };

    case "rejected":
      return {
        label: "Rejected",
        className:
          "border-destructive/20 bg-destructive/10 text-destructive",
        icon: XCircle,
      };

    case "inactive":
      return {
        label: "Inactive",
        className:
          "border-muted-foreground/20 bg-muted text-muted-foreground",
        icon: Power,
      };

    default:
      return {
        label: "Pending",
        className:
          "border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400",
        icon: Clock3,
      };
  }
}

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(price);
}

function formatDate(date?: string) {
  if (!date) return "Date unavailable";

  // Supports dates already stored as MM-DD-YYYY.
  if (/^\d{2}-\d{2}-\d{4}$/.test(date)) {
    return date;
  }

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return date;
  }

  return parsedDate.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeMenuItems(result: unknown): MenuItem[] {
  let items: unknown[] = [];

  if (Array.isArray(result)) {
    items = result;
  } else if (isRecord(result)) {
    if (Array.isArray(result.data)) {
      items = result.data;
    } else if (Array.isArray(result.menuItems)) {
      items = result.menuItems;
    } else if (isRecord(result.data) && Array.isArray(result.data.menuItems)) {
      items = result.data.menuItems;
    }
  }

  return items
    .filter(isRecord)
    .map((item) => ({
      _id: String(item._id ?? ""),
      vendorId: String(item.vendorId ?? ""),
      itemName: String(item.itemName ?? ""),
      category: String(item.category ?? ""),
      description: String(item.description ?? ""),
      price: Number(item.price ?? 0),
      location: String(item.location ?? ""),
      image: String(item.image ?? ""),
      status: (
        ["pending", "approved", "rejected", "inactive"].includes(
          String(item.status)
        )
          ? item.status
          : "pending"
      ) as MenuStatus,
      createdAt: item.createdAt ? String(item.createdAt) : undefined,
    }))
    .filter((item) => item._id);
}

export default function VendorMenuPage() {
  const { data: session, isPending } = authClient.useSession();
  const vendorId = session?.user?.id;

  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState("");

  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [deletingItemName, setDeletingItemName] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Fetch every menu item belonging to this vendor.
  const fetchMenuItems = useCallback(async () => {
    if (!vendorId || !API_URL) return;

    try {
      setRefreshing(true);
      setLoadError("");

      const response = await fetch(`${API_URL}/vendor/menu-items?vendorId=${encodeURIComponent(vendorId)}`);

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        const responseText = await response.text();
        console.error("Menu API response:", responseText);

        throw new Error(
          `Menu API returned an unexpected response (${response.status}).`
        );
      }

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to load menu items.");
      }

      setItems(normalizeMenuItems(result));
    } catch (error) {
      console.error("Fetch vendor menu:", error);

      setLoadError(
        error instanceof Error
          ? error.message
          : "Could not load your menu items."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [vendorId]);

  // Initial menu loading.
  useEffect(() => {
    if (isPending || !vendorId || !API_URL) return;

    // Defer the initial state updates until after the effect.
    Promise.resolve().then(() => {
      void fetchMenuItems();
    });
  }, [isPending, vendorId, fetchMenuItems]);

  // Activate / deactivate a menu item.
  const handleStatusChange = async (item: MenuItem) => {
    if (!vendorId || !API_URL) return;

    const newStatus: MenuStatus =
      item.status === "approved" ? "inactive" : "approved";

    const actionText =
      newStatus === "inactive" ? "deactivate" : "activate";

    try {
      setUpdatingId(item._id);

      const response = await fetch(`${API_URL}/vendor/menu-items/${encodeURIComponent(item._id)}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            vendorId,
            status: newStatus,
          }),
        }
      );

      const contentType = response.headers.get("content-type");

      const result = contentType?.includes("application/json")
        ? await response.json()
        : {};

      if (!response.ok) {
        throw new Error(
          result.message || `Failed to ${actionText} menu item.`
        );
      }

      setItems((current) =>
        current.map((entry) =>
          entry._id === item._id
            ? { ...entry, status: newStatus }
            : entry
        )
      );

      toast.success(
        newStatus === "inactive"
          ? "Menu item deactivated successfully."
          : "Menu item activated successfully."
      );
    } catch (error) {
      console.error("Update menu item status:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : `Could not ${actionText} menu item.`
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete menu item.
  const handleDelete = async () => {

    try {
      const response = await fetch(`${API_URL}/vendor/menu-items/${encodeURIComponent(deletingId as string)}?vendorId=${encodeURIComponent(vendorId as string)}`,
        {
          method: "DELETE",
        }
      );
      console.log()

      const contentType = response.headers.get("content-type");

      const result = contentType?.includes("application/json")
        ? await response.json()
        : {};

      if (!response.ok) {
        throw new Error(result.message || "Failed to delete menu item.");
      }

      setItems((current) =>
        current.filter((entry) => entry._id !== deletingId)
      );

      toast.success("Menu item deleted successfully.");
    } catch (error) {
      console.error("Delete menu item:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Could not delete menu item."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Search and filters.
  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();

    return items.filter((item) => {
      const matchesSearch =
        !query ||
        item.itemName.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query);

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [items, search, categoryFilter, statusFilter]);

  // Status counts.
  const counts = useMemo(
    () => ({
      all: items.length,
      approved: items.filter((item) => item.status === "approved").length,
      pending: items.filter((item) => item.status === "pending").length,
      rejected: items.filter((item) => item.status === "rejected").length,
      inactive: items.filter((item) => item.status === "inactive").length,
    }),
    [items]
  );

  const statCards = [
    {
      label: "Total Items",
      value: counts.all,
      icon: UtensilsCrossed,
      style: "bg-primary/10 text-primary",
    },
    {
      label: "Approved",
      value: counts.approved,
      icon: CheckCircle2,
      style: "bg-emerald-500/10 text-emerald-600",
    },
    {
      label: "Pending",
      value: counts.pending,
      icon: Clock3,
      style: "bg-amber-500/10 text-amber-600",
    },
    {
      label: "Rejected",
      value: counts.rejected,
      icon: XCircle,
      style: "bg-destructive/10 text-destructive",
    },
    {
      label: "Inactive",
      value: counts.inactive,
      icon: Power,
      style: "bg-muted text-muted-foreground",
    },
  ];

  if (isPending) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <Loader2 className="size-9 animate-spin text-primary" />
        <p className="text-sm text-muted-foreground">
          Loading your workspace...
        </p>
      </div>
    );
  }

  if (!vendorId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <ShoppingBag className="size-8" />
        </div>

        <h1 className="text-2xl font-black">Sign In Required</h1>

        <p className="max-w-sm text-sm text-muted-foreground">
          Please sign in to manage your restaurant menu.
        </p>

        <Link
          href="/sign-in"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        >
          Sign In
        </Link>
      </div>
    );
  }

  if (!API_URL) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
        <AlertCircle className="mb-5 size-12 text-destructive" />

        <h1 className="text-2xl font-black">
          API URL Not Configured
        </h1>

        <p className="mt-3 text-sm text-muted-foreground">
          Set NEXT_PUBLIC_API_URL in your environment and restart the development server.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">

      {/* Heading */}
      <div className="space-y-5">
        <Link
          href="/dashboard/vendor"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </Link>

        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
              <Flame className="size-3.5" />
              VENDOR WORKSPACE
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Menu <span className="text-primary">Management</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Manage your restaurant menu, control item availability, and
              track your approval status.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => void fetchMenuItems()}
              disabled={refreshing}
              className="h-12 rounded-xl px-4"
            >
              <RefreshCw
                className={`mr-2 size-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh Menu
            </Button>

            <Link
              href="/dashboard/vendor/menu/add"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-colors hover:bg-primary/90"
            >
              <Plus className="mr-2 size-4" />
              Add Menu Item
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Overview */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className="rounded-2xl border border-border bg-card p-4 shadow-sm sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className={`flex size-10 items-center justify-center rounded-xl ${stat.style}`}
                >
                  <Icon className="size-5" />
                </div>

                <span className="text-2xl font-black tabular-nums sm:text-3xl">
                  {stat.value}
                </span>
              </div>

              <p className="mt-3 text-xs font-semibold text-muted-foreground sm:text-sm">
                {stat.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Menu list */}
      <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
        <div className="border-b border-border p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
            <div>
              <h2 className="text-lg font-bold">Your Menu Items</h2>

              <p className="mt-1 text-xs text-muted-foreground">
                {filteredItems.length} of {items.length} items displayed
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-3 lg:w-[min(100%,680px)]">
              <div className="relative sm:col-span-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search menu..."
                  className="h-11 rounded-xl bg-background pl-9"
                />
              </div>

              <select
                value={categoryFilter}
                onChange={(event) => setCategoryFilter(event.target.value)}
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by category"
              >
                <option value="all">All Categories</option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(event) =>
                  setStatusFilter(event.target.value as StatusFilter)
                }
                className="h-11 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
                aria-label="Filter by status"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="inactive">Inactive</option>
              </select>
            </div>
          </div>

          {/* Status filter buttons */}
          <div className="mt-4 flex flex-wrap gap-2">
            {(
              [
                ["all", "All", counts.all],
                ["approved", "Approved", counts.approved],
                ["pending", "Pending", counts.pending],
                ["rejected", "Rejected", counts.rejected],
                ["inactive", "Inactive", counts.inactive],
              ] as [StatusFilter, string, number][]
            ).map(([value, label, count]) => (
              <button
                key={value}
                type="button"
                onClick={() => setStatusFilter(value)}
                className={`rounded-full border px-3 py-1.5 text-xs font-bold transition-colors ${statusFilter === value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-muted-foreground hover:border-primary/40 hover:text-primary"
                  }`}
              >
                {label}
                <span className="ml-1 opacity-75">{count}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading ? (
          <div key={vendorId} className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 sm:p-6">
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="aspect-16/10 animate-pulse bg-muted" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="aspect-16/10 animate-pulse bg-muted" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="aspect-16/10 animate-pulse bg-muted" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="aspect-16/10 animate-pulse bg-muted" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="aspect-16/10 animate-pulse bg-muted" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
            <div className="overflow-hidden rounded-2xl border border-border">
              <div className="aspect-16/10 animate-pulse bg-muted" />

              <div className="space-y-3 p-4">
                <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
                <div className="h-3 w-full animate-pulse rounded bg-muted" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
              </div>
            </div>
            
          </div>
        ) : loadError ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <AlertCircle className="size-7" />
            </div>

            <h3 className="font-bold">Unable to Load Menu</h3>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              {loadError}
            </p>

            <Button
              onClick={() => void fetchMenuItems()}
              disabled={refreshing}
              className="mt-5 rounded-xl"
            >
              <RefreshCw
                className={`mr-2 size-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Try Again
            </Button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
            <div className="mb-5 flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
              <ShoppingBag className="size-10" />
            </div>

            <h3 className="text-xl font-black">Your Menu Is Empty</h3>

            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">
              You haven&apos;t added any menu items yet. Add your first
              delicious creation and start building your restaurant menu.
            </p>

            <Link
              href="/dashboard/vendor/menu/add"
              className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
            >
              <Plus className="mr-2 size-4" />
              Add Your First Item
            </Link>
          </div>
        ) : filteredItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-5 py-14 text-center">
            <Search className="mb-4 size-9 text-muted-foreground" />

            <h3 className="font-bold">No Matching Menu Items</h3>

            <p className="mt-1 text-sm text-muted-foreground">
              Try changing your search or filters.
            </p>

            <Button
              variant="outline"
              onClick={() => {
                setSearch("");
                setCategoryFilter("all");
                setStatusFilter("all");
              }}
              className="mt-4 rounded-xl"
            >
              <X className="mr-2 size-4" />
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6 xl:grid-cols-3">
            {filteredItems.map((item) => {
              const status = getStatusStyle(item.status);
              const StatusIcon = status.icon;

              const isUpdating = updatingId === item._id;
              const isDeleting = deletingId === item._id;

              return (
                <div key={item._id}>
                  <article
                    key={item._id}
                    className="group overflow-hidden rounded-2xl border border-border bg-background transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5"
                  >
                    {/* Image */}
                    <div className="relative aspect-16/10 overflow-hidden bg-muted">
                      {item.image ? (
                        <Image
                          src={item.image}
                          alt={item.itemName}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                          className={`object-cover transition-transform duration-500 group-hover:scale-105 ${item.status === "inactive" ? "opacity-60" : ""
                            }`}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-10" />
                        </div>
                      )}

                      <div className="absolute left-3 top-3">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${status.className}`}
                        >
                          <StatusIcon className="size-3.5" />
                          {status.label}
                        </span>
                      </div>

                      <div className="absolute right-3 top-3 rounded-full bg-black/65 px-3 py-1.5 text-sm font-black text-white backdrop-blur-sm">
                        {formatPrice(Number(item.price) || 0)}
                      </div>
                    </div>

                    {/* Details */}
                    <div className="space-y-4 p-4">
                      <div>
                        <p className="text-[11px] font-bold uppercase tracking-wider text-primary">
                          {item.category || "Uncategorized"}
                        </p>

                        <h3 className="mt-1 line-clamp-1 text-base font-black">
                          {item.itemName}
                        </h3>
                      </div>

                      <p className="line-clamp-2 min-h-10 text-xs leading-relaxed text-muted-foreground">
                        {item.description || "No description provided."}
                      </p>

                      {/* Availability information */}
                      {item.status === "inactive" && (
                        <div className="flex items-center gap-2 rounded-lg bg-muted px-3 py-2 text-xs font-medium text-muted-foreground">
                          <Power className="size-3.5" />
                          This item is currently unavailable to customers.
                        </div>
                      )}

                      {item.status === "pending" && (
                        <div className="flex items-center gap-2 rounded-lg bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-600 dark:text-amber-400">
                          <Clock3 className="size-3.5" />
                          Waiting for admin approval.
                        </div>
                      )}

                      {item.status === "rejected" && (
                        <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                          <XCircle className="size-3.5" />
                          This submission was rejected by admin.
                        </div>
                      )}

                      {/* Date and actions */}
                      <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                        <span className="text-[11px] text-muted-foreground">
                          Added On: {formatDate(item.createdAt)}
                        </span>

                        <div className="flex shrink-0 items-center gap-2">
                          <Link
                            href={`/dashboard/vendor/menu/${item._id}/edit`}
                            className="inline-flex h-9 items-center justify-center rounded-lg border border-input bg-background px-3 text-xs font-medium transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                          >
                            <Pencil className="mr-1.5 size-3.5" />
                            Edit
                          </Link>

                          <Button
                            type="button"
                            size="icon"
                            variant="outline"
                            disabled={isDeleting}
                            onClick={() => {
                              void setDeletingId(item._id) 
                              void setDeletingItemName(item.itemName)
                            }}
                            aria-label={`Delete ${item.itemName}`}
                            className="size-9 rounded-lg text-destructive hover:border-destructive/40 hover:bg-destructive/10 hover:text-destructive"
                          >
                            {isDeleting ? (
                              <Loader2 className="size-4 animate-spin" />
                            ) : (
                              <Trash2 className="size-4" />
                            )}
                          </Button>
                        </div>
                      </div>

                      {/* Vendor availability controls */}
                      {(item.status === "approved" ||
                        item.status === "inactive") && (
                          <Button
                            type="button"
                            variant={
                              item.status === "approved" ? "outline" : "default"
                            }
                            disabled={isUpdating || isDeleting}
                            onClick={() => void handleStatusChange(item)}
                            className={`h-10 w-full rounded-xl font-bold ${item.status === "approved"
                              ? "border-amber-500/30 text-amber-600 hover:bg-amber-500/10 hover:text-amber-600"
                              : "bg-emerald-600 text-white hover:bg-emerald-700"
                              }`}
                          >
                            {isUpdating ? (
                              <>
                                <Loader2 className="mr-2 size-4 animate-spin" />
                                Updating...
                              </>
                            ) : item.status === "approved" ? (
                              <>
                                <Power className="mr-2 size-4" />
                                Deactivate Item
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="mr-2 size-4" />
                                Activate Item
                              </>
                            )}
                          </Button>
                        )}
                    </div>
                  </article>
                  <AlertDialog
                    open={!!deletingId}
                    onOpenChange={(open) => !open && setDeletingId(null)}
                  >
                    <AlertDialogContent className="rounded-2xl">
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete Menu Item?</AlertDialogTitle>
                        <AlertDialogDescription>
                          Are you sure you want to delete{" "}
                          <strong className="text-foreground">{deletingItemName}</strong>?
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>

                      <AlertDialogFooter>
                        <AlertDialogCancel className="rounded-xl">
                          Cancel
                        </AlertDialogCancel>

                        <AlertDialogAction
                          onClick={() => {
                            if (deletingId) void handleDelete();
                            setDeletingId(null);
                          }}
                          className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
