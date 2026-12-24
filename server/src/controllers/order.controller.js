import mongoose from "mongoose";
import Order, { ORDER_STATUSES, PAYMENT_METHODS } from "../models/order.model.js";
import Cart from "../models/cart.model.js";
import Food from "../models/food.model.js";
import Category from "../models/category.model.js";
import Address from "../models/address.model.js";
import Restaurant from "../models/restaurant.model.js";
import {
    createHttpError,
    handleControllerError,
    isPlainObject,
    runInTransaction,
} from "../utils/validators.js";

const ALLOWED_ORDER_TRANSITIONS = {
    PLACED: ["CONFIRMED", "CANCELLED"],
    CONFIRMED: ["PREPARING"],
    PREPARING: ["OUT_FOR_DELIVERY"],
    OUT_FOR_DELIVERY: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
};

const ALLOWED_CREATE_ORDER_FIELDS = new Set(["deliveryAddressId", "paymentMethod"]);

export const createOrder = async (req, res) => {
    try {
        const userId = req.user.userId;

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const unexpected = Object.keys(req.body).filter(
            (k) => !ALLOWED_CREATE_ORDER_FIELDS.has(k)
        );
        if (unexpected.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unexpected field(s) not allowed: ${unexpected.join(", ")}.`,
            });
        }

        const { deliveryAddressId, paymentMethod } = req.body;

        if (!deliveryAddressId || !paymentMethod) {
            return res.status(400).json({
                success: false,
                message: "Delivery Address and Payment Method are required.",
            });
        }

        if (
            typeof deliveryAddressId !== "string" ||
            !mongoose.Types.ObjectId.isValid(deliveryAddressId)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid delivery address ID.",
            });
        }

        if (typeof paymentMethod !== "string" || !PAYMENT_METHODS.includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment method. Allowed: COD, ONLINE.",
            });
        }

        const address = await Address.findOne({
            _id: deliveryAddressId,
            userId,
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Delivery address not found.",
            });
        }

        const order = await runInTransaction(async (session) => {
            const cart = await Cart.find({ userId }).session(session);
            if (cart.length === 0) {
                throw createHttpError(400, "Cart is empty.");
            }

            const foodIds = cart.map((item) => item.foodId);
            const foods = await Food.find({ _id: { $in: foodIds } }).session(session);

            if (cart.length !== foods.length || foods.some((f) => f.isActive === false)) {
                throw createHttpError(404, "One or more foods not found.");
            }

            const unavailableFood = foods.find((food) => !food.isAvailable);
            if (unavailableFood) {
                throw createHttpError(
                    400,
                    `${unavailableFood.foodName} is currently unavailable.`
                );
            }

            const restaurantId = foods[0].restaurantId;
            const sameRestaurant = foods.every(
                (food) => food.restaurantId.toString() === restaurantId.toString()
            );
            if (!sameRestaurant) {
                throw createHttpError(400, "All cart items must belong to the same restaurant.");
            }

            const categoryIds = [...new Set(foods.map((f) => f.categoryId.toString()))];
            const activeCategoriesCount = await Category.countDocuments({
                _id: { $in: categoryIds },
                isActive: true,
            }).session(session);
            if (activeCategoriesCount !== categoryIds.length) {
                throw createHttpError(400, "One or more food categories are currently inactive.");
            }

            const restaurant = await Restaurant.findById(restaurantId).session(session);
            if (!restaurant || restaurant.isActive === false) {
                throw createHttpError(404, "Restaurant not found.");
            }
            if (restaurant.status !== "Approved") {
                throw createHttpError(400, "Restaurant is not approved to accept orders.");
            }
            if (!restaurant.isOpen) {
                throw createHttpError(400, "Restaurant is currently closed.");
            }

            const orderItems = foods.map((food) => {
                const cartItem = cart.find(
                    (item) => item.foodId.toString() === food._id.toString()
                );
                return {
                    foodId: food._id,
                    foodName: food.foodName,
                    price: food.price,
                    quantity: cartItem.quantity,
                };
            });

            const subtotal =
                Math.round(
                    orderItems.reduce((total, item) => total + item.price * item.quantity, 0) * 100
                ) / 100;
            const deliveryFee = 0;
            const taxAmount = 0;
            const discountAmount = 0;
            const totalAmount =
                Math.round((subtotal + deliveryFee + taxAmount - discountAmount) * 100) / 100;

            const [createdOrder] = await Order.create(
                [
                    {
                        userId,
                        restaurantId,
                        items: orderItems,
                        subtotal,
                        deliveryFee,
                        taxAmount,
                        discountAmount,
                        totalAmount,
                        deliveryAddress: {
                            addressId: address._id,
                            name: address.name,
                            phone: address.phone,
                            street: address.street,
                            city: address.city,
                            state: address.state,
                            pincode: address.pincode,
                        },
                        paymentMethod,
                        paymentStatus: "PENDING",
                        orderStatus: "PLACED",
                    },
                ],
                { session }
            );

            await Cart.deleteMany({ userId }, { session });

            return createdOrder;
        });

        return res.status(201).json({
            success: true,
            message: "Order created successfully.",
            order,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getMyOrders = async (req, res) => {
    try {
        const userId = req.user.userId;
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const rawLimit = Number.parseInt(req.query.limit, 10) || 20;
        const limit = Math.min(50, Math.max(1, rawLimit));
        const skip = (page - 1) * limit;

        const filter = { userId };
        if (req.query.orderStatus !== undefined) {
            if (!ORDER_STATUSES.includes(req.query.orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid orderStatus filter.",
                });
            }
            filter.orderStatus = req.query.orderStatus;
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .populate("restaurantId", "restaurantName logo")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Order.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: orders.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            orders,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getRestaurantOrders = async (req, res) => {
    try {
        const userId = req.user.userId;
        const isAdmin = req.user.role === "admin";
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const rawLimit = Number.parseInt(req.query.limit, 10) || 20;
        const limit = Math.min(50, Math.max(1, rawLimit));
        const skip = (page - 1) * limit;

        let filter = {};
        let restaurantCount = 0;

        if (req.query.restaurantId !== undefined) {
            if (
                typeof req.query.restaurantId !== "string" ||
                !mongoose.Types.ObjectId.isValid(req.query.restaurantId)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant ID.",
                });
            }

            const restaurant = await Restaurant.findById(req.query.restaurantId);
            if (!restaurant) {
                return res.status(404).json({
                    success: false,
                    message: "Restaurant not found.",
                });
            }

            if (!isAdmin && restaurant.ownerId.toString() !== userId) {
                return res.status(403).json({
                    success: false,
                    message: "You are not authorized to view orders for this restaurant.",
                });
            }

            filter.restaurantId = restaurant._id;
            restaurantCount = 1;
        } else {
            const ownedRestaurants = await Restaurant.find({ ownerId: userId }).select("_id");

            if (!isAdmin && ownedRestaurants.length === 0) {
                return res.status(404).json({
                    success: false,
                    message: "Restaurant not found.",
                });
            }

            if (!isAdmin) {
                filter.restaurantId = { $in: ownedRestaurants.map((r) => r._id) };
                restaurantCount = ownedRestaurants.length;
            } else {
                restaurantCount = await Restaurant.countDocuments();
            }
        }

        if (req.query.orderStatus !== undefined) {
            if (!ORDER_STATUSES.includes(req.query.orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid orderStatus filter.",
                });
            }
            filter.orderStatus = req.query.orderStatus;
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .populate("restaurantId", "restaurantName logo")
                .populate("userId", "name")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Order.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: orders.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            restaurantCount,
            orders,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getOrderById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }

        const order = await Order.findById(orderId)
            .populate("restaurantId", "restaurantName ownerId logo")
            .populate("userId", "name");

        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        const isCustomer = order.userId?._id?.toString() === userId || order.userId?.toString() === userId;
        const isRestaurantOwner = order.restaurantId?.ownerId?.toString() === userId;
        const isAdmin = req.user.role === "admin";

        if (!isCustomer && !isRestaurantOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this order.",
            });
        }

        return res.status(200).json({
            success: true,
            order,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const cancelOrder = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        if (order.userId.toString() !== userId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to cancel this order.",
            });
        }

        if (order.orderStatus !== "PLACED") {
            return res.status(400).json({
                success: false,
                message: "Order cannot be cancelled at this stage.",
            });
        }

        order.orderStatus = "CANCELLED";
        order.cancelledBy = "customer";
        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order successfully cancelled.",
            order,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const updateOrderStatus = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { orderId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(orderId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const unexpected = Object.keys(req.body).filter((k) => k !== "orderStatus");
        if (unexpected.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unexpected field(s) not allowed: ${unexpected.join(", ")}.`,
            });
        }

        const { orderStatus } = req.body;
        if (typeof orderStatus !== "string" || !ORDER_STATUSES.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: "Invalid order status.",
            });
        }

        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({
                success: false,
                message: "Order not found.",
            });
        }

        const restaurant = await Restaurant.findById(order.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        const isOwner = restaurant.ownerId.toString() === userId;
        const isAdmin = req.user.role === "admin";
        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this order.",
            });
        }

        const currentStatus = order.orderStatus;
        if (!ALLOWED_ORDER_TRANSITIONS[currentStatus]?.includes(orderStatus)) {
            return res.status(400).json({
                success: false,
                message: `Order cannot be changed from ${currentStatus} to ${orderStatus}.`,
            });
        }

        order.orderStatus = orderStatus;
        if (orderStatus === "DELIVERED" && order.paymentMethod === "COD") {
            order.paymentStatus = "PAID";
        }
        if (orderStatus === "CANCELLED") {
            order.cancelledBy = isAdmin && !isOwner ? "admin" : "restaurantOwner";
        }

        await order.save();

        return res.status(200).json({
            success: true,
            message: "Order status updated successfully.",
            order,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
