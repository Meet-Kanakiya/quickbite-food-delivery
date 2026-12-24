import RestaurantCard from "./RestaurantCard";
import { RestaurantCardSkeleton } from "../common/Skeleton";
import EmptyState from "../common/EmptyState";
import { Store } from "lucide-react";

const RestaurantList = ({
    restaurants = [],
    loading = false,
    emptyTitle = "No restaurants found",
    emptyDescription = "Try clearing your search or checking back soon.",
    onEmptyAction,
    emptyActionLabel,
}) => {
    if (loading) {
        return (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                    <RestaurantCardSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (!restaurants.length) {
        return (
            <EmptyState
                icon={Store}
                title={emptyTitle}
                description={emptyDescription}
                actionLabel={emptyActionLabel}
                onAction={onEmptyAction}
            />
        );
    }

    return (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {restaurants.map((restaurant) => (
                <RestaurantCard key={restaurant._id} restaurant={restaurant} />
            ))}
        </div>
    );
};

export default RestaurantList;
