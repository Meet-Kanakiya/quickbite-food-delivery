import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
    addCartItem,
    clearUserCart,
    fetchCart,
    removeCartItem,
    updateCartItemQuantity,
} from "../services/cart.service";
import { extractApiError } from "../services/api";
import { useAuthContext } from "./AuthContext";
import { useToastContext } from "./ToastContext";

const CartContext = createContext(null);

const EMPTY_CART = {
    cart: [],
    itemCount: 0,
    totalItems: 0,
    subtotal: 0,
    totalAmount: 0,
    restaurant: null,
};

export const CartProvider = ({ children }) => {
    const { isAuthenticated, isCustomer } = useAuthContext();
    const { showToast } = useToastContext();
    const [cartState, setCartState] = useState(EMPTY_CART);
    const [loading, setLoading] = useState(false);
    const [mutating, setMutating] = useState(false);
    const [conflictPending, setConflictPending] = useState(null);

    const applySummary = useCallback((data) => {
        setCartState({
            cart: Array.isArray(data?.cart) ? data.cart : [],
            itemCount: data?.itemCount ?? 0,
            totalItems: data?.totalItems ?? 0,
            subtotal: data?.subtotal ?? 0,
            totalAmount: data?.totalAmount ?? 0,
            restaurant: data?.restaurant || null,
        });
    }, []);

    const loadCart = useCallback(async () => {
        if (!isAuthenticated || !isCustomer) {
            setCartState(EMPTY_CART);
            return;
        }
        setLoading(true);
        try {
            const data = await fetchCart();
            applySummary(data);
        } catch {
            // Keep state safe on background load failure
        } finally {
            setLoading(false);
        }
    }, [applySummary, isAuthenticated, isCustomer]);

    useEffect(() => {
        loadCart();
    }, [loadCart]);

    const addToCart = useCallback(
        async (foodId, quantity = 1, foodLabel = "Item") => {
            if (!isAuthenticated) {
                showToast("Please sign in to add items to your cart.", "info");
                return { ok: false, requiresAuth: true };
            }
            if (!isCustomer) {
                showToast("Only customer accounts can place orders.", "error");
                return { ok: false };
            }

            setMutating(true);
            try {
                const data = await addCartItem({ foodId, quantity });
                applySummary(data);
                showToast(`${foodLabel} added to cart!`);
                return { ok: true, data };
            } catch (err) {
                const msg = extractApiError(err, "Unable to add item to cart.");
                if (msg.toLowerCase().includes("same restaurant")) {
                    setConflictPending({ foodId, quantity, foodLabel });
                    return { ok: false, conflict: true, message: msg };
                }
                showToast(msg, "error");
                return { ok: false, message: msg };
            } finally {
                setMutating(false);
            }
        },
        [applySummary, isAuthenticated, isCustomer, showToast]
    );

    const resolveConflictAndAdd = useCallback(async () => {
        if (!conflictPending) return;
        const { foodId, quantity, foodLabel } = conflictPending;
        setMutating(true);
        try {
            await clearUserCart();
            const data = await addCartItem({ foodId, quantity });
            applySummary(data);
            setConflictPending(null);
            showToast(`Cart replaced with ${foodLabel}!`);
        } catch (err) {
            showToast(extractApiError(err, "Failed to replace cart."), "error");
        } finally {
            setMutating(false);
        }
    }, [applySummary, conflictPending, showToast]);

    const updateQuantity = useCallback(
        async (cartItemId, quantity) => {
            setMutating(true);
            try {
                const data = await updateCartItemQuantity(cartItemId, quantity);
                applySummary(data);
                return { ok: true };
            } catch (err) {
                const msg = extractApiError(err, "Could not update quantity.");
                showToast(msg, "error");
                await loadCart();
                return { ok: false, message: msg };
            } finally {
                setMutating(false);
            }
        },
        [applySummary, loadCart, showToast]
    );

    const removeItem = useCallback(
        async (cartItemId) => {
            setMutating(true);
            try {
                const data = await removeCartItem(cartItemId);
                applySummary(data);
                showToast("Item removed from cart.", "info");
                return { ok: true };
            } catch (err) {
                showToast(extractApiError(err, "Could not remove item."), "error");
                return { ok: false };
            } finally {
                setMutating(false);
            }
        },
        [applySummary, showToast]
    );

    const clearCart = useCallback(
        async ({ silent = false } = {}) => {
            setMutating(true);
            try {
                const data = await clearUserCart();
                applySummary(data);
                if (!silent) showToast("Cart cleared.", "info");
                return { ok: true };
            } catch (err) {
                if (!silent) {
                    showToast(extractApiError(err, "Could not clear cart."), "error");
                }
                return { ok: false };
            } finally {
                setMutating(false);
            }
        },
        [applySummary, showToast]
    );

    const resetLocalCart = useCallback(() => {
        setCartState(EMPTY_CART);
        setConflictPending(null);
    }, []);

    return (
        <CartContext.Provider
            value={{
                ...cartState,
                loading,
                mutating,
                conflictPending,
                setConflictPending,
                resolveConflictAndAdd,
                loadCart,
                addToCart,
                updateQuantity,
                removeItem,
                clearCart,
                resetLocalCart,
            }}
        >
            {children}
        </CartContext.Provider>
    );
};

export const useCartContext = () => {
    const ctx = useContext(CartContext);
    if (!ctx) throw new Error("useCartContext must be used inside CartProvider");
    return ctx;
};
