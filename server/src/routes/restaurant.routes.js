import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    createRestaurant,
    deleteRestaurant,
    getAllRestaurants,
    getMyRestaurants,
    getRestaurantById,
    toggleRestaurantOpen,
    updateRestaurant,
} from "../controllers/restaurant.controller.js";

const router = express.Router();

// Public discovery routes
router.get("/", getAllRestaurants);

// Protected owner route (must be declared before /:restaurantId)
router.get(
    "/my",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    getMyRestaurants
);

// Public detail route (owner/admin with Bearer token can also view pending/inactive)
router.get("/:restaurantId", getRestaurantById);

// Protected management routes
router.post(
    "/",
    authMiddleware,
    authorizeRoles("restaurantOwner"),
    createRestaurant
);

router.put(
    "/:restaurantId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateRestaurant
);

router.patch(
    "/:restaurantId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateRestaurant
);

router.patch(
    "/:restaurantId/open",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    toggleRestaurantOpen
);

router.delete(
    "/:restaurantId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    deleteRestaurant
);

export default router;
