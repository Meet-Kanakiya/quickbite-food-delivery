import { Link, useNavigate } from "react-router-dom";
import { ShoppingBag, Store, Trash2, AlertTriangle } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import CartItem from "../../components/cart/CartItem";
import CartSummary from "../../components/cart/CartSummary";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import useCart from "../../hooks/useCart";

const Cart = () => {
    const navigate = useNavigate();
    const {
        cart,
        subtotal,
        totalAmount,
        totalItems,
        restaurant,
        loading,
        mutating,
        updateQuantity,
        removeItem,
        clearCart,
    } = useCart();

    const hasUnavailableItems = cart.some(
        (item) => item.foodId?.isAvailable === false
    );

    const isRestaurantClosed = restaurant && restaurant.isOpen === false;

    return (
        <CustomerLayout>
            <div className="space-y-6">
                <div className="flex items-center justify-between gap-3">
                    <h1 className="flex items-center gap-2 text-2xl font-extrabold text-[#171717] sm:text-3xl">
                        Your Cart 🛒
                    </h1>
                    {cart.length > 0 && (
                        <button
                            type="button"
                            onClick={() => clearCart()}
                            disabled={mutating}
                            className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-[#DC3545] transition hover:bg-rose-100 disabled:opacity-50 cursor-pointer"
                        >
                            <Trash2 className="h-3.5 w-3.5" />
                            Clear Cart
                        </button>
                    )}
                </div>

                {loading ? (
                    <Loader label="Loading your cart..." />
                ) : cart.length === 0 ? (
                    <EmptyState
                        icon={ShoppingBag}
                        title="Your cart is empty"
                        description="Looks like you haven't added any dishes yet. Explore approved restaurants nearby!"
                        actionLabel="Browse Restaurants"
                        onAction={() => navigate("/restaurants")}
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="space-y-4 lg:col-span-2">
                            {restaurant && (
                                <Link
                                    to={`/restaurants/${restaurant._id}`}
                                    className="qb-card flex items-center justify-between rounded-3xl px-4 py-3.5 transition hover:border-[#F45A00]"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF4EA] text-[#F45A00]">
                                            <Store className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <p className="text-xs font-semibold text-[#737373]">
                                                Ordering from
                                            </p>
                                            <p className="text-sm font-extrabold text-[#171717]">
                                                {restaurant.restaurantName}
                                            </p>
                                        </div>
                                    </div>
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                                            restaurant.isOpen
                                                ? "bg-emerald-50 text-[#168A45]"
                                                : "bg-rose-50 text-[#DC3545]"
                                        }`}
                                    >
                                        {restaurant.isOpen ? "Open" : "Closed"}
                                    </span>
                                </Link>
                            )}

                            {(hasUnavailableItems || isRestaurantClosed) && (
                                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs font-semibold text-amber-800">
                                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                                    <p>
                                        {isRestaurantClosed
                                            ? "This restaurant is currently closed and cannot accept new orders right now."
                                            : "One or more items in your cart are unavailable. Please remove them before checkout."}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-3">
                                {cart.map((item) => (
                                    <CartItem
                                        key={item._id}
                                        item={item}
                                        onUpdateQuantity={updateQuantity}
                                        onRemove={removeItem}
                                        disabled={mutating}
                                    />
                                ))}
                            </div>
                        </div>

                        <div className="lg:sticky lg:top-24 lg:self-start">
                            <CartSummary
                                subtotal={subtotal}
                                totalAmount={totalAmount}
                                totalItems={totalItems}
                                actionLabel="Proceed to Checkout"
                                onAction={() => navigate("/checkout")}
                                disabled={
                                    mutating || hasUnavailableItems || Boolean(isRestaurantClosed)
                                }
                            />
                        </div>
                    </div>
                )}
            </div>
        </CustomerLayout>
    );
};

export default Cart;
