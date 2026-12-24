import { Utensils } from "lucide-react";
import FoodCard from "./FoodCard";
import { FoodCardSkeleton } from "../common/Skeleton";
import EmptyState from "../common/EmptyState";

const FoodList = ({
    foods = [],
    loading = false,
    layout = "row",
    restaurantName,
    emptyTitle = "No food items available",
    emptyDescription = "Try choosing another category or clearing filters.",
}) => {
    if (loading) {
        return (
            <div
                className={
                    layout === "grid"
                        ? "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
                        : "grid grid-cols-1 gap-3.5 md:grid-cols-2"
                }
            >
                {Array.from({ length: 4 }).map((_, i) => (
                    <FoodCardSkeleton key={i} />
                ))}
            </div>
        );
    }

    if (!foods.length) {
        return (
            <EmptyState
                icon={Utensils}
                title={emptyTitle}
                description={emptyDescription}
            />
        );
    }

    return (
        <div
            className={
                layout === "grid"
                    ? "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
                    : "grid grid-cols-1 gap-3.5 md:grid-cols-2"
            }
        >
            {foods.map((food) => (
                <FoodCard
                    key={food._id}
                    food={food}
                    layout={layout}
                    restaurantName={restaurantName}
                />
            ))}
        </div>
    );
};

export default FoodList;
