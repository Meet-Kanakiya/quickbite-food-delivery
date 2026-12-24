import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
    clearStoredAuth,
    extractApiError,
    getStoredToken,
    getStoredUser,
    setStoredAuth,
} from "../services/api";
import {
    fetchProfile,
    loginUser as loginApi,
    registerCustomer as registerApi,
} from "../services/auth.service";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [token, setToken] = useState(() => getStoredToken());
    const [user, setUser] = useState(() => getStoredUser());
    const [loading, setLoading] = useState(() =>
        Boolean(getStoredToken() && !getStoredUser())
    );

    const logout = useCallback(() => {
        clearStoredAuth();
        setToken(null);
        setUser(null);
    }, []);

    const refreshProfile = useCallback(async () => {
        const storedToken = getStoredToken();
        if (!storedToken) {
            setLoading(false);
            return null;
        }
        try {
            const data = await fetchProfile();
            if (getStoredToken() !== storedToken) return null;
            if (data?.user) {
                setStoredAuth(storedToken, data.user);
                setUser(data.user);
                return data.user;
            }
            return null;
        } catch (err) {
            if (err?.response?.status === 401 || err?.response?.status === 403) {
                logout();
            }
            return null;
        } finally {
            setLoading(false);
        }
    }, [logout]);

    useEffect(() => {
        refreshProfile();
    }, [refreshProfile]);

    useEffect(() => {
        const handleAuthExpired = () => {
            logout();
        };
        window.addEventListener("quickbite:auth-expired", handleAuthExpired);
        return () =>
            window.removeEventListener("quickbite:auth-expired", handleAuthExpired);
    }, [logout]);

    const login = useCallback(
        async (credentials, { allowedRoles = ["customer"] } = {}) => {
            const data = await loginApi(credentials);
            if (!data?.token || !data?.user) {
                throw new Error("Invalid authentication response from server.");
            }
            if (!allowedRoles.includes(data.user.role)) {
                clearStoredAuth();
                const portalLabel = allowedRoles.includes("admin")
                    ? "QuickBite Administrators"
                    : allowedRoles.includes("restaurantOwner")
                    ? "Restaurant Owners"
                    : "QuickBite customers";
                throw new Error(
                    `This portal is for ${portalLabel} only. Your account role (${data.user.role}) cannot sign in here.`
                );
            }
            setStoredAuth(data.token, data.user);
            setToken(data.token);
            setUser(data.user);
            try {
                const profileData = await fetchProfile();
                if (getStoredToken() !== data.token) return data;
                if (profileData?.user) {
                    setStoredAuth(data.token, profileData.user);
                    setUser(profileData.user);
                    return { ...data, user: profileData.user };
                }
            } catch {
                // Keep login response user if profile sync fails momentarily
            }
            return data;
        },
        []
    );

    const register = useCallback(async (payload) => {
        try {
            return await registerApi(payload);
        } catch (err) {
            throw new Error(extractApiError(err, "Registration failed."));
        }
    }, []);

    const isAuthenticated = Boolean(token && user);
    const isCustomer = Boolean(user && user.role === "customer");
    const isOwner = Boolean(user && user.role === "restaurantOwner");
    const isAdmin = Boolean(user && user.role === "admin");

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                loading,
                isAuthenticated,
                isCustomer,
                isOwner,
                isAdmin,
                login,
                register,
                logout,
                refreshProfile,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuthContext = () => {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuthContext must be used inside AuthProvider");
    return ctx;
};
