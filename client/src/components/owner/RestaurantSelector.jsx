import { Store } from "lucide-react";
import { useOwner } from "../../context/OwnerContext";

const RestaurantSelector = ({ allowAll = true, className = "" }) => {
    const {
        restaurants,
        selectedRestaurantId,
        setSelectedRestaurantId,
        activeSingleRestaurant,
        loadingRestaurants,
    } = useOwner();

    if (loadingRestaurants) {
        return (
            <div className="h-9 w-44 animate-pulse rounded-xl bg-gray-100" />
        );
    }

    if (restaurants.length === 0) {
        return null;
    }

    const value = allowAll
        ? selectedRestaurantId
        : activeSingleRestaurant?._id || "";

    return (
        <div
            className={`inline-flex items-center gap-2 rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-1.5 text-xs font-bold text-[#171717] ${className}`}
        >
            <Store className="h-4 w-4 shrink-0 text-[#F45A00]" />
            <select
                aria-label="Select restaurant"
                value={value}
                onChange={(e) => setSelectedRestaurantId(e.target.value)}
                className="max-w-[180px] bg-transparent pr-2 text-xs font-bold text-[#171717] focus:outline-none cursor-pointer sm:max-w-[230px]"
            >
                {allowAll && restaurants.length > 1 && (
                    <option value="ALL">All Restaurants ({restaurants.length})</option>
                )}
                {restaurants.map((rest) => (
                    <option key={rest._id} value={rest._id}>
                        {rest.restaurantName} ({rest.status})
                    </option>
                ))}
            </select>
        </div>
    );
};

export default RestaurantSelector;
