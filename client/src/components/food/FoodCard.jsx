import { Link, useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import { handleImageError, resolveFoodImage } from "../../utils/media";
import useCart from "../../hooks/useCart";
import QuantitySelector from "./QuantitySelector";

const FoodCard = ({ food, layout = "row", restaurantName }) => {
    const navigate = useNavigate();
    const { cart, addToCart, updateQuantity, removeItem, mutating } = useCart();

    const existingCartItem = cart.find(
        (item) => (item.foodId?._id || item.foodId) === food._id
    );
    const resolvedRestName =
        restaurantName || food.restaurantId?.restaurantName || "";
    const imageSrc = resolveFoodImage(
        food.image,
        `${food.foodName} ${food.categoryId?.categoryName || ""}`
    );

    const handleAdd = async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const res = await addToCart(food._id, 1, food.foodName);
        if (res?.requiresAuth) {
            navigate("/login");
        }
    };

    const handleDecrease = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!existingCartItem) return;
        if (existingCartItem.quantity <= 1) {
            removeItem(existingCartItem._id);
        } else {
            updateQuantity(existingCartItem._id, existingCartItem.quantity - 1);
        }
    };

    const handleIncrease = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!existingCartItem) return;
        updateQuantity(existingCartItem._id, existingCartItem.quantity + 1);
    };

    if (layout === "grid") {
        return (
            <div className="qb-card group flex flex-col overflow-hidden rounded-3xl p-3 transition hover:-translate-y-0.5 hover:shadow-lg">
                <Link
                    to={`/foods/${food._id}`}
                    className="relative h-36 w-full overflow-hidden rounded-2xl bg-[#FFE9D6]"
                >
                    <img
                        src={imageSrc}
                        alt={food.foodName}
                        loading="lazy"
                        onError={handleImageError}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                    />
                    {!food.isAvailable && (
                        <span className="absolute inset-0 flex items-center justify-center bg-black/50 text-xs font-bold uppercase tracking-wider text-white">
                            Unavailable
                        </span>
                    )}
                </Link>

                <div className="flex flex-1 flex-col justify-between px-1 pt-3 pb-1">
                    <Link to={`/foods/${food._id}`}>
                        <h3 className="line-clamp-1 text-sm font-extrabold text-[#171717] group-hover:text-[#F45A00]">
                            {food.foodName}
                        </h3>
                        {resolvedRestName && (
                            <p className="mt-0.5 line-clamp-1 text-xs font-medium text-[#737373]">
                                {resolvedRestName}
                            </p>
                        )}
                    </Link>

                    <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-base font-extrabold text-[#171717]">
                            {formatCurrency(food.price)}
                        </span>

                        {existingCartItem ? (
                            <QuantitySelector
                                size="sm"
                                min={0}
                                quantity={existingCartItem.quantity}
                                onDecrease={handleDecrease}
                                onIncrease={handleIncrease}
                                disabled={mutating || !food.isAvailable}
                            />
                        ) : (
                            <button
                                type="button"
                                onClick={handleAdd}
                                disabled={!food.isAvailable || mutating}
                                className="qb-gradient-btn inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold text-white disabled:opacity-45 cursor-pointer"
                            >
                                <Plus className="h-3.5 w-3.5" />
                                Add
                            </button>
                        )}
                    </div>
                </div>
            </div>
        );
    }

    // Reference Restaurant Menu row layout
    return (
        <div className="qb-card group flex items-center gap-3.5 rounded-3xl p-3 transition hover:shadow-md">
            <Link
                to={`/foods/${food._id}`}
                className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#FFE9D6] sm:h-28 sm:w-28"
            >
                <img
                    src={imageSrc}
                    alt={food.foodName}
                    loading="lazy"
                    onError={handleImageError}
                    className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
                {!food.isAvailable && (
                    <span className="absolute inset-0 flex items-center justify-center bg-black/55 text-[10px] font-bold uppercase text-white">
                        Sold Out
                    </span>
                )}
            </Link>

            <div className="min-w-0 flex-1">
                <Link to={`/foods/${food._id}`}>
                    <h3 className="line-clamp-1 text-base font-extrabold text-[#171717] group-hover:text-[#F45A00]">
                        {food.foodName}
                    </h3>
                    {food.description && (
                        <p className="mt-0.5 line-clamp-2 text-xs text-[#737373]">
                            {food.description}
                        </p>
                    )}
                </Link>

                <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <span className="text-base font-extrabold text-[#171717]">
                            {formatCurrency(food.price)}
                        </span>
                        {!food.isAvailable && (
                            <span className="rounded-full bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-[#DC3545]">
                                Unavailable
                            </span>
                        )}
                    </div>

                    {existingCartItem ? (
                        <QuantitySelector
                            size="sm"
                            min={0}
                            quantity={existingCartItem.quantity}
                            onDecrease={handleDecrease}
                            onIncrease={handleIncrease}
                            disabled={mutating || !food.isAvailable}
                        />
                    ) : (
                        <button
                            type="button"
                            onClick={handleAdd}
                            disabled={!food.isAvailable || mutating}
                            aria-label={`Add ${food.foodName} to cart`}
                            className="qb-gradient-btn flex h-9 w-9 items-center justify-center rounded-full text-white disabled:opacity-45 cursor-pointer"
                        >
                            <Plus className="h-4 w-4" />
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FoodCard;
