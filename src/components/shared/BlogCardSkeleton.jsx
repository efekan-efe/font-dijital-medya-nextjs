// BlogCard ile aynı ölçülerde yükleme iskeleti: içerik gelince sayfa zıplamaz
export default function BlogCardSkeleton() {
  return (
    <div aria-hidden="true" className="w-full max-w-[23.25rem] flex flex-col gap-2 p-1 rounded-2xl border border-[#E9E9E9] bg-white">
      <div className="skeleton-shimmer w-full aspect-[3/2] rounded-t-xl" />
      <div className="p-3 pt-2 flex flex-col gap-3">
        <div className="skeleton-shimmer h-6 w-28 rounded-full" />
        <div className="skeleton-shimmer h-5 w-4/5 rounded-md" />
        <div className="flex flex-col gap-2">
          <div className="skeleton-shimmer h-3.5 w-full rounded" />
          <div className="skeleton-shimmer h-3.5 w-full rounded" />
          <div className="skeleton-shimmer h-3.5 w-2/3 rounded" />
        </div>
      </div>
      <div className="p-3 pt-2 flex items-center gap-2">
        <div className="skeleton-shimmer w-8 h-8 rounded-full" />
        <div className="flex flex-col gap-1.5">
          <div className="skeleton-shimmer h-3 w-24 rounded" />
          <div className="skeleton-shimmer h-3 w-32 rounded" />
        </div>
      </div>
    </div>
  );
}
