// Loading placeholders with a soft shimmer (styles in styles/app.css; static under reduced motion).

export function Skeleton({ className = "" }) {
  return <div aria-hidden="true" className={`cr-skeleton rounded-md ${className}`} />;
}

// Placeholder for one listing or report card
export function CardSkeleton() {
  return (
    <div aria-hidden="true" className="overflow-hidden rounded-2xl border border-gray-100 bg-white">
      <Skeleton className="h-40 rounded-none" />
      <div className="space-y-2.5 p-4">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-5 w-2/3" />
          <Skeleton className="h-5 w-12 rounded-full" />
        </div>
        <Skeleton className="h-3 w-1/3" />
        <Skeleton className="h-3.5 w-full" />
        <Skeleton className="h-3.5 w-4/5" />
        <Skeleton className="mt-4 h-9 w-full rounded-lg" />
      </div>
    </div>
  );
}

// Whole-page placeholder: a title block and a grid of cards
export function PageSkeleton({ cards = 6 }) {
  return (
    <div role="status" aria-label="Loading" className="mx-auto max-w-6xl p-6">
      <Skeleton className="h-7 w-48" />
      <Skeleton className="mt-2 h-4 w-72 max-w-full" />
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: cards }, (_, i) => (
          <CardSkeleton key={i} />
        ))}
      </div>
    </div>
  );
}
