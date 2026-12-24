export const SkeletonBox = ({ className = "" }) => (
    <div
        className={`animate-pulse rounded-2xl bg-[#F0E5DC]/70 ${className}`}
        aria-hidden="true"
    />
);

export const RestaurantCardSkeleton = () => (
    <div className="qb-card overflow-hidden rounded-3xl p-3">
        <SkeletonBox className="h-40 w-full rounded-2xl" />
        <div className="mt-3 space-y-2 px-1">
            <SkeletonBox className="h-5 w-2/3" />
            <SkeletonBox className="h-4 w-1/2" />
            <SkeletonBox className="h-4 w-1/3" />
        </div>
    </div>
);

export const FoodCardSkeleton = () => (
    <div className="qb-card flex items-center gap-3 rounded-3xl p-3">
        <SkeletonBox className="h-24 w-24 shrink-0 rounded-2xl" />
        <div className="flex-1 space-y-2">
            <SkeletonBox className="h-4 w-3/4" />
            <SkeletonBox className="h-3 w-full" />
            <div className="flex items-center justify-between pt-1">
                <SkeletonBox className="h-4 w-16" />
                <SkeletonBox className="h-8 w-16 rounded-xl" />
            </div>
        </div>
    </div>
);
