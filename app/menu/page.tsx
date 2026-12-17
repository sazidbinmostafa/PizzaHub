"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownUp,
  ChevronDown,
  MapPin,
  Search,
  SlidersHorizontal,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { MenuItem } from "@/types/MenuItem";
import { MenuCard } from "@/components/Menu/MenuCard";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const categories = [
  "Pizza",
  "Burger",
  "Pasta",
  "Chicken",
  "Sandwich",
  "Appetizer",
  "Sides",
  "Dessert",
  "Beverages",
  "Other",
];

function MenuCardSkeleton() {
  return (
    <Card className="overflow-hidden rounded-2xl py-0">
      <Skeleton className="aspect-16/11 w-full rounded-none" />
      <CardContent className="space-y-4 p-5">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-6 w-1/4" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <div className="flex justify-between border-t pt-4">
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-8 w-24 rounded-full" />
        </div>
      </CardContent>
    </Card>
  );
}

export default function BrowseMenuPage() {
  const [items, setItems] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [location, setLocation] = useState("all");
  const [sort, setSort] = useState("featured");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const fetchMenuItems = useCallback(async () => {
    if (!API_URL) {
      setError("API URL is not configured. Add NEXT_PUBLIC_API_URL to your environment.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/menu-items`);
      const data = await response.json()
      setItems(data);
    } catch (err) {
      console.error("Browse Menu Error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

useEffect(() => {
  const timeoutId = setTimeout(() => {
    void fetchMenuItems();
  }, 0);

  return () => clearTimeout(timeoutId);
}, [fetchMenuItems]);

  const locations = useMemo(
    () =>
      Array.from(
        new Set(items.map((item) => item.location.trim()).filter(Boolean)),
      ).sort((a, b) => a.localeCompare(b)),
    [items],
  );

  const filteredItems = useMemo(() => {
    const query = search.trim().toLowerCase();
    const minimum = minPrice === "" ? null : Number(minPrice);
    const maximum = maxPrice === "" ? null : Number(maxPrice);

    const result = items.filter((item) => {
      const matchesSearch =
        !query ||
        item.itemName.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        (item.vendor?.businessName || "").toLowerCase().includes(query);

      const matchesCategory =
        category === "all" || item.category.toLowerCase() === category.toLowerCase();
      const matchesLocation = location === "all" || item.location === location;
      const matchesMinimum = minimum === null || item.price >= minimum;
      const matchesMaximum = maximum === null || item.price <= maximum;

      return (
        matchesSearch &&
        matchesCategory &&
        matchesLocation &&
        matchesMinimum &&
        matchesMaximum
      );
    });

    if (sort === "price-low") result.sort((a, b) => a.price - b.price);
    if (sort === "price-high") result.sort((a, b) => b.price - a.price);
    if (sort === "name") result.sort((a, b) => a.itemName.localeCompare(b.itemName));

    return result;
  }, [items, search, category, location, sort, minPrice, maxPrice]);

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setLocation("all");
    setSort("featured");
    setMinPrice("");
    setMaxPrice("");
  };

  const hasFilters =
    Boolean(search) ||
    category !== "all" ||
    location !== "all" ||
    sort !== "featured" ||
    minPrice !== "" ||
    maxPrice !== "";

  return (
    <main className="min-h-screen bg-background">
      <section className="relative isolate overflow-hidden border-b bg-linear-to-br from-orange-500/10 via-background to-red-500/10">
        <div className="pointer-events-none absolute -right-24 -top-28 -z-10 size-80 rounded-full bg-orange-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 -z-10 size-80 rounded-full bg-red-500/10 blur-3xl" />
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="outline" className="mb-5 rounded-full border-primary/30 px-4 py-1.5 text-primary">
              <UtensilsCrossed className="mr-2 size-3.5" />
              Fresh from our partner kitchens
            </Badge>
            <h1 className="text-4xl font-black tracking-tight sm:text-5xl">
              Find Your Next{" "}
              <span className="bg-linear-to-r from-orange-500 to-red-600 bg-clip-text text-transparent">
                Favorite Bite
              </span>
            </h1>
            <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
              Explore delicious dishes from restaurants around you. Search,
              compare, and discover something worth sharing.
            </p>
            <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-2xl border bg-background/90 p-2 shadow-lg shadow-orange-500/5 backdrop-blur sm:flex-row">
              <div className="relative flex-1">
                <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search pizza, pasta, restaurant..."
                  className="h-12 border-0 pl-12 shadow-none focus-visible:ring-0"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch("")}
                    aria-label="Clear search"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>
              <Button
                type="button"
                className="h-12 rounded-xl px-7"
                onClick={() => document.getElementById("menu-results")?.scrollIntoView({ behavior: "smooth" })}
              >
                Explore Menu
              </Button>
            </div>
          </div>
        </div>
      </section>

      <section id="menu-results" className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-primary">
              Explore the menu
            </p>
            <h2 className="mt-2 text-2xl font-black tracking-tight sm:text-3xl">
              All Delicious Choices In One Place
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              {loading
                ? "Finding delicious options..."
                : `${filteredItems.length} ${filteredItems.length === 1 ? "item" : "items"} found`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={category} onValueChange={(value) => setCategory(value ?? "all")}>
              <SelectTrigger className="w-37.5 rounded-xl">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All categories</SelectItem>
                {categories.map((itemCategory) => (
                  <SelectItem key={itemCategory} value={itemCategory}>
                    {itemCategory}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={location} onValueChange={(value) => setLocation(value ?? "all")}>
              <SelectTrigger className="w-155px rounded-xl">
                <MapPin className="mr-1 size-4 text-muted-foreground" />
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All locations</SelectItem>
                {locations.map((itemLocation) => (
                  <SelectItem key={itemLocation} value={itemLocation}>
                    {itemLocation}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={sort} onValueChange={(value) => setSort(value ?? "featured")}>
              <SelectTrigger className="w-41.25 rounded-xl">
                <ArrowDownUp className="mr-1 size-4 text-muted-foreground" />
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="price-low">Price: Low to high</SelectItem>
                <SelectItem value="price-high">Price: High to low</SelectItem>
                <SelectItem value="name">Name: A to Z</SelectItem>
              </SelectContent>
            </Select>

            <Button
              type="button"
              variant={advancedOpen ? "secondary" : "outline"}
              className="rounded-xl"
              onClick={() => setAdvancedOpen((open) => !open)}
            >
              <SlidersHorizontal className="mr-2 size-4" />
              Filters
              <ChevronDown className={`ml-1 size-4 transition-transform ${advancedOpen ? "rotate-180" : ""}`} />
            </Button>
          </div>
        </div>

        {advancedOpen && (
          <div className="mb-7 rounded-2xl border bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold">Advanced filters</h3>
                <p className="text-sm text-muted-foreground">Narrow your choices by price range.</p>
              </div>
              {hasFilters && (
                <Button type="button" variant="ghost" size="sm" onClick={clearFilters}>
                  Clear all
                </Button>
              )}
            </div>
            <div className="grid gap-3 sm:grid-cols-2 sm:max-w-xl">
              <div className="space-y-2">
                <label htmlFor="min-price" className="text-sm font-medium">Minimum price ($)</label>
                <Input
                  id="min-price"
                  type="number"
                  min="0"
                  placeholder="e.g. 100"
                  value={minPrice}
                  onChange={(event) => setMinPrice(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="max-price" className="text-sm font-medium">Maximum price ($)</label>
                <Input
                  id="max-price"
                  type="number"
                  min="0"
                  placeholder="e.g. 1000"
                  value={maxPrice}
                  onChange={(event) => setMaxPrice(event.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {error && !loading && (
          <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
            <h3 className="text-lg font-bold">We {"couldn't"} load the menu</h3>
            <p className="mx-auto mt-2 max-w-xl text-sm text-muted-foreground">{error}</p>
            <Button className="mt-5 rounded-full" onClick={() => void fetchMenuItems()}>
              Try again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, index) => (
              <MenuCardSkeleton key={index} />
            ))}
          </div>
        ) : !error && filteredItems.length > 0 ? (
          <div className="grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item) => (
              <MenuCard key={item._id} item={item} />
            ))}
          </div>
        ) : !error ? (
          <div className="rounded-3xl border border-dashed bg-muted/20 px-5 py-16 text-center">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <UtensilsCrossed className="size-8" />
            </div>
            <h3 className="mt-5 text-xl font-bold">
              {items.length ? "No matching dishes found" : "The menu is getting ready"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
              {items.length
                ? "Try changing your search or filters to discover more delicious options."
                : "There are no approved menu items available right now. Please check back soon."}
            </p>
            {hasFilters && (
              <Button variant="outline" className="mt-5 rounded-full" onClick={clearFilters}>
                Clear filters
              </Button>
            )}
          </div>
        ) : null}
      </section>
    </main>
  );
}
