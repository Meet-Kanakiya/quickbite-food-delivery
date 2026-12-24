import { Link } from "react-router-dom";
import { Star, Clock, MapPin } from "lucide-react";
import { handleImageError, resolveRestaurantImage } from "../../utils/media";

const RestaurantCard = ({ restaurant }) => {
    const imageSrc = resolveRestaurantImage(restaurant);
    const hasReviews = (restaurant.totalReviews || 0) > 0;
    const city = restaurant.addressId?.city;

    return (
        <Link
            to={`/restaurants/${restaurant._id}`}
            className="qb-card group flex flex-col overflow-hidden rounded-3xl p-3 transition hover:-translate-y-0.5 hover:shadow-lg"
        >
            <div className="relative h-40 w-full overflow-hidden rounded-2xl bg-[#FFE9D6]">
                <img
                    src={imageSrc}
                    alt={restaurant.restaurantName}
                    loading="lazy"
                    onError={handleImageError}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                <span
                    className={`absolute top-2.5 left-2.5 rounded-full px-2.5 py-1 text-[11px] font-bold text-white shadow-sm ${
                        restaurant.isOpen ? "bg-[#168A45]" : "bg-[#DC3545]"
                    }`}
                >
                    {restaurant.isOpen ? "Open" : "Closed"}
                </span>
            </div>

            <div className="flex flex-1 flex-col justify-between px-1 pt-3 pb-1">
                <div>
                    <div className="flex items-start justify-between gap-2">
                        <h3 className="line-clamp-1 text-base font-extrabold text-[#171717] group-hover:text-[#F45A00]">
                            {restaurant.restaurantName}
                        </h3>
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF4EA] px-2 py-0.5 text-xs font-bold text-[#171717]">
                            <Star className="h-3.5 w-3.5 fill-[#F45A00] text-[#F45A00]" />
                            {hasReviews ? (
                                <>
                                    {Number(restaurant.rating || 0).toFixed(1)}
                                    <span className="font-medium text-[#737373]">
                                        ({restaurant.totalReviews})
                                    </span>
                                </>
                            ) : (
                                <span className="text-[#F45A00]">New</span>
                            )}
                        </span>
                    </div>

                    {restaurant.cuisines?.length > 0 ? (
                        <p className="mt-1 line-clamp-1 text-xs font-medium text-[#737373]">
                            {restaurant.cuisines.join(" • ")}
                        </p>
                    ) : (
                        <p className="mt-1 line-clamp-1 text-xs font-medium text-[#737373]">
                            {restaurant.description || "Freshly prepared meals"}
                        </p>
                    )}
                </div>

                <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-[#F0E5DC] pt-2 text-[11px] font-semibold text-[#737373]">
                    <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5 text-[#F45A00]" />
                        {restaurant.openingTime} – {restaurant.closingTime}
                    </span>
                    {city && (
                        <span className="inline-flex items-center gap-1 truncate">
                            <MapPin className="h-3.5 w-3.5 text-[#F45A00]" />
                            {city}
                        </span>
                    )}
                </div>
            </div>
        </Link>
    );
};

export default RestaurantCard;
