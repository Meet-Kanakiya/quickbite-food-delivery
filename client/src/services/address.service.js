import api from "./api";

export const fetchAddresses = async () => {
    const { data } = await api.get("/addresses");
    return data;
};

export const fetchAddressById = async (addressId) => {
    const { data } = await api.get(`/addresses/${addressId}`);
    return data;
};

export const createAddress = async (payload) => {
    const { data } = await api.post("/addresses", payload);
    return data;
};

export const updateAddress = async (addressId, payload) => {
    const { data } = await api.put(`/addresses/${addressId}`, payload);
    return data;
};

export const setDefaultAddress = async (addressId) => {
    const { data } = await api.patch(`/addresses/${addressId}/default`);
    return data;
};

export const deleteAddress = async (addressId) => {
    const { data } = await api.delete(`/addresses/${addressId}`);
    return data;
};
