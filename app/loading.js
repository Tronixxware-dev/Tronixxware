// Shown the instant a link is tapped while the next page's data loads, so the
// site reacts immediately (like an app) instead of freezing on the old page.
export default function Loading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-7 w-48 rounded-lg" />
      <div className="skeleton mt-3 h-4 w-72 max-w-full rounded-md" />
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="space-y-3">
            <div className="skeleton aspect-square w-full rounded-2xl" />
            <div className="skeleton h-4 w-3/4 rounded-md" />
            <div className="skeleton h-4 w-1/3 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
