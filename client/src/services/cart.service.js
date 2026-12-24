import api from "./api";

export const fetchCart = async () => {
    const { data } = await api.get("/cart");
    return data;
};

export const addCartItem = async ({ foodId, quantity = 1 }) => {
    const { data } = await api.post("/cart", { foodId, quantity });
    return data;
};

export const updateCartItemQuantity = async (cartItemId, quantity) => {
    const { data } = await api.put(`/cart/${cartItemId}`, { quantity });
    return data;
};

export const removeCartItem = async (cartItemId) => {
    const { data } = await api.delete(`/cart/${cartItemId}`);
    return data;
};

export const clearUserCart = async () => {
    const { data } = await api.delete("/cart");
    return data;
};
