import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    getAdminCategories,
    getAdminFoods,
    getAdminOrders,
    getAdminOverview,
    getAdminRestaurantById,
    getAdminRestaurants,
    getAdminUserById,
    getAdminUsers,
    toggleAdminFoodActive,
    toggleAdminRestaurantActive,
    updateAdminUser,
    updateAdminUserStatus,
    updateRestaurantApproval,
} from "../controllers/admin.controller.js";

const router = express.Router();

// Every admin route requires authenticated live DB user with admin role
router.use(authMiddleware, authorizeRoles("admin"));

router.get("/overview", getAdminOverview);

// User Management
router.get("/users", getAdminUsers);
router.get("/users/:userId", getAdminUserById);
router.patch("/users/:userId", updateAdminUser);
router.patch("/users/:userId/status", updateAdminUserStatus);

// Restaurant Management & Approvals
router.get("/restaurants", getAdminRestaurants);
router.get("/restaurants/:restaurantId", getAdminRestaurantById);
router.patch("/restaurants/:restaurantId/approval", updateRestaurantApproval);
router.patch("/restaurants/:restaurantId/active", toggleAdminRestaurantActive);

// Platform Orders, Categories & Foods
router.get("/orders", getAdminOrders);
router.get("/categories", getAdminCategories);
router.get("/foods", getAdminFoods);
router.patch("/foods/:foodId/active", toggleAdminFoodActive);

export default router;
