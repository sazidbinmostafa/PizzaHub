import MenuItemDetails from "@/components/Menu/MenuItemDetails";
import { Suspense } from "react";

function MenuItemDetailsSkeleton() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8 h-5 w-36 animate-pulse rounded bg-muted" />

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-5/4 animate-pulse rounded-2xl bg-muted" />

        <div className="space-y-5 py-4">
          <div className="h-6 w-24 animate-pulse rounded bg-muted" />
          <div className="h-10 w-3/4 animate-pulse rounded bg-muted" />
          <div className="h-6 w-1/3 animate-pulse rounded bg-muted" />
          <div className="h-24 animate-pulse rounded bg-muted" />
          <div className="h-12 w-full animate-pulse rounded-xl bg-muted" />
        </div>
      </div>
    </main>
  );
}

export default function MenuItemDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<MenuItemDetailsSkeleton />}>
      <MenuItemDetails params={params} />
    </Suspense>
  );
}