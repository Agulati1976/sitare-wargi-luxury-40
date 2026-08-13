export function ProductGridSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-5 gap-2">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className={i === 4 ? "hidden lg:block" : ""}>
          <div className="animate-pulse">
            <div className="aspect-[2/3] bg-muted" />
            <div className="h-3 bg-muted mt-3 w-3/4" />
            <div className="h-3 bg-muted mt-2 w-1/2" />
            <div className="h-9 bg-muted mt-3" />
          </div>
        </div>
      ))}
    </div>
  );
}
