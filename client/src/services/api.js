import axios from "axios";

const API_BASE_URL =
    import.meta.env.VITE_API_BASE_URL?.trim() || "http://localhost:5000/api";

const TOKEN_KEY = "quickbite_token";
const USER_KEY = "quickbite_user";

export const getStoredToken = () => localStorage.getItem(TOKEN_KEY);

export const setStoredAuth = (token, user) => {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    if (user) localStorage.setItem(USER_KEY, JSON.stringify(user));
};

export const clearStoredAuth = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
};

export const getStoredUser = () => {
    try {
        const raw = localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
};

export const extractApiError = (error, fallback = "Something went wrong. Please try again.") => {
    if (error?.response?.data?.message) {
        return error.response.data.message;
    }
    if (error?.code === "ECONNABORTED") {
        return "Request timed out. Please check your connection.";
    }
    if (error?.message === "Network Error") {
        return "Unable to connect to QuickBite server. Please ensure the backend is running.";
    }
    return error?.message || fallback;
};

const api = axios.create({
    baseURL: API_BASE_URL,
    timeout: 15000,
    headers: {
        "Content-Type": "application/json",
    },
});

api.interceptors.request.use(
    (config) => {
        const token = getStoredToken();
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => Promise.reject(error)
);

api.interceptors.response.use(
    (response) => response,
    (error) => {
        const status = error?.response?.status;
        const url = error?.config?.url || "";
        const isAuthCredentialEndpoint =
            url.includes("/auth/login") || url.includes("/auth/register");

        if (status === 401 && !isAuthCredentialEndpoint && getStoredToken()) {
            clearStoredAuth();
            window.dispatchEvent(new CustomEvent("quickbite:auth-expired"));
        }

        return Promise.reject(error);
    }
);

export default api;
