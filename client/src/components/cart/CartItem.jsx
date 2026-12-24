import { Link } from "react-router-dom";
import { Trash2 } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import { handleImageError, resolveFoodImage } from "../../utils/media";
import QuantitySelector from "../food/QuantitySelector";

const CartItem = ({ item, onUpdateQuantity, onRemove, disabled = false }) => {
    const food = item.foodId || {};
    const foodId = food._id || item.foodId;
    const isUnavailable = food.isAvailable === false;

    return (
        <div className="qb-card flex items-center gap-3.5 rounded-3xl p-3.5">
            <Link
                to={`/foods/${foodId}`}
                className="h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-[#FFE9D6]"
            >
                <img
                    src={resolveFoodImage(food.image, food.foodName)}
                    alt={food.foodName || "Food item"}
                    onError={handleImageError}
                    className="h-full w-full object-cover"
                />
            </Link>

            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <Link
                        to={`/foods/${foodId}`}
                        className="line-clamp-1 text-base font-bold text-[#171717] hover:text-[#F45A00]"
                    >
                        {food.foodName || "Item"}
                    </Link>
                    <button
                        type="button"
                        onClick={() => onRemove(item._id)}
                        disabled={disabled}
                        aria-label={`Remove ${food.foodName || "item"}`}
                        className="rounded-full p-1.5 text-[#737373] transition hover:bg-rose-50 hover:text-[#DC3545] disabled:opacity-50 cursor-pointer"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>

                <p className="text-xs font-semibold text-[#737373]">
                    {formatCurrency(item.price)} each
                </p>

                {isUnavailable && (
                    <p className="mt-1 text-xs font-bold text-[#DC3545]">
                        Currently unavailable — remove to checkout
                    </p>
                )}

                <div className="mt-2.5 flex items-center justify-between gap-2">
                    <QuantitySelector
                        size="sm"
                        quantity={item.quantity}
                        onDecrease={() =>
                            item.quantity > 1
                                ? onUpdateQuantity(item._id, item.quantity - 1)
                                : onRemove(item._id)
                        }
                        onIncrease={() => onUpdateQuantity(item._id, item.quantity + 1)}
                        disabled={disabled || isUnavailable}
                        min={0}
                    />

                    <span className="text-base font-extrabold text-[#171717]">
                        {formatCurrency(item.itemTotal ?? item.price * item.quantity)}
                    </span>
                </div>
            </div>
        </div>
    );
};

export default CartItem;
