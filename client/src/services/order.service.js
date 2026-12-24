import api from "./api";

export const createOrder = async ({ deliveryAddressId, paymentMethod }) => {
    const { data } = await api.post("/orders", {
        deliveryAddressId,
        paymentMethod,
    });
    return data;
};

export const fetchMyOrders = async (params = {}) => {
    const { data } = await api.get("/orders", { params });
    return data;
};

export const fetchOrderById = async (orderId) => {
    const { data } = await api.get(`/orders/${orderId}`);
    return data;
};

export const cancelOrder = async (orderId) => {
    const { data } = await api.put(`/orders/${orderId}/cancel`);
    return data;
};

export const fetchRestaurantOrders = async (params = {}) => {
    const { data } = await api.get("/orders/restaurant", { params });
    return data;
};

export const updateOrderStatus = async (orderId, orderStatus) => {
    const { data } = await api.patch(`/orders/${orderId}/status`, { orderStatus });
    return data;
};
