import BlogCardSkeleton from "@/components/shared/BlogCardSkeleton";

// /blog sayfası hazırlanırken (ör. başka sayfadan geçişte) gösterilen iskelet
export default function BlogLoading() {
  return (
    <div className="font-inter" role="status" aria-live="polite">
      <span className="sr-only">Blog yazıları yükleniyor…</span>

      {/* Başlık alanı */}
      <div className="max-w-7xl mx-auto px-4 pt-10 pb-6 flex flex-col items-center gap-4">
        <div className="skeleton-shimmer h-9 w-56 rounded-full" />
        <div className="skeleton-shimmer h-10 w-full max-w-xl rounded-lg" />
        <div className="skeleton-shimmer h-10 w-full max-w-md rounded-lg" />
        <div className="skeleton-shimmer h-12 w-full max-w-lg rounded-full mt-2" />
      </div>

      <div className="max-w-7xl mx-auto py-5">
        {/* Kategori butonları */}
        <div className="p-5 flex flex-wrap gap-2">
          {[20, 36, 44, 32, 36, 28].map((width, index) => (
            <div key={index} className="skeleton-shimmer h-10 rounded-full" style={{ width: `${width / 4}rem` }} />
          ))}
        </div>

        {/* Kartlar */}
        <div className="flex flex-wrap justify-center items-stretch gap-6 px-1">
          {Array.from({ length: 6 }, (_, index) => (
            <BlogCardSkeleton key={index} />
          ))}
        </div>
      </div>
    </div>
  );
}
