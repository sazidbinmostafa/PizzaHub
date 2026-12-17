import PublicVendorDetails from "@/components/Vendor/VendorDetails";
import { Suspense } from "react";

function VendorPageSkeleton() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="h-64 animate-pulse rounded-3xl bg-muted sm:h-80" />

      <div className="relative -mt-14 flex items-end gap-5 px-6">
        <div className="size-28 animate-pulse rounded-2xl border-4 border-background bg-muted" />
        <div className="mb-3 space-y-3">
          <div className="h-7 w-48 animate-pulse rounded bg-muted" />
          <div className="h-4 w-32 animate-pulse rounded bg-muted" />
        </div>
      </div>

      <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-2xl bg-muted"
          />
        ))}
      </div>
    </main>
  );
}

async function VendorContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <PublicVendorDetails vendorId={id} />;
}

export default function PublicVendorDetailsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<VendorPageSkeleton />}>
      <VendorContent params={params} />
    </Suspense>
  );
}