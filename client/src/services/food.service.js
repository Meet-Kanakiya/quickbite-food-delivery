import api from "./api";

export const fetchFoods = async (params = {}) => {
    const { data } = await api.get("/foods", { params });
    return data;
};

export const fetchFoodsByRestaurant = async (restaurantId, params = {}) => {
    const { data } = await api.get(`/foods/restaurant/${restaurantId}`, { params });
    return data;
};

export const fetchFoodsByCategory = async (categoryId, params = {}) => {
    const { data } = await api.get(`/foods/category/${categoryId}`, { params });
    return data;
};

export const fetchFoodById = async (foodId) => {
    const { data } = await api.get(`/foods/${foodId}`);
    return data;
};

export const createFood = async (payload) => {
    const { data } = await api.post("/foods", payload);
    return data;
};

export const updateFood = async (foodId, payload) => {
    const { data } = await api.put(`/foods/${foodId}`, payload);
    return data;
};

export const updateFoodAvailability = async (foodId, isAvailable) => {
    const { data } = await api.patch(`/foods/${foodId}/availability`, { isAvailable });
    return data;
};

export const deleteFood = async (foodId) => {
    const { data } = await api.delete(`/foods/${foodId}`);
    return data;
};
