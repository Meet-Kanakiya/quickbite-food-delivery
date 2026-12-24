import api from "./api";

export const fetchRestaurants = async (params = {}) => {
    const { data } = await api.get("/restaurants", { params });
    return data;
};

export const fetchRestaurantById = async (restaurantId) => {
    const { data } = await api.get(`/restaurants/${restaurantId}`);
    return data;
};

export const fetchMyRestaurants = async () => {
    const { data } = await api.get("/restaurants/my");
    return data;
};

export const createRestaurant = async (payload) => {
    const { data } = await api.post("/restaurants", payload);
    return data;
};

export const updateRestaurant = async (restaurantId, payload) => {
    const { data } = await api.put(`/restaurants/${restaurantId}`, payload);
    return data;
};

export const toggleRestaurantOpen = async (restaurantId, isOpen) => {
    const { data } = await api.patch(`/restaurants/${restaurantId}/open`, { isOpen });
    return data;
};

export const deleteRestaurant = async (restaurantId) => {
    const { data } = await api.delete(`/restaurants/${restaurantId}`);
    return data;
};
