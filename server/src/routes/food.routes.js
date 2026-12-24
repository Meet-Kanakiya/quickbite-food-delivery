import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    createFood,
    deleteFood,
    getAllFoods,
    getFoodById,
    getFoodsByCategory,
    getRestaurantFoods,
    updateFood,
    updateFoodAvailability,
} from "../controllers/food.controller.js";

const router = express.Router();

// Public discovery routes (static prefixes must precede /:foodId)
router.get("/", getAllFoods);
router.get("/restaurant/:restaurantId", getRestaurantFoods);
router.get("/category/:categoryId", getFoodsByCategory);
router.get("/:foodId", getFoodById);

// Protected management routes
router.post(
    "/",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    createFood
);

router.put(
    "/:foodId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateFood
);

router.patch(
    "/:foodId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateFood
);

router.patch(
    "/:foodId/availability",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateFoodAvailability
);

router.delete(
    "/:foodId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    deleteFood
);

export default router;
