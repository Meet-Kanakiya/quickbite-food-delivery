import api from "./api";

export const fetchCategories = async (params = {}) => {
    const { data } = await api.get("/categories", { params });
    return data;
};

export const fetchCategoriesByRestaurant = async (restaurantId, params = {}) => {
    const { data } = await api.get(`/categories/restaurant/${restaurantId}`, { params });
    return data;
};

export const fetchCategoryById = async (categoryId) => {
    const { data } = await api.get(`/categories/${categoryId}`);
    return data;
};

export const createCategory = async (payload) => {
    const { data } = await api.post("/categories", payload);
    return data;
};

export const updateCategory = async (categoryId, payload) => {
    const { data } = await api.put(`/categories/${categoryId}`, payload);
    return data;
};

export const deleteCategory = async (categoryId) => {
    const { data } = await api.delete(`/categories/${categoryId}`);
    return data;
};
