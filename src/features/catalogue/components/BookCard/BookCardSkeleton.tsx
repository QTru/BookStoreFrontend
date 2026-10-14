export default function BookCardSkeleton() {
  return (
    <div className="animate-pulse overflow-hidden rounded-lg bg-white ring-1 ring-charcoal/5" aria-hidden="true">
      <div className="aspect-[2/3] bg-charcoal/10" />
      <div className="space-y-2 p-3">
        <div className="h-4 w-4/5 rounded bg-charcoal/10" />
        <div className="h-3 w-1/2 rounded bg-charcoal/10" />
        <div className="h-3 w-1/3 rounded bg-charcoal/10" />
        <div className="h-4 w-2/5 rounded bg-charcoal/10" />
        <div className="h-8 rounded bg-charcoal/10" />
      </div>
    </div>
  );
}
