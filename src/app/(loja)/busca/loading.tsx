import { Skeleton, ProductGridSkeleton } from "@/components/ui/Skeleton";

export default function BuscaLoading() {
  return (
    <div className="container-brand py-8 lg:py-12">
      <Skeleton className="h-3 w-36" />
      <Skeleton className="mt-6 h-3 w-24" />
      <Skeleton className="mt-3 h-9 w-80 max-w-full" />
      <div className="mt-10">
        <ProductGridSkeleton />
      </div>
    </div>
  );
}
