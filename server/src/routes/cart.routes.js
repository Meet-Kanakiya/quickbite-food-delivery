import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import {
    addToCart,
    clearCart,
    getMyCart,
    removeFromCart,
    updateCartItem,
} from "../controllers/cart.controller.js";

const router = express.Router();

router.use(authMiddleware);

router.post("/", addToCart);
router.get("/", getMyCart);
router.put("/:cartItemId", updateCartItem);
router.patch("/:cartItemId", updateCartItem);
router.delete("/:cartItemId", removeFromCart);
router.delete("/", clearCart);

export default router;
