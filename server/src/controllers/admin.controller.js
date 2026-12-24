import mongoose from "mongoose";
import User, { USER_ROLES } from "../models/user.model.js";
import Restaurant, { RESTAURANT_STATUSES } from "../models/restaurant.model.js";
import Category from "../models/category.model.js";
import Food from "../models/food.model.js";
import Order, { ORDER_STATUSES, PAYMENT_STATUSES } from "../models/order.model.js";
import { isPlainObject, normalizeAndValidatePhone } from "../utils/validators.js";

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createHttpError = (statusCode, message) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

const handleError = (res, error) => {
    if (error?.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }
    if (error?.code === 11000) {
        const field = Object.keys(error.keyPattern || error.keyValue || {})[0] || "field";
        return res.status(409).json({
            success: false,
            message: `Duplicate value for ${field}.`,
        });
    }
    console.error(error?.message || error);
    return res.status(500).json({
        success: false,
        message: "Internal Server Error.",
    });
};

const parsePagination = (query, defaultLimit = 20, maxLimit = 50) => {
    const page = Math.max(1, Number.parseInt(query.page, 10) || 1);
    const rawLimit = Number.parseInt(query.limit, 10) || defaultLimit;
    const limit = Math.min(maxLimit, Math.max(1, rawLimit));
    const skip = (page - 1) * limit;
    return { page, limit, skip };
};

const formatMonthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;

const formatMonthLabel = (date) =>
    date.toLocaleDateString("en-IN", { month: "short", year: "2-digit" });

// ─── Overview & Analytics ────────────────────────────────────────────────────

export const getAdminOverview = async (req, res) => {
    try {
        const requestedMonths = Number.parseInt(req.query.months, 10);
        const monthsCount = requestedMonths === 12 ? 12 : 6;

        const now = new Date();
        const startWindow = new Date(now.getFullYear(), now.getMonth() - (monthsCount - 1), 1);

        const [
            totalUsers,
            customerCount,
            ownerCount,
            adminCount,
            inactiveUsersCount,
            totalRestaurants,
            pendingRestaurantsCount,
            approvedRestaurantsCount,
            rejectedRestaurantsCount,
            inactiveRestaurantsCount,
            totalCategories,
            totalFoods,
            availableFoodsCount,
            totalOrders,
            deliveredOrdersCount,
            cancelledOrdersCount,
            pendingRestaurants,
            orderAggregates,
            statusDistributionRaw,
            topRestaurantsRaw,
            topFoodsRaw,
            monthlyUsersRaw,
            monthlyOrdersRaw,
            monthlyRestaurantsRaw,
        ] = await Promise.all([
            User.countDocuments(),
            User.countDocuments({ role: "customer" }),
            User.countDocuments({ role: "restaurantOwner" }),
            User.countDocuments({ role: "admin" }),
            User.countDocuments({ isActive: false }),
            Restaurant.countDocuments(),
            Restaurant.countDocuments({ status: "Pending" }),
            Restaurant.countDocuments({ status: "Approved" }),
            Restaurant.countDocuments({ status: "Rejected" }),
            Restaurant.countDocuments({ isActive: false }),
            Category.countDocuments(),
            Food.countDocuments({ isActive: { $ne: false } }),
            Food.countDocuments({ isActive: { $ne: false }, isAvailable: true }),
            Order.countDocuments(),
            Order.countDocuments({ orderStatus: "DELIVERED" }),
            Order.countDocuments({ orderStatus: "CANCELLED" }),
            Restaurant.find({ status: "Pending" })
                .populate("ownerId", "name email phoneNumber")
                .populate("addressId", "addressType street landmark city state pincode")
                .sort({ createdAt: -1 })
                .limit(50),
            Order.aggregate([
                {
                    $group: {
                        _id: null,
                        grossOrderValue: {
                            $sum: {
                                $cond: [{ $ne: ["$orderStatus", "CANCELLED"] }, "$totalAmount", 0],
                            },
                        },
                        deliveredOrderValue: {
                            $sum: {
                                $cond: [{ $eq: ["$orderStatus", "DELIVERED"] }, "$totalAmount", 0],
                            },
                        },
                        paidOrderValue: {
                            $sum: {
                                $cond: [
                                    {
                                        $and: [
                                            { $ne: ["$orderStatus", "CANCELLED"] },
                                            { $eq: ["$paymentStatus", "PAID"] },
                                        ],
                                    },
                                    "$totalAmount",
                                    0,
                                ],
                            },
                        },
                    },
                },
            ]),
            Order.aggregate([{ $group: { _id: "$orderStatus", count: { $sum: 1 } } }]),
            Order.aggregate([
                { $match: { orderStatus: { $ne: "CANCELLED" } } },
                {
                    $group: {
                        _id: "$restaurantId",
                        orders: { $sum: 1 },
                        grossRevenue: { $sum: "$totalAmount" },
                    },
                },
                { $sort: { grossRevenue: -1, orders: -1 } },
                { $limit: 5 },
                {
                    $lookup: {
                        from: "restaurants",
                        localField: "_id",
                        foreignField: "_id",
                        as: "restaurant",
                    },
                },
                { $unwind: { path: "$restaurant", preserveNullAndEmptyArrays: true } },
                {
                    $project: {
                        restaurantId: "$_id",
                        restaurantName: { $ifNull: ["$restaurant.restaurantName", "Unknown Restaurant"] },
                        status: "$restaurant.status",
                        orders: 1,
                        grossRevenue: 1,
                    },
                },
            ]),
            Order.aggregate([
                { $match: { orderStatus: { $ne: "CANCELLED" } } },
                { $unwind: "$items" },
                {
                    $group: {
                        _id: "$items.foodId",
                        foodName: { $first: "$items.foodName" },
                        quantity: { $sum: "$items.quantity" },
                        grossRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
                    },
                },
                { $sort: { quantity: -1, grossRevenue: -1 } },
                { $limit: 5 },
            ]),
            User.aggregate([
                { $match: { createdAt: { $gte: startWindow } } },
                {
                    $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" },
                        },
                        count: { $sum: 1 },
                    },
                },
            ]),
            Order.aggregate([
                { $match: { createdAt: { $gte: startWindow } } },
                {
                    $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" },
                        },
                        orders: { $sum: 1 },
                        grossRevenue: {
                            $sum: {
                                $cond: [{ $ne: ["$orderStatus", "CANCELLED"] }, "$totalAmount", 0],
                            },
                        },
                    },
                },
            ]),
            Restaurant.aggregate([
                { $match: { createdAt: { $gte: startWindow } } },
                {
                    $group: {
                        _id: {
                            year: { $year: "$createdAt" },
                            month: { $month: "$createdAt" },
                        },
                        count: { $sum: 1 },
                    },
                },
            ]),
        ]);

        const bucketMap = new Map();
        const monthlySeries = [];
        for (let i = monthsCount - 1; i >= 0; i -= 1) {
            const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
            const key = formatMonthKey(d);
            const entry = {
                key,
                label: formatMonthLabel(d),
                users: 0,
                orders: 0,
                restaurants: 0,
                grossRevenue: 0,
            };
            bucketMap.set(key, entry);
            monthlySeries.push(entry);
        }

        const rawKey = (idObj) => `${idObj.year}-${String(idObj.month).padStart(2, "0")}`;
        monthlyUsersRaw.forEach((row) => {
            const b = bucketMap.get(rawKey(row._id));
            if (b) b.users = row.count;
        });
        monthlyRestaurantsRaw.forEach((row) => {
            const b = bucketMap.get(rawKey(row._id));
            if (b) b.restaurants = row.count;
        });
        monthlyOrdersRaw.forEach((row) => {
            const b = bucketMap.get(rawKey(row._id));
            if (b) {
                b.orders = row.orders;
                b.grossRevenue = Math.round((row.grossRevenue || 0) * 100) / 100;
            }
        });

        const statusCountMap = {};
        ORDER_STATUSES.forEach((s) => {
            statusCountMap[s] = 0;
        });
        statusDistributionRaw.forEach((row) => {
            if (statusCountMap[row._id] !== undefined) {
                statusCountMap[row._id] = row.count;
            }
        });

        const fin = orderAggregates[0] || {
            grossOrderValue: 0,
            deliveredOrderValue: 0,
            paidOrderValue: 0,
        };

        const activeOrdersCount =
            totalOrders - deliveredOrdersCount - cancelledOrdersCount;

        return res.status(200).json({
            success: true,
            summary: {
                users: {
                    total: totalUsers,
                    customers: customerCount,
                    restaurantOwners: ownerCount,
                    admins: adminCount,
                    active: totalUsers - inactiveUsersCount,
                    inactive: inactiveUsersCount,
                },
                restaurants: {
                    total: totalRestaurants,
                    pending: pendingRestaurantsCount,
                    approved: approvedRestaurantsCount,
                    rejected: rejectedRestaurantsCount,
                    active: totalRestaurants - inactiveRestaurantsCount,
                    inactive: inactiveRestaurantsCount,
                },
                categories: {
                    total: totalCategories,
                },
                foods: {
                    totalActive: totalFoods,
                    available: availableFoodsCount,
                },
                orders: {
                    total: totalOrders,
                    active: Math.max(0, activeOrdersCount),
                    delivered: deliveredOrdersCount,
                    cancelled: cancelledOrdersCount,
                    grossOrderValue: Math.round((fin.grossOrderValue || 0) * 100) / 100,
                    deliveredOrderValue: Math.round((fin.deliveredOrderValue || 0) * 100) / 100,
                    paidOrderValue: Math.round((fin.paidOrderValue || 0) * 100) / 100,
                },
            },
            monthlySeries: monthlySeries.map(({ label, users, orders, restaurants, grossRevenue }) => ({
                label,
                users,
                orders,
                restaurants,
                grossRevenue,
            })),
            statusDistribution: ORDER_STATUSES.map((status) => ({
                status,
                count: statusCountMap[status],
            })),
            topRestaurants: topRestaurantsRaw.map((r) => ({
                restaurantId: r.restaurantId,
                restaurantName: r.restaurantName,
                status: r.status || "Pending",
                orders: r.orders,
                grossRevenue: Math.round((r.grossRevenue || 0) * 100) / 100,
            })),
            topFoods: topFoodsRaw.map((f) => ({
                foodId: f._id,
                foodName: f.foodName,
                quantity: f.quantity,
                grossRevenue: Math.round((f.grossRevenue || 0) * 100) / 100,
            })),
            pendingRestaurants,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// ─── User Management ─────────────────────────────────────────────────────────

export const getAdminUsers = async (req, res) => {
    try {
        const { page, limit, skip } = parsePagination(req.query, 20, 50);
        const filter = {};

        if (req.query.role !== undefined && req.query.role !== "ALL") {
            if (!USER_ROLES.includes(req.query.role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid role filter.",
                });
            }
            filter.role = req.query.role;
        }

        if (req.query.isActive === "true") {
            filter.isActive = { $ne: false };
        } else if (req.query.isActive === "false") {
            filter.isActive = false;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [{ name: regex }, { email: regex }, { phoneNumber: regex }];
        }

        const [users, total] = await Promise.all([
            User.find(filter)
                .select("-password")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            User.countDocuments(filter),
        ]);

        const ownerIds = users.filter((u) => u.role === "restaurantOwner").map((u) => u._id);
        let restCountsMap = new Map();
        if (ownerIds.length > 0) {
            const restCounts = await Restaurant.aggregate([
                { $match: { ownerId: { $in: ownerIds } } },
                { $group: { _id: "$ownerId", count: { $sum: 1 } } },
            ]);
            restCountsMap = new Map(restCounts.map((r) => [r._id.toString(), r.count]));
        }

        const enriched = users.map((u) => ({
            ...u,
            isActive: u.isActive !== false,
            restaurantCount: restCountsMap.get(u._id.toString()) || 0,
        }));

        return res.status(200).json({
            success: true,
            count: enriched.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            users: enriched,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const getAdminUserById = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        const user = await User.findById(userId).select("-password").lean();
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        const [restaurants, ordersCount] = await Promise.all([
            Restaurant.find({ ownerId: userId })
                .select("restaurantName status isActive isOpen createdAt")
                .sort({ createdAt: -1 })
                .lean(),
            Order.countDocuments({ userId }),
        ]);

        return res.status(200).json({
            success: true,
            user: {
                ...user,
                isActive: user.isActive !== false,
            },
            restaurants,
            ordersCount,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const updateAdminUserStatus = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const extraKeys = Object.keys(req.body).filter((k) => k !== "isActive");
        if (extraKeys.length > 0 || typeof req.body.isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Only boolean field isActive is allowed.",
            });
        }

        const user = await User.findById(userId).select("-password");
        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        if (req.body.isActive === false) {
            if (user._id.toString() === req.user.userId) {
                return res.status(400).json({
                    success: false,
                    message: "Administrators cannot deactivate their own active account.",
                });
            }

            if (user.role === "admin") {
                const activeAdminCount = await User.countDocuments({
                    role: "admin",
                    isActive: { $ne: false },
                });
                if (activeAdminCount <= 1) {
                    return res.status(400).json({
                        success: false,
                        message: "Cannot deactivate the last active administrator account.",
                    });
                }
            }
        }

        user.isActive = req.body.isActive;
        await user.save();

        return res.status(200).json({
            success: true,
            message: `User account ${user.isActive ? "reactivated" : "deactivated"} successfully.`,
            user,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const updateAdminUser = async (req, res) => {
    try {
        const { userId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const ALLOWED = new Set(["name", "phoneNumber"]);
        const unexpected = Object.keys(req.body).filter((k) => !ALLOWED.has(k));
        if (unexpected.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Field(s) cannot be modified here: ${unexpected.join(", ")}.`,
            });
        }

        const updates = {};
        if (Object.prototype.hasOwnProperty.call(req.body, "name")) {
            if (typeof req.body.name !== "string" || req.body.name.trim().length < 2 || req.body.name.trim().length > 80) {
                return res.status(400).json({
                    success: false,
                    message: "Name must be between 2 and 80 characters.",
                });
            }
            updates.name = req.body.name.trim();
        }

        if (Object.prototype.hasOwnProperty.call(req.body, "phoneNumber")) {
            if (typeof req.body.phoneNumber !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "phoneNumber must be a string.",
                });
            }
            const normalizedPhone = normalizeAndValidatePhone(req.body.phoneNumber);
            if (!normalizedPhone) {
                return res.status(400).json({
                    success: false,
                    message: "Please provide a valid 10-digit Indian mobile number or international E.164 number.",
                });
            }
            const phoneTaken = await User.findOne({
                _id: { $ne: userId },
                phoneNumber: normalizedPhone,
            });
            if (phoneTaken) {
                return res.status(409).json({
                    success: false,
                    message: "Phone number is already registered to another user.",
                });
            }
            updates.phoneNumber = normalizedPhone;
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No permitted fields provided for update.",
            });
        }

        const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: updates },
            { returnDocument: "after", runValidators: true }
        ).select("-password");

        if (!updatedUser) {
            return res.status(404).json({
                success: false,
                message: "User not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "User details updated successfully.",
            user: updatedUser,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// ─── Restaurant Management & Approvals ───────────────────────────────────────

export const getAdminRestaurants = async (req, res) => {
    try {
        const { page, limit, skip } = parsePagination(req.query, 20, 50);
        const filter = {};

        if (req.query.status !== undefined && req.query.status !== "ALL") {
            if (!RESTAURANT_STATUSES.includes(req.query.status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant status filter.",
                });
            }
            filter.status = req.query.status;
        }

        if (req.query.isActive === "true") {
            filter.isActive = { $ne: false };
        } else if (req.query.isActive === "false") {
            filter.isActive = false;
        }

        if (req.query.isOpen === "true") {
            filter.isOpen = true;
        } else if (req.query.isOpen === "false") {
            filter.isOpen = false;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            const matchingOwners = await User.find({
                $or: [{ name: regex }, { email: regex }],
            }).select("_id");
            const ownerIds = matchingOwners.map((o) => o._id);

            filter.$or = [
                { restaurantName: regex },
                { email: regex },
                { cuisines: regex },
                ...(ownerIds.length > 0 ? [{ ownerId: { $in: ownerIds } }] : []),
            ];
        }

        const [restaurants, total] = await Promise.all([
            Restaurant.find(filter)
                .populate("ownerId", "name email phoneNumber")
                .populate("addressId", "addressType street landmark city state pincode")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Restaurant.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: restaurants.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            restaurants,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const getAdminRestaurantById = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid restaurant ID.",
            });
        }

        const restaurant = await Restaurant.findById(restaurantId)
            .populate("ownerId", "name email phoneNumber isActive")
            .populate("addressId", "addressType street landmark city state pincode")
            .populate("reviewedBy", "name email");

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        const [categoriesCount, foodsCount, ordersCount, foods, recentOrders] = await Promise.all([
            Category.countDocuments({ restaurantId }),
            Food.countDocuments({ restaurantId, isActive: { $ne: false } }),
            Order.countDocuments({ restaurantId }),
            Food.find({ restaurantId })
                .populate("categoryId", "categoryName")
                .sort({ createdAt: -1 })
                .limit(20),
            Order.find({ restaurantId })
                .populate("userId", "name email")
                .sort({ createdAt: -1 })
                .limit(10),
        ]);

        return res.status(200).json({
            success: true,
            restaurant,
            counts: {
                categories: categoriesCount,
                foods: foodsCount,
                orders: ordersCount,
            },
            foods,
            recentOrders,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const updateRestaurantApproval = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid restaurant ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const ALLOWED = new Set(["status", "rejectionReason"]);
        const extraKeys = Object.keys(req.body).filter((k) => !ALLOWED.has(k));
        if (extraKeys.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unexpected field(s): ${extraKeys.join(", ")}.`,
            });
        }

        const { status, rejectionReason } = req.body;
        if (status !== "Approved" && status !== "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Approval status must be Approved or Rejected.",
            });
        }

        let cleanReason = "";
        if (rejectionReason !== undefined) {
            if (typeof rejectionReason !== "string") {
                return res.status(400).json({
                    success: false,
                    message: "rejectionReason must be a string.",
                });
            }
            cleanReason = rejectionReason.trim();
            if (cleanReason.length > 300) {
                return res.status(400).json({
                    success: false,
                    message: "rejectionReason must be at most 300 characters.",
                });
            }
        }

        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        restaurant.status = status;
        restaurant.rejectionReason = status === "Rejected" ? cleanReason : "";
        restaurant.reviewedAt = new Date();
        restaurant.reviewedBy = req.user.userId;
        if (status === "Rejected") {
            restaurant.isOpen = false;
        }
        await restaurant.save();

        const populated = await Restaurant.findById(restaurantId)
            .populate("ownerId", "name email phoneNumber")
            .populate("addressId", "addressType street landmark city state pincode");

        return res.status(200).json({
            success: true,
            message: `Restaurant ${status.toLowerCase()} successfully.`,
            restaurant: populated,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const toggleAdminRestaurantActive = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid restaurant ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const extraKeys = Object.keys(req.body).filter((k) => k !== "isActive");
        if (extraKeys.length > 0 || typeof req.body.isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Only boolean field isActive is allowed.",
            });
        }

        const updateFields = { isActive: req.body.isActive };
        if (req.body.isActive === false) {
            updateFields.isOpen = false;
        }

        const updated = await Restaurant.findByIdAndUpdate(
            restaurantId,
            { $set: updateFields },
            { returnDocument: "after" }
        )
            .populate("ownerId", "name email phoneNumber")
            .populate("addressId", "addressType street landmark city state pincode");

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Restaurant ${updated.isActive ? "activated" : "deactivated"} successfully.`,
            restaurant: updated,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

// ─── Platform Orders ─────────────────────────────────────────────────────────

export const getAdminOrders = async (req, res) => {
    try {
        const { page, limit, skip } = parsePagination(req.query, 20, 50);
        const filter = {};

        if (req.query.orderStatus !== undefined && req.query.orderStatus !== "ALL") {
            if (!ORDER_STATUSES.includes(req.query.orderStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid orderStatus filter.",
                });
            }
            filter.orderStatus = req.query.orderStatus;
        }

        if (req.query.paymentStatus !== undefined && req.query.paymentStatus !== "ALL") {
            if (!PAYMENT_STATUSES.includes(req.query.paymentStatus)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid paymentStatus filter.",
                });
            }
            filter.paymentStatus = req.query.paymentStatus;
        }

        if (req.query.restaurantId !== undefined && req.query.restaurantId !== "ALL") {
            if (!mongoose.Types.ObjectId.isValid(req.query.restaurantId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant ID.",
                });
            }
            filter.restaurantId = req.query.restaurantId;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const q = req.query.search.trim();
            const regex = new RegExp(escapeRegex(q), "i");
            const [matchingUsers, matchingRestaurants] = await Promise.all([
                User.find({ $or: [{ name: regex }, { email: regex }] }).select("_id"),
                Restaurant.find({ restaurantName: regex }).select("_id"),
            ]);

            const orClauses = [
                { "deliveryAddress.name": regex },
                ...(matchingUsers.length > 0
                    ? [{ userId: { $in: matchingUsers.map((u) => u._id) } }]
                    : []),
                ...(matchingRestaurants.length > 0
                    ? [{ restaurantId: { $in: matchingRestaurants.map((r) => r._id) } }]
                    : []),
            ];

            if (mongoose.Types.ObjectId.isValid(q)) {
                orClauses.push({ _id: new mongoose.Types.ObjectId(q) });
            }

            if (/^[0-9a-f]{4,24}$/i.test(q) && q.length < 24) {
                const candidateOrders = await Order.find({}, "_id").lean();
                const matchedIds = candidateOrders
                    .filter((o) => o._id.toString().toLowerCase().endsWith(q.toLowerCase()))
                    .map((o) => o._id);
                if (matchedIds.length > 0) {
                    orClauses.push({ _id: { $in: matchedIds } });
                }
            }

            filter.$or = orClauses;
        }

        const [orders, total] = await Promise.all([
            Order.find(filter)
                .populate("restaurantId", "restaurantName logo ownerId status")
                .populate("userId", "name email phoneNumber")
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
        return handleError(res, error);
    }
};

// ─── Platform Categories & Foods ─────────────────────────────────────────────

export const getAdminCategories = async (req, res) => {
    try {
        const { page, limit, skip } = parsePagination(req.query, 20, 50);
        const filter = {};

        if (req.query.restaurantId !== undefined && req.query.restaurantId !== "ALL") {
            if (!mongoose.Types.ObjectId.isValid(req.query.restaurantId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant ID.",
                });
            }
            filter.restaurantId = req.query.restaurantId;
        }

        if (req.query.isActive === "true") {
            filter.isActive = true;
        } else if (req.query.isActive === "false") {
            filter.isActive = false;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [{ categoryName: regex }, { description: regex }];
        }

        const [categories, total] = await Promise.all([
            Category.find(filter)
                .populate("restaurantId", "restaurantName status isActive isOpen")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit)
                .lean(),
            Category.countDocuments(filter),
        ]);

        const catIds = categories.map((c) => c._id);
        let foodCountMap = new Map();
        if (catIds.length > 0) {
            const counts = await Food.aggregate([
                { $match: { categoryId: { $in: catIds }, isActive: { $ne: false } } },
                { $group: { _id: "$categoryId", count: { $sum: 1 } } },
            ]);
            foodCountMap = new Map(counts.map((c) => [c._id.toString(), c.count]));
        }

        const enriched = categories.map((c) => ({
            ...c,
            foodCount: foodCountMap.get(c._id.toString()) || 0,
        }));

        return res.status(200).json({
            success: true,
            count: enriched.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            categories: enriched,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const getAdminFoods = async (req, res) => {
    try {
        const { page, limit, skip } = parsePagination(req.query, 20, 50);
        const filter = {};

        if (req.query.restaurantId !== undefined && req.query.restaurantId !== "ALL") {
            if (!mongoose.Types.ObjectId.isValid(req.query.restaurantId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant ID.",
                });
            }
            filter.restaurantId = req.query.restaurantId;
        }

        if (req.query.categoryId !== undefined && req.query.categoryId !== "ALL") {
            if (!mongoose.Types.ObjectId.isValid(req.query.categoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID.",
                });
            }
            filter.categoryId = req.query.categoryId;
        }

        if (req.query.isAvailable === "true") {
            filter.isAvailable = true;
        } else if (req.query.isAvailable === "false") {
            filter.isAvailable = false;
        }

        if (req.query.isActive === "true") {
            filter.isActive = { $ne: false };
        } else if (req.query.isActive === "false") {
            filter.isActive = false;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [{ foodName: regex }, { description: regex }];
        }

        const [foods, total] = await Promise.all([
            Food.find(filter)
                .populate("restaurantId", "restaurantName status isActive isOpen")
                .populate("categoryId", "categoryName isActive")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Food.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: foods.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            foods,
        });
    } catch (error) {
        return handleError(res, error);
    }
};

export const toggleAdminFoodActive = async (req, res) => {
    try {
        const { foodId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID.",
            });
        }

        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const extraKeys = Object.keys(req.body).filter((k) => k !== "isActive");
        if (extraKeys.length > 0 || typeof req.body.isActive !== "boolean") {
            return res.status(400).json({
                success: false,
                message: "Only boolean field isActive is allowed.",
            });
        }

        const updateFields = { isActive: req.body.isActive };
        if (req.body.isActive === false) {
            updateFields.isAvailable = false;
        }

        const updated = await Food.findByIdAndUpdate(
            foodId,
            { $set: updateFields },
            { returnDocument: "after" }
        )
            .populate("restaurantId", "restaurantName status isActive isOpen")
            .populate("categoryId", "categoryName isActive");

        if (!updated) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: `Food ${updated.isActive ? "activated" : "deactivated"} successfully.`,
            food: updated,
        });
    } catch (error) {
        return handleError(res, error);
    }
};
