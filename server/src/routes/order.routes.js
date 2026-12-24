import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    cancelOrder,
    createOrder,
    getMyOrders,
    getOrderById,
    getRestaurantOrders,
    updateOrderStatus,
} from "../controllers/order.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", createOrder);
router.get("/", getMyOrders);

// Static route MUST be mounted before /:orderId
router.get(
    "/restaurant",
    authorizeRoles("restaurantOwner", "admin"),
    getRestaurantOrders
);

router.get("/:orderId", getOrderById);
router.put("/:orderId/cancel", cancelOrder);
router.patch("/:orderId/cancel", cancelOrder);

router.patch(
    "/:orderId/status",
    authorizeRoles("restaurantOwner", "admin"),
    updateOrderStatus
);

export default router;
