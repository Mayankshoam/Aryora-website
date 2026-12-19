export default function ShopSkeleton() {
  return (
    <div
      className="max-w-content mx-auto px-4 md:px-8 py-6 md:py-10 space-y-6 animate-pulse"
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
      <div className="bg-[#F5F0EA] border border-[#DDD8D0] p-6 md:p-10 space-y-3">
        <div className="h-3 w-48 bg-[#E4DDD3] rounded" />
        <div className="h-9 w-72 max-w-full bg-[#DDD5C9] rounded" />
        <div className="space-y-2 pt-1">
          <div className="h-3.5 w-full max-w-2xl bg-[#E4DDD3] rounded" />
          <div className="h-3.5 w-3/4 max-w-lg bg-[#E4DDD3] rounded" />
        </div>
      </div>

      {/* Filter & sort bar skeleton */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-3 border-y border-[#DDD8D0]">
        <div className="h-4 w-44 bg-[#EAE5DE] rounded" />
        <div className="h-8 w-52 bg-[#EAE5DE] rounded" />
      </div>

      {/* Main content grid matching Sidebar (3) + Cards (9) */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        <aside className="hidden lg:block lg:col-span-3 space-y-6 bg-white border border-[#DDD8D0] p-5">
          <div className="h-6 w-24 bg-[#EAE5DE] rounded" />
          {[1, 2, 3].map((group) => (
            <div key={group} className="space-y-2.5 pt-3 border-t border-[#EAE5DE]">
              <div className="h-3 w-28 bg-[#DDD5C9] rounded" />
              {[1, 2, 3, 4].map((row) => (
                <div key={row} className="h-3 w-full bg-[#F0EADF] rounded" />
              ))}
            </div>
          ))}
        </aside>

        <div className="lg:col-span-9 grid grid-cols-2 sm:grid-cols-3 gap-4 md:gap-6">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="flex flex-col bg-white rounded-2xl border border-[#E5E0D8] overflow-hidden"
            >
              <div className="aspect-square w-full bg-[#FAF7F2]" />
              <div className="p-4 space-y-2.5">
                <div className="flex items-center gap-1.5">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#EAE5DE]" />
                  <div className="w-3.5 h-3.5 rounded-full bg-[#EAE5DE]" />
                  <div className="h-2.5 w-12 bg-[#EAE5DE] rounded ml-1" />
                </div>
                <div className="h-4 w-5/6 bg-[#E4DDD3] rounded" />
                <div className="h-3 w-2/3 bg-[#F0EADF] rounded" />
                <div className="pt-2 border-t border-[#F0EBE1] flex justify-between items-center">
                  <div className="h-4 w-20 bg-[#E4DDD3] rounded" />
                  <div className="h-3 w-16 bg-[#F0EADF] rounded" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
