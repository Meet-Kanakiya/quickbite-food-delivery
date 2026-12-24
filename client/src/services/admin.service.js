import api from "./api";

export const fetchAdminOverview = async (params = {}) => {
    const { data } = await api.get("/admin/overview", { params });
    return data;
};

// Users
export const fetchAdminUsers = async (params = {}) => {
    const { data } = await api.get("/admin/users", { params });
    return data;
};

export const fetchAdminUserById = async (userId) => {
    const { data } = await api.get(`/admin/users/${userId}`);
    return data;
};

export const updateAdminUser = async (userId, payload) => {
    const { data } = await api.patch(`/admin/users/${userId}`, payload);
    return data;
};

export const updateAdminUserStatus = async (userId, isActive) => {
    const { data } = await api.patch(`/admin/users/${userId}/status`, { isActive });
    return data;
};

// Restaurants
export const fetchAdminRestaurants = async (params = {}) => {
    const { data } = await api.get("/admin/restaurants", { params });
    return data;
};

export const fetchAdminRestaurantById = async (restaurantId) => {
    const { data } = await api.get(`/admin/restaurants/${restaurantId}`);
    return data;
};

export const approveOrRejectRestaurant = async (restaurantId, payload) => {
    const { data } = await api.patch(`/admin/restaurants/${restaurantId}/approval`, payload);
    return data;
};

export const toggleAdminRestaurantActive = async (restaurantId, isActive) => {
    const { data } = await api.patch(`/admin/restaurants/${restaurantId}/active`, { isActive });
    return data;
};

// Orders, Categories & Foods
export const fetchAdminOrders = async (params = {}) => {
    const { data } = await api.get("/admin/orders", { params });
    return data;
};

export const fetchAdminCategories = async (params = {}) => {
    const { data } = await api.get("/admin/categories", { params });
    return data;
};

export const fetchAdminFoods = async (params = {}) => {
    const { data } = await api.get("/admin/foods", { params });
    return data;
};

export const toggleAdminFoodActive = async (foodId, isActive) => {
    const { data } = await api.patch(`/admin/foods/${foodId}/active`, { isActive });
    return data;
};
