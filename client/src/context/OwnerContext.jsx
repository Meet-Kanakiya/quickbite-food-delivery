import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { fetchMyRestaurants } from "../services/restaurant.service";
import { extractApiError } from "../services/api";
import useAuth from "../hooks/useAuth";

const OwnerContext = createContext(null);

export const OwnerProvider = ({ children }) => {
    const { isAuthenticated, isOwner } = useAuth();
    const [restaurants, setRestaurants] = useState([]);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState("ALL");
    const [loadingRestaurants, setLoadingRestaurants] = useState(true);
    const [restaurantsError, setRestaurantsError] = useState("");

    const refreshRestaurants = useCallback(async () => {
        if (!isAuthenticated || !isOwner) {
            setRestaurants([]);
            setLoadingRestaurants(false);
            return [];
        }
        setLoadingRestaurants(true);
        setRestaurantsError("");
        try {
            const res = await fetchMyRestaurants();
            const list = res?.restaurants || [];
            setRestaurants(list);
            setSelectedRestaurantId((prev) => {
                if (prev === "ALL") return "ALL";
                if (list.some((r) => r._id === prev)) return prev;
                return list[0]?._id || "ALL";
            });
            return list;
        } catch (err) {
            setRestaurantsError(extractApiError(err, "Failed to load your restaurants."));
            return [];
        } finally {
            setLoadingRestaurants(false);
        }
    }, [isAuthenticated, isOwner]);

    useEffect(() => {
        refreshRestaurants();
    }, [refreshRestaurants]);

    const activeSingleRestaurant =
        selectedRestaurantId === "ALL"
            ? restaurants[0] || null
            : restaurants.find((r) => r._id === selectedRestaurantId) || restaurants[0] || null;

    return (
        <OwnerContext.Provider
            value={{
                restaurants,
                selectedRestaurantId,
                setSelectedRestaurantId,
                activeSingleRestaurant,
                loadingRestaurants,
                restaurantsError,
                refreshRestaurants,
            }}
        >
            {children}
        </OwnerContext.Provider>
    );
};

export const useOwner = () => {
    const ctx = useContext(OwnerContext);
    if (!ctx) throw new Error("useOwner must be used inside OwnerProvider");
    return ctx;
};
