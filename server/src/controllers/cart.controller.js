import mongoose from "mongoose";
import Cart from "../models/cart.model.js";
import Food from "../models/food.model.js";
import Category from "../models/category.model.js";
import Restaurant from "../models/restaurant.model.js";
import {
    createHttpError,
    handleControllerError,
    isPlainObject,
} from "../utils/validators.js";

const MAX_ITEM_QUANTITY = 99;

const parseValidQuantity = (rawQuantity, { allowDefault = false } = {}) => {
    if (rawQuantity === undefined && allowDefault) {
        return 1;
    }
    if (
        typeof rawQuantity !== "number" ||
        !Number.isInteger(rawQuantity) ||
        rawQuantity < 1 ||
        rawQuantity > MAX_ITEM_QUANTITY
    ) {
        throw createHttpError(
            400,
            `Quantity must be a positive integer between 1 and ${MAX_ITEM_QUANTITY}.`
        );
    }
    return rawQuantity;
};

const buildCartSummary = async (userId) => {
    const rawItems = await Cart.find({ userId })
        .populate({
            path: "foodId",
            select: "foodName price image isAvailable isActive restaurantId categoryId",
            populate: {
                path: "restaurantId",
                select: "restaurantName logo isOpen isActive status",
            },
        })
        .sort({ createdAt: 1 });

    const staleIds = [];
    const items = [];
    let subtotal = 0;
    let totalItems = 0;
    let restaurant = null;

    for (const item of rawItems) {
        const food = item.foodId;
        if (!food || food.isActive === false) {
            staleIds.push(item._id);
            continue;
        }

        const unitPrice = food.price;
        const itemTotal = Math.round(unitPrice * item.quantity * 100) / 100;

        if (item.price !== unitPrice) {
            await Cart.updateOne({ _id: item._id }, { $set: { price: unitPrice } });
        }

        if (!restaurant && food.restaurantId) {
            restaurant = {
                _id: food.restaurantId._id,
                restaurantName: food.restaurantId.restaurantName,
                logo: food.restaurantId.logo,
                isOpen: food.restaurantId.isOpen,
                isActive: food.restaurantId.isActive,
                status: food.restaurantId.status,
            };
        }

        subtotal = Math.round((subtotal + itemTotal) * 100) / 100;
        totalItems += item.quantity;

        items.push({
            _id: item._id,
            userId: item.userId,
            foodId: {
                _id: food._id,
                foodName: food.foodName,
                price: unitPrice,
                image: food.image,
                isAvailable: food.isAvailable,
                restaurantId: food.restaurantId?._id || food.restaurantId,
                categoryId: food.categoryId,
            },
            price: unitPrice,
            quantity: item.quantity,
            itemTotal,
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
        });
    }

    if (staleIds.length > 0) {
        await Cart.deleteMany({ _id: { $in: staleIds }, userId });
    }

    return {
        cart: items,
        itemCount: items.length,
        totalItems,
        subtotal,
        totalAmount: subtotal,
        restaurant,
    };
};

export const addToCart = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const allowedFields = new Set(["foodId", "quantity"]);
        const unexpected = Object.keys(req.body).filter((k) => !allowedFields.has(k));
        if (unexpected.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unexpected field(s) not allowed: ${unexpected.join(", ")}.`,
            });
        }

        const { foodId, quantity } = req.body;

        if (!foodId || typeof foodId !== "string" || !mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Valid food ID is required.",
            });
        }

        const parsedQty = parseValidQuantity(quantity, { allowDefault: true });

        const food = await Food.findById(foodId);
        if (!food || food.isActive === false) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        if (!food.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Food is currently unavailable.",
            });
        }

        const category = await Category.findById(food.categoryId);
        if (!category || !category.isActive) {
            return res.status(400).json({
                success: false,
                message: "Food category is currently unavailable.",
            });
        }

        const restaurant = await Restaurant.findById(food.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        if (restaurant.isActive === false || restaurant.status !== "Approved") {
            return res.status(400).json({
                success: false,
                message: "Restaurant is currently not accepting orders.",
            });
        }

        // Enforce single-restaurant-per-cart rule
        const existingCartItems = await Cart.find({ userId }).populate("foodId", "restaurantId isActive");
        const activeOtherRestaurantItem = existingCartItems.find(
            (item) =>
                item.foodId &&
                item.foodId.isActive !== false &&
                item.foodId.restaurantId.toString() !== food.restaurantId.toString()
        );

        if (activeOtherRestaurantItem) {
            return res.status(400).json({
                success: false,
                message:
                    "All cart items must belong to the same restaurant. Clear your cart before adding items from another restaurant.",
            });
        }

        const existingCartItem = await Cart.findOne({ userId, foodId });

        if (existingCartItem) {
            const nextQty = existingCartItem.quantity + parsedQty;
            if (nextQty > MAX_ITEM_QUANTITY) {
                return res.status(400).json({
                    success: false,
                    message: `Maximum quantity per item is ${MAX_ITEM_QUANTITY}.`,
                });
            }

            existingCartItem.quantity = nextQty;
            existingCartItem.price = food.price;
            await existingCartItem.save();

            const summary = await buildCartSummary(userId);
            return res.status(200).json({
                success: true,
                message: "Cart quantity updated successfully.",
                cartItem: existingCartItem,
                ...summary,
            });
        }

        const cartItem = await Cart.create({
            userId,
            foodId,
            price: food.price,
            quantity: parsedQty,
        });

        const summary = await buildCartSummary(userId);
        return res.status(201).json({
            success: true,
            message: "Item added to cart successfully.",
            cartItem,
            ...summary,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getMyCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const summary = await buildCartSummary(userId);

        return res.status(200).json({
            success: true,
            ...summary,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const updateCartItem = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { cartItemId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(cartItemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const unexpected = Object.keys(req.body).filter((k) => k !== "quantity");
        if (unexpected.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unexpected field(s) not allowed: ${unexpected.join(", ")}.`,
            });
        }

        const parsedQty = parseValidQuantity(req.body.quantity, { allowDefault: false });

        const cartItem = await Cart.findOne({
            _id: cartItemId,
            userId,
        });

        if (!cartItem) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found.",
            });
        }

        const food = await Food.findById(cartItem.foodId);
        if (!food || food.isActive === false) {
            await Cart.deleteOne({ _id: cartItemId, userId });
            return res.status(404).json({
                success: false,
                message: "Food is no longer available and was removed from your cart.",
            });
        }

        if (!food.isAvailable) {
            return res.status(400).json({
                success: false,
                message: "Food is currently unavailable.",
            });
        }

        cartItem.quantity = parsedQty;
        cartItem.price = food.price;
        await cartItem.save();

        const summary = await buildCartSummary(userId);
        return res.status(200).json({
            success: true,
            message: "Cart updated successfully.",
            cartItem,
            ...summary,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const removeFromCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { cartItemId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(cartItemId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid cart item ID.",
            });
        }

        const deleted = await Cart.findOneAndDelete({
            _id: cartItemId,
            userId,
        });

        if (!deleted) {
            return res.status(404).json({
                success: false,
                message: "Cart item not found.",
            });
        }

        const summary = await buildCartSummary(userId);
        return res.status(200).json({
            success: true,
            message: "Cart item removed successfully.",
            ...summary,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const clearCart = async (req, res) => {
    try {
        const userId = req.user.userId;
        const result = await Cart.deleteMany({ userId });

        return res.status(200).json({
            success: true,
            message: "Cart cleared successfully.",
            deletedCount: result.deletedCount,
            cart: [],
            itemCount: 0,
            totalItems: 0,
            subtotal: 0,
            totalAmount: 0,
            restaurant: null,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
