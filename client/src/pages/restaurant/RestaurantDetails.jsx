import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Clock, MapPin, Star, ShoppingBag } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import FoodList from "../../components/food/FoodList";
import Loader from "../../components/common/Loader";
import ErrorState from "../../components/common/ErrorState";
import { fetchRestaurantById } from "../../services/restaurant.service";
import { fetchCategoriesByRestaurant } from "../../services/category.service";
import { fetchFoodsByRestaurant } from "../../services/food.service";
import { extractApiError } from "../../services/api";
import { handleImageError, resolveRestaurantImage } from "../../utils/media";
import useCart from "../../hooks/useCart";
import { formatCurrency } from "../../utils/formatters";

const RestaurantDetails = () => {
    const { restaurantId } = useParams();
    const navigate = useNavigate();
    const { totalItems, totalAmount, restaurant: cartRestaurant } = useCart();

    const [restaurant, setRestaurant] = useState(null);
    const [categories, setCategories] = useState([]);
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [activeTab, setActiveTab] = useState("menu");
    const [selectedCategoryId, setSelectedCategoryId] = useState("ALL");

    const loadDetails = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const [restRes, catRes, foodRes] = await Promise.all([
                fetchRestaurantById(restaurantId),
                fetchCategoriesByRestaurant(restaurantId),
                fetchFoodsByRestaurant(restaurantId, { limit: 100 }),
            ]);
            setRestaurant(restRes?.restaurant || null);
            setCategories(catRes?.categories || []);
            setFoods(foodRes?.foods || []);
        } catch (err) {
            setError(extractApiError(err, "Could not load restaurant menu."));
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        loadDetails();
    }, [loadDetails]);

    const filteredFoods = useMemo(() => {
        if (selectedCategoryId === "ALL") return foods;
        return foods.filter(
            (f) => (f.categoryId?._id || f.categoryId) === selectedCategoryId
        );
    }, [foods, selectedCategoryId]);

    const showFloatingCart =
        totalItems > 0 && cartRestaurant?._id === restaurant?._id;

    return (
        <CustomerLayout>
            {loading ? (
                <Loader label="Loading restaurant menu..." />
            ) : error || !restaurant ? (
                <ErrorState
                    title="Restaurant unavailable"
                    message={error || "Restaurant not found."}
                    onRetry={loadDetails}
                />
            ) : (
                <div className="space-y-6">
                    {/* Restaurant Hero Cover Header matching Reference Menu Screen */}
                    <div className="qb-card overflow-hidden rounded-[2rem]">
                        <div className="relative h-52 w-full bg-[#FFE9D6] sm:h-68">
                            <img
                                src={resolveRestaurantImage(restaurant)}
                                alt={restaurant.restaurantName}
                                onError={handleImageError}
                                className="h-full w-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                aria-label="Go back"
                                className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#171717] shadow-md transition hover:bg-white cursor-pointer"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </button>

                            <span
                                className={`absolute top-4 right-4 rounded-full px-3 py-1 text-xs font-bold text-white shadow-md ${
                                    restaurant.isOpen ? "bg-[#168A45]" : "bg-[#DC3545]"
                                }`}
                            >
                                {restaurant.isOpen ? "Open Now" : "Currently Closed"}
                            </span>
                        </div>

                        <div className="p-5 sm:p-6">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div>
                                    <h1 className="text-2xl font-extrabold text-[#171717] sm:text-3xl">
                                        {restaurant.restaurantName}
                                    </h1>
                                    {restaurant.cuisines?.length > 0 && (
                                        <p className="mt-1 text-sm font-medium text-[#737373]">
                                            {restaurant.cuisines.join(" • ")}
                                        </p>
                                    )}
                                </div>

                                <div className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFF4EA] px-3 py-1.5 text-sm font-bold text-[#171717]">
                                    <Star className="h-4 w-4 fill-[#F45A00] text-[#F45A00]" />
                                    {(restaurant.totalReviews || 0) > 0 ? (
                                        <>
                                            <span>{Number(restaurant.rating || 0).toFixed(1)}</span>
                                            <span className="text-xs font-medium text-[#737373]">
                                                ({restaurant.totalReviews} reviews)
                                            </span>
                                        </>
                                    ) : (
                                        <span className="text-xs text-[#F45A00]">New Kitchen</span>
                                    )}
                                </div>
                            </div>

                            <div className="mt-3 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#737373]">
                                <span className="inline-flex items-center gap-1.5">
                                    <Clock className="h-4 w-4 text-[#F45A00]" />
                                    {restaurant.openingTime} – {restaurant.closingTime}
                                </span>
                                {restaurant.addressId && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <MapPin className="h-4 w-4 text-[#F45A00]" />
                                        {restaurant.addressId.street}, {restaurant.addressId.city}
                                    </span>
                                )}
                            </div>

                            {/* Menu / Information Tabs */}
                            <div className="mt-5 flex gap-6 border-t border-[#F0E5DC] pt-3">
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("menu")}
                                    className={`border-b-2 pb-2 text-sm font-extrabold transition cursor-pointer ${
                                        activeTab === "menu"
                                            ? "border-[#F45A00] text-[#F45A00]"
                                            : "border-transparent text-[#737373] hover:text-[#171717]"
                                    }`}
                                >
                                    Menu
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setActiveTab("info")}
                                    className={`border-b-2 pb-2 text-sm font-extrabold transition cursor-pointer ${
                                        activeTab === "info"
                                            ? "border-[#F45A00] text-[#F45A00]"
                                            : "border-transparent text-[#737373] hover:text-[#171717]"
                                    }`}
                                >
                                    Information
                                </button>
                            </div>
                        </div>
                    </div>

                    {activeTab === "menu" ? (
                        <div className="space-y-5">
                            {/* Dynamic Category Filter Pills */}
                            <div className="flex gap-2 overflow-x-auto pb-1 qb-no-scrollbar">
                                <button
                                    type="button"
                                    onClick={() => setSelectedCategoryId("ALL")}
                                    className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                                        selectedCategoryId === "ALL"
                                            ? "bg-[#F45A00] text-white shadow-sm"
                                            : "border border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00]"
                                    }`}
                                >
                                    All ({foods.length})
                                </button>
                                {categories.map((cat) => (
                                    <button
                                        key={cat._id}
                                        type="button"
                                        onClick={() => setSelectedCategoryId(cat._id)}
                                        className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                                            selectedCategoryId === cat._id
                                                ? "bg-[#F45A00] text-white shadow-sm"
                                                : "border border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00]"
                                        }`}
                                    >
                                        {cat.categoryName}
                                    </button>
                                ))}
                            </div>

                            {!restaurant.isOpen && (
                                <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                                    This restaurant is currently closed. You can browse the menu, and ordering will resume once it opens.
                                </div>
                            )}

                            <FoodList
                                foods={filteredFoods}
                                layout="row"
                                restaurantName={restaurant.restaurantName}
                                emptyTitle="No dishes in this category"
                                emptyDescription="Select All or another category to see available items."
                            />
                        </div>
                    ) : (
                        <div className="qb-card space-y-4 rounded-3xl p-6 text-sm">
                            <h2 className="text-lg font-extrabold text-[#171717]">
                                About {restaurant.restaurantName}
                            </h2>
                            <p className="text-[#737373]">
                                {restaurant.description ||
                                    "Freshly cooked food prepared to order with quality ingredients."}
                            </p>
                            <div className="grid grid-cols-1 gap-4 border-t border-[#F0E5DC] pt-4 sm:grid-cols-2">
                                <div>
                                    <p className="text-xs font-bold uppercase text-[#737373]">
                                        Opening Hours
                                    </p>
                                    <p className="mt-1 font-semibold text-[#171717]">
                                        {restaurant.openingTime} – {restaurant.closingTime}
                                    </p>
                                </div>
                                {restaurant.addressId && (
                                    <div>
                                        <p className="text-xs font-bold uppercase text-[#737373]">
                                            Kitchen Address
                                        </p>
                                        <p className="mt-1 font-semibold text-[#171717]">
                                            {restaurant.addressId.street}
                                            {restaurant.addressId.landmark
                                                ? `, ${restaurant.addressId.landmark}`
                                                : ""}
                                            , {restaurant.addressId.city}, {restaurant.addressId.state} —{" "}
                                            {restaurant.addressId.pincode}
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    {/* Floating View Cart Bar */}
                    {showFloatingCart && (
                        <div className="sticky bottom-20 z-30 md:bottom-6">
                            <button
                                type="button"
                                onClick={() => navigate("/cart")}
                                className="qb-gradient-btn flex w-full items-center justify-between rounded-2xl px-5 py-3.5 text-white shadow-xl cursor-pointer"
                            >
                                <div className="flex items-center gap-2.5 text-sm font-bold">
                                    <ShoppingBag className="h-5 w-5" />
                                    <span>
                                        {totalItems} item{totalItems === 1 ? "" : "s"} •{" "}
                                        {formatCurrency(totalAmount)}
                                    </span>
                                </div>
                                <span className="text-sm font-extrabold">View Cart →</span>
                            </button>
                        </div>
                    )}
                </div>
            )}
        </CustomerLayout>
    );
};

export default RestaurantDetails;
