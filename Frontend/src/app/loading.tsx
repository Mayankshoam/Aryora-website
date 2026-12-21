import ShopSkeleton from "@/components/ShopSkeleton";

export default function HomeLoading() {
  return (
    <div className="space-y-12" aria-busy="true" aria-label="Loading homepage showcase">
      {/* Hero Skeleton matching exact fixed height */}
      <div className="w-full h-[540px] sm:h-[580px] lg:h-[640px] bg-[#092119]/90 animate-pulse" />
      <ShopSkeleton />
    </div>
  );
}
