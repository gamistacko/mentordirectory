export default function Loading() {
  return (
    <div className="mx-auto max-w-shell px-5 py-10 md:py-14">
      <div className="border-b border-line pb-7">
        <div className="h-3 w-24 animate-pulse rounded bg-line" />
        <div className="mt-4 h-10 w-72 animate-pulse rounded bg-line/70" />
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[248px_1fr] lg:gap-10">
        <div className="hidden space-y-4 lg:block">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-10 animate-pulse rounded bg-line/60" />
          ))}
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-64 animate-pulse rounded-[3px] border border-line bg-surface/70" />
          ))}
        </div>
      </div>
    </div>
  );
}
