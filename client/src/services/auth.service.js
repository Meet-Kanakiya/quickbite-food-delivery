import api from "./api";

export const registerCustomer = async ({ name, email, phoneNumber, password }) => {
    const { data } = await api.post("/auth/register", {
        name,
        email,
        phoneNumber,
        password,
        role: "customer",
    });
    return data;
};

export const loginUser = async ({ email, password }) => {
    const { data } = await api.post("/auth/login", { email, password });
    return data;
};

export const fetchProfile = async () => {
    const { data } = await api.get("/auth/profile");
    return data;
};
