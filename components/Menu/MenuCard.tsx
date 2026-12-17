
import { Card, CardContent } from "../ui/card";
import Link from "next/link";
import Image from "next/image";
import { MenuItem } from "@/types/MenuItem";
import { MapPin, UtensilsCrossed } from "lucide-react";
import { Badge } from "../ui/badge";

function formatPrice(price: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(price);
}

export function MenuCard({ item }: { item: MenuItem }) {
  const imageUrl = item.image;
  const vendorName = item?.vendorName || "PizzaHub Restaurant";
  const vendorLocation =
    [item.vendor?.area, item.vendor?.city].filter(Boolean).join(", ") ||
    item.location;

  return (
    <Card className="group flex h-full flex-col overflow-hidden rounded-2xl border-border/70 bg-card py-0 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-xl">
      <Link
        href={`/menu/${item._id}`}
        aria-label={`View ${item.itemName}`}
        className="relative block aspect-16/11 overflow-hidden bg-muted"
      >
        {imageUrl ? (
          <Image
            src={imageUrl}
            alt={item.itemName}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-muted-foreground">
            <UtensilsCrossed className="size-12" />
          </div>
        )}
        <Badge className="absolute left-3 top-3 border-0 bg-background/90 text-foreground shadow-sm backdrop-blur">
          {item.category}
        </Badge>
      </Link>

      <CardContent className="flex flex-1 flex-col pb-4 px-4 sm:px-5">
        <div className="mb-2 flex items-start justify-between gap-3">
          <h2 className="line-clamp-1 text-lg font-bold tracking-tight">
            {item.itemName}
          </h2>
          <span className="shrink-0 font-extrabold text-primary">
            {formatPrice(item.price)}
          </span>
        </div>
        <p className="mb-4 line-clamp-2 min-h-10 text-sm leading-5 text-muted-foreground">
          {item.description}
        </p>

        <div className="mt-auto space-y-3">
          <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
            <MapPin className="size-4 shrink-0 text-primary" />
            <span className="truncate">{vendorLocation}</span>
          </div>
          <div className="flex items-center justify-between gap-3 border-t pt-3">
            <div className="min-w-0">
              <p className="text-[11px] font-medium tracking-wider text-muted-foreground">
                By
              </p>
              <p className="truncate text-sm font-semibold">{vendorName}</p>
            </div>
            <Link
              href={`/menu/${item._id}`}
              className="inline-flex h-9 shrink-0 items-center justify-center rounded-full bg-primary px-4 text-sm font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
            >
              View Details
            </Link>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}