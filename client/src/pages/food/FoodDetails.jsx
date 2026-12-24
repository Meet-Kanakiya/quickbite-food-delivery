import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Store, Star, ShoppingBag } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import QuantitySelector from "../../components/food/QuantitySelector";
import Button from "../../components/common/Button";
import Loader from "../../components/common/Loader";
import ErrorState from "../../components/common/ErrorState";
import { fetchFoodById } from "../../services/food.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import { handleImageError, resolveFoodImage } from "../../utils/media";
import useCart from "../../hooks/useCart";

const FoodDetails = () => {
    const { foodId } = useParams();
    const navigate = useNavigate();
    const { addToCart, mutating } = useCart();

    const [food, setFood] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [quantity, setQuantity] = useState(1);

    const loadFood = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchFoodById(foodId);
            setFood(res?.food || null);
        } catch (err) {
            setError(extractApiError(err, "Unable to load food details."));
        } finally {
            setLoading(false);
        }
    }, [foodId]);

    useEffect(() => {
        loadFood();
    }, [loadFood]);

    const handleAddToCart = async () => {
        if (!food) return;
        const res = await addToCart(food._id, quantity, food.foodName);
        if (res?.requiresAuth) {
            navigate("/login");
        }
    };

    const restaurant = food?.restaurantId;

    return (
        <CustomerLayout>
            {loading ? (
                <Loader label="Loading dish details..." />
            ) : error || !food ? (
                <ErrorState
                    title="Food item unavailable"
                    message={error || "Food item not found."}
                    onRetry={loadFood}
                />
            ) : (
                <div className="qb-card qb-animate-fade-up mx-auto max-w-4xl overflow-hidden rounded-[2rem]">
                    <div className="grid grid-cols-1 md:grid-cols-2">
                        {/* Large Hero Food Image matching Reference Screen 5 */}
                        <div className="relative h-72 w-full bg-[#FFE9D6] md:h-full md:min-h-[380px]">
                            <img
                                src={resolveFoodImage(
                                    food.image,
                                    `${food.foodName} ${food.categoryId?.categoryName || ""}`
                                )}
                                alt={food.foodName}
                                onError={handleImageError}
                                className="h-full w-full object-cover"
                            />
                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                                aria-label="Go back"
                                className="absolute top-4 left-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#171717] shadow-md transition hover:bg-white cursor-pointer"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </button>
                            {!food.isAvailable && (
                                <span className="absolute right-4 bottom-4 rounded-full bg-[#DC3545] px-3 py-1 text-xs font-bold text-white shadow">
                                    Unavailable
                                </span>
                            )}
                        </div>

                        {/* Details & Actions */}
                        <div className="flex flex-col justify-between p-6 sm:p-8">
                            <div className="space-y-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    {food.categoryId?.categoryName && (
                                        <span className="rounded-full bg-[#FFF4EA] px-3 py-1 text-xs font-bold text-[#F45A00]">
                                            {food.categoryId.categoryName}
                                        </span>
                                    )}
                                    {(food.totalReviews || 0) > 0 && (
                                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4EA] px-3 py-1 text-xs font-bold text-[#171717]">
                                            <Star className="h-3.5 w-3.5 fill-[#F45A00] text-[#F45A00]" />
                                            {Number(food.rating || 0).toFixed(1)} ({food.totalReviews})
                                        </span>
                                    )}
                                </div>

                                <div>
                                    <h1 className="text-2xl font-extrabold text-[#171717] sm:text-3xl">
                                        {food.foodName}
                                    </h1>
                                    <p className="mt-2 text-2xl font-extrabold text-[#F45A00]">
                                        {formatCurrency(food.price)}
                                    </p>
                                </div>

                                <p className="text-sm leading-relaxed text-[#737373]">
                                    {food.description ||
                                        "Freshly prepared using quality ingredients in our partner kitchen."}
                                </p>

                                {restaurant && (
                                    <Link
                                        to={`/restaurants/${restaurant._id}`}
                                        className="flex items-center gap-3 rounded-2xl border border-[#F0E5DC] bg-[#FFF4EA]/60 p-3 transition hover:border-[#F45A00]"
                                    >
                                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#F45A00] shadow-xs">
                                            <Store className="h-5 w-5" />
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-xs font-semibold text-[#737373]">
                                                Prepared by
                                            </p>
                                            <p className="truncate text-sm font-extrabold text-[#171717]">
                                                {restaurant.restaurantName}
                                            </p>
                                        </div>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                                restaurant.isOpen
                                                    ? "bg-emerald-50 text-[#168A45]"
                                                    : "bg-rose-50 text-[#DC3545]"
                                            }`}
                                        >
                                            {restaurant.isOpen ? "Open" : "Closed"}
                                        </span>
                                    </Link>
                                )}
                            </div>

                            <div className="mt-8 space-y-4 border-t border-[#F0E5DC] pt-5">
                                <div className="flex items-center justify-between">
                                    <span className="text-sm font-bold text-[#171717]">
                                        Quantity
                                    </span>
                                    <QuantitySelector
                                        quantity={quantity}
                                        onDecrease={() => setQuantity((q) => Math.max(1, q - 1))}
                                        onIncrease={() => setQuantity((q) => Math.min(99, q + 1))}
                                        disabled={!food.isAvailable || mutating}
                                    />
                                </div>

                                <Button
                                    fullWidth
                                    size="lg"
                                    onClick={handleAddToCart}
                                    disabled={!food.isAvailable}
                                    loading={mutating}
                                >
                                    <ShoppingBag className="h-5 w-5" />
                                    {food.isAvailable
                                        ? `Add to Cart • ${formatCurrency(food.price * quantity)}`
                                        : "Currently Unavailable"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </CustomerLayout>
    );
};

export default FoodDetails;
