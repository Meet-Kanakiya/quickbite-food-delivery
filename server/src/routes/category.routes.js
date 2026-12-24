import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    createCategory,
    deleteCategory,
    getAllCategories,
    getCategoryById,
    getRestaurantCategories,
    updateCategory,
} from "../controllers/category.controller.js";

const router = express.Router();

// Public discovery routes
router.get("/", getAllCategories);
router.get("/restaurant/:restaurantId", getRestaurantCategories);
router.get("/:categoryId", getCategoryById);

// Protected management routes
router.post(
    "/",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    createCategory
);

router.put(
    "/:categoryId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateCategory
);

router.patch(
    "/:categoryId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    updateCategory
);

router.delete(
    "/:categoryId",
    authMiddleware,
    authorizeRoles("restaurantOwner", "admin"),
    deleteCategory
);

export default router;
