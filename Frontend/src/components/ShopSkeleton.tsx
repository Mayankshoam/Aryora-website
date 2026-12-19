export default function ShopSkeleton() {
  return (
    <div
      className="max-w-content mx-auto px-4 md:px-8 py-5 md:py-8 space-y-5 animate-pulse"
      aria-busy="true"
      aria-label="Loading jewellery catalogue"
    >
      {/* Breadcrumb skeleton */}
      <div className="py-4 flex items-center gap-2">
        <div className="h-3 w-10 bg-[#EAE5DE] rounded" />
        <div className="h-3 w-3 bg-[#EAE5DE] rounded" />
        <div className="h-3 w-24 bg-[#EAE5DE] rounded" />
      </div>

      {/* Hero banner skeleton */}
      <div className="bg-[#F5F0EA] border border-[#DDD8D0] rounded-xl p-5 md:p-8 space-y-3">
        <div className="h-3 w-48 bg-[#E4DDD3] rounded" />
        <div className="h-9 w-72 max-w-full bg-[#DDD5C9] rounded" />
        <div className="space-y-2 pt-1">
          <div className="h-3.5 w-full max-w-2xl bg-[#E4DDD3] rounded" />
          <div className="h-3.5 w-3/4 max-w-lg bg-[#E4DDD3] rounded" />
        </div>
      </div>

      {/* Compact Trust Strip skeleton */}
      <div className="bg-[#F5F0EA] border-y border-[#DDD8D0] py-3 px-4 grid grid-cols-2 md:grid-cols-4 gap-3">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-white border border-[#DDD8D0]" />
            <div className="space-y-1 flex-1">
              <div className="h-3 w-24 bg-[#DDD5C9] rounded" />
              <div className="h-2.5 w-14 bg-[#E4DDD3] rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Search + Result Count + Sort bar skeleton */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 py-3 border-y border-[#DDD8D0]">
        <div className="h-10 w-full max-w-md bg-[#EAE5DE] rounded-xl" />
        <div className="flex items-center justify-between gap-4">
          <div className="h-4 w-40 bg-[#EAE5DE] rounded" />
          <div className="hidden lg:block h-8 w-44 bg-[#EAE5DE] rounded-lg" />
        </div>
      </div>

      {/* Sidebar + Cards Grid */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 space-y-5 bg-white border border-[#DDD8D0] rounded-xl p-5">
          <div className="h-6 w-24 bg-[#EAE5DE] rounded" />
          {[1, 2, 3, 4].map((group) => (
            <div key={group} className="space-y-2.5 pt-3 border-t border-[#EAE5DE]">
              <div className="h-3 w-28 bg-[#DDD5C9] rounded" />
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-3 w-full bg-[#F0EADF] rounded" />
              ))}
            </div>
          ))}
        </aside>

        <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-3.5 sm:gap-5">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col bg-white rounded-2xl border border-[#E5E0D8] overflow-hidden"
            >
              <div className="aspect-square w-full bg-[#FAF7F2]" />
              <div className="p-3.5 sm:p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex gap-1">
                    <div className="w-3 h-3 rounded-full bg-[#EAE5DE]" />
                    <div className="w-3 h-3 rounded-full bg-[#EAE5DE]" />
                  </div>
                  <div className="h-4 w-16 bg-[#EAE5DE] rounded" />
                </div>
                <div className="h-4 w-5/6 bg-[#E4DDD3] rounded" />
                <div className="h-3 w-2/3 bg-[#F0EADF] rounded" />
                <div className="pt-2 border-t border-[#F0EBE1] space-y-2">
                  <div className="h-4 w-24 bg-[#E4DDD3] rounded" />
                  <div className="flex gap-1.5">
                    <div className="h-7 flex-1 bg-[#F0EADF] rounded-lg" />
                    <div className="h-7 w-16 bg-[#EAE5DE] rounded-lg" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
