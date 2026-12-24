import mongoose from "mongoose";
import Food from "../models/food.model.js";
import Restaurant from "../models/restaurant.model.js";
import Category from "../models/category.model.js";
import Cart from "../models/cart.model.js";
import Order from "../models/order.model.js";
import {
    createHttpError,
    escapeRegex,
    handleControllerError,
    isPlainObject,
    resolveOptionalCaller,
    validateOptionalString,
    validateRequiredString,
} from "../utils/validators.js";

const ALLOWED_CREATE_FIELDS = new Set([
    "restaurantId",
    "categoryId",
    "foodName",
    "name",
    "description",
    "price",
    "image",
    "isAvailable",
]);

const ALLOWED_UPDATE_FIELDS = new Set([
    "categoryId",
    "foodName",
    "name",
    "description",
    "price",
    "image",
    "isAvailable",
]);

const RESTRICTED_FIELDS = new Set([
    "restaurantId",
    "rating",
    "totalReviews",
    "isActive",
    "_id",
    "createdAt",
    "updatedAt",
]);

const isOwnerOrAdmin = (restaurant, user) =>
    Boolean(user) &&
    (user.role === "admin" || restaurant.ownerId.toString() === user.userId);

const validatePrice = (rawPrice) => {
    if (rawPrice === undefined || rawPrice === null) {
        throw createHttpError(400, "Price is required.");
    }
    if (typeof rawPrice !== "number" || !Number.isFinite(rawPrice)) {
        throw createHttpError(400, "Price must be a valid number.");
    }
    if (rawPrice <= 0 || rawPrice > 100000) {
        throw createHttpError(400, "Price must be greater than 0 and at most 100000.");
    }
    return Math.round(rawPrice * 100) / 100;
};

const parseFoodPayload = (body, { isUpdate = false } = {}) => {
    if (!isPlainObject(body)) {
        throw createHttpError(400, "Request body must be a valid JSON object.");
    }

    const keys = Object.keys(body);

    const restricted = keys.filter((k) =>
        isUpdate ? RESTRICTED_FIELDS.has(k) : k !== "restaurantId" && RESTRICTED_FIELDS.has(k)
    );
    if (restricted.length > 0) {
        throw createHttpError(
            403,
            `Restricted field(s) cannot be modified: ${restricted.join(", ")}.`
        );
    }

    const allowed = isUpdate ? ALLOWED_UPDATE_FIELDS : ALLOWED_CREATE_FIELDS;
    const unexpected = keys.filter((k) => !allowed.has(k));
    if (unexpected.length > 0) {
        throw createHttpError(
            400,
            `Unexpected field(s) not allowed: ${unexpected.join(", ")}.`
        );
    }

    const data = {};

    if (!isUpdate) {
        if (
            !body.restaurantId ||
            typeof body.restaurantId !== "string" ||
            !mongoose.Types.ObjectId.isValid(body.restaurantId)
        ) {
            throw createHttpError(400, "Valid restaurantId is required.");
        }
        data.restaurantId = body.restaurantId;
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "categoryId")) {
        if (
            !body.categoryId ||
            typeof body.categoryId !== "string" ||
            !mongoose.Types.ObjectId.isValid(body.categoryId)
        ) {
            throw createHttpError(400, "Valid categoryId is required.");
        }
        data.categoryId = body.categoryId;
    }

    const hasFoodName = Object.prototype.hasOwnProperty.call(body, "foodName");
    const hasNameAlias = Object.prototype.hasOwnProperty.call(body, "name");
    if (hasFoodName && hasNameAlias && body.foodName !== body.name) {
        throw createHttpError(400, "Conflicting values provided for foodName and name.");
    }
    if (!isUpdate || hasFoodName || hasNameAlias) {
        const rawName = hasFoodName ? body.foodName : body.name;
        data.foodName = validateRequiredString(rawName, "Food name", 2, 100);
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "price")) {
        data.price = validatePrice(body.price);
    }

    if (Object.prototype.hasOwnProperty.call(body, "description")) {
        data.description = validateOptionalString(body.description, "description", 500);
    }

    if (Object.prototype.hasOwnProperty.call(body, "image")) {
        data.image = validateOptionalString(body.image, "image", 500);
    }

    if (Object.prototype.hasOwnProperty.call(body, "isAvailable")) {
        if (typeof body.isAvailable !== "boolean") {
            throw createHttpError(400, "isAvailable must be a boolean.");
        }
        data.isAvailable = body.isAvailable;
    }

    if (isUpdate && Object.keys(data).length === 0) {
        throw createHttpError(400, "No fields provided for update.");
    }

    return data;
};

const buildPriceAndSortQuery = (query) => {
    const priceFilter = {};
    if (query.minPrice !== undefined) {
        const min = Number(query.minPrice);
        if (!Number.isFinite(min) || min < 0) {
            throw createHttpError(400, "minPrice must be a non-negative number.");
        }
        priceFilter.$gte = min;
    }
    if (query.maxPrice !== undefined) {
        const max = Number(query.maxPrice);
        if (!Number.isFinite(max) || max < 0) {
            throw createHttpError(400, "maxPrice must be a non-negative number.");
        }
        priceFilter.$lte = max;
    }
    if (
        priceFilter.$gte !== undefined &&
        priceFilter.$lte !== undefined &&
        priceFilter.$gte > priceFilter.$lte
    ) {
        throw createHttpError(400, "minPrice cannot be greater than maxPrice.");
    }

    let sortOption = { createdAt: -1 };
    if (query.sort === "price_asc") sortOption = { price: 1, createdAt: -1 };
    else if (query.sort === "price_desc") sortOption = { price: -1, createdAt: -1 };
    else if (query.sort === "rating") sortOption = { rating: -1, totalReviews: -1 };

    return {
        priceFilter: Object.keys(priceFilter).length > 0 ? priceFilter : null,
        sortOption,
    };
};

export const createFood = async (req, res) => {
    try {
        const payload = parseFoodPayload(req.body, { isUpdate: false });

        const restaurant = await Restaurant.findById(payload.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        if (!isOwnerOrAdmin(restaurant, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to add food to this restaurant.",
            });
        }

        if (restaurant.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "Cannot add food to a deactivated restaurant.",
            });
        }

        const category = await Category.findById(payload.categoryId);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        if (category.restaurantId.toString() !== payload.restaurantId) {
            return res.status(400).json({
                success: false,
                message: "Category does not belong to the specified restaurant.",
            });
        }

        if (!category.isActive) {
            return res.status(400).json({
                success: false,
                message: "Cannot add food to an inactive category.",
            });
        }

        const existingFood = await Food.findOne({
            restaurantId: payload.restaurantId,
            foodName: new RegExp(`^${escapeRegex(payload.foodName)}$`, "i"),
        });

        if (existingFood) {
            return res.status(409).json({
                success: false,
                message: "Food already exists in this restaurant.",
            });
        }

        const food = await Food.create(payload);

        return res.status(201).json({
            success: true,
            message: "Food created successfully.",
            food,
        });
    } catch (error) {
        return handleControllerError(res, error, "Food already exists in this restaurant.");
    }
};

export const getAllFoods = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const rawLimit = Number.parseInt(req.query.limit, 10) || 20;
        const limit = Math.min(100, Math.max(1, rawLimit));
        const skip = (page - 1) * limit;

        const { priceFilter, sortOption } = buildPriceAndSortQuery(req.query);

        const restaurantFilter = {
            status: "Approved",
            isActive: { $ne: false },
        };
        if (req.query.isOpen === "true") {
            restaurantFilter.isOpen = true;
        }

        const eligibleRestaurants = await Restaurant.find(restaurantFilter).select("_id");
        const eligibleRestaurantIds = eligibleRestaurants.map((r) => r._id);

        const activeCategories = await Category.find({
            isActive: true,
            restaurantId: { $in: eligibleRestaurantIds },
        }).select("_id");
        const activeCategoryIds = activeCategories.map((c) => c._id);

        const filter = {
            isActive: { $ne: false },
            restaurantId: { $in: eligibleRestaurantIds },
            categoryId: { $in: activeCategoryIds },
        };

        if (req.query.restaurantId !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(req.query.restaurantId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant ID.",
                });
            }
            const reqRestId = new mongoose.Types.ObjectId(req.query.restaurantId);
            if (!eligibleRestaurantIds.some((id) => id.equals(reqRestId))) {
                return res.status(200).json({
                    success: true,
                    count: 0,
                    total: 0,
                    page,
                    totalPages: 1,
                    foods: [],
                });
            }
            filter.restaurantId = reqRestId;
        }

        if (req.query.categoryId !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(req.query.categoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID.",
                });
            }
            const reqCatId = new mongoose.Types.ObjectId(req.query.categoryId);
            if (!activeCategoryIds.some((id) => id.equals(reqCatId))) {
                return res.status(200).json({
                    success: true,
                    count: 0,
                    total: 0,
                    page,
                    totalPages: 1,
                    foods: [],
                });
            }
            filter.categoryId = reqCatId;
        }

        if (req.query.isAvailable === "true") {
            filter.isAvailable = true;
        } else if (req.query.isAvailable === "false") {
            filter.isAvailable = false;
        }

        if (priceFilter) {
            filter.price = priceFilter;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [{ foodName: regex }, { description: regex }];
        }

        const [foods, total] = await Promise.all([
            Food.find(filter)
                .populate("restaurantId", "restaurantName isOpen status rating")
                .populate("categoryId", "categoryName")
                .sort(sortOption)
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
        return handleControllerError(res, error);
    }
};

export const getRestaurantFoods = async (req, res) => {
    try {
        const { restaurantId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid restaurant ID.",
            });
        }

        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        const caller = await resolveOptionalCaller(req);
        const privileged = isOwnerOrAdmin(restaurant, caller);

        if (!privileged && (restaurant.isActive === false || restaurant.status !== "Approved")) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const rawLimit = Number.parseInt(req.query.limit, 10) || 50;
        const limit = Math.min(100, Math.max(1, rawLimit));
        const skip = (page - 1) * limit;
        const { priceFilter, sortOption } = buildPriceAndSortQuery(req.query);

        const filter = {
            restaurantId,
            isActive: { $ne: false },
        };

        if (!privileged) {
            const activeCats = await Category.find({ restaurantId, isActive: true }).select("_id");
            filter.categoryId = { $in: activeCats.map((c) => c._id) };
        }

        if (req.query.categoryId !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(req.query.categoryId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid category ID.",
                });
            }
            if (!privileged) {
                const allowedCat = await Category.exists({
                    _id: req.query.categoryId,
                    restaurantId,
                    isActive: true,
                });
                if (!allowedCat) {
                    return res.status(200).json({
                        success: true,
                        count: 0,
                        total: 0,
                        page,
                        totalPages: 1,
                        foods: [],
                    });
                }
            }
            filter.categoryId = req.query.categoryId;
        }

        if (req.query.isAvailable === "true") {
            filter.isAvailable = true;
        } else if (req.query.isAvailable === "false") {
            filter.isAvailable = false;
        }

        if (priceFilter) {
            filter.price = priceFilter;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [{ foodName: regex }, { description: regex }];
        }

        const [foods, total] = await Promise.all([
            Food.find(filter)
                .populate("categoryId", "categoryName isActive")
                .sort(sortOption)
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
        return handleControllerError(res, error);
    }
};

export const getFoodsByCategory = async (req, res) => {
    try {
        const { categoryId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const category = await Category.findById(categoryId);
        if (!category) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const restaurant = await Restaurant.findById(category.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        const caller = await resolveOptionalCaller(req);
        const privileged = isOwnerOrAdmin(restaurant, caller);

        if (
            !privileged &&
            (!category.isActive || restaurant.isActive === false || restaurant.status !== "Approved")
        ) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const filter = {
            categoryId,
            isActive: { $ne: false },
        };

        if (req.query.isAvailable === "true") {
            filter.isAvailable = true;
        } else if (req.query.isAvailable === "false") {
            filter.isAvailable = false;
        }

        const foods = await Food.find(filter)
            .populate("restaurantId", "restaurantName isOpen status")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: foods.length,
            foods,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getFoodById = async (req, res) => {
    try {
        const { foodId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID.",
            });
        }

        const food = await Food.findById(foodId)
            .populate("restaurantId", "restaurantName ownerId status isActive isOpen")
            .populate("categoryId", "categoryName isActive");

        if (!food || !food.restaurantId) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        const caller = await resolveOptionalCaller(req);
        const privileged = isOwnerOrAdmin(food.restaurantId, caller);

        if (
            !privileged &&
            (food.isActive === false ||
                food.restaurantId.isActive === false ||
                food.restaurantId.status !== "Approved" ||
                food.categoryId?.isActive === false)
        ) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        return res.status(200).json({
            success: true,
            food,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const updateFood = async (req, res) => {
    try {
        const { foodId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID.",
            });
        }

        const food = await Food.findById(foodId);
        if (!food || food.isActive === false) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        const restaurant = await Restaurant.findById(food.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        if (!isOwnerOrAdmin(restaurant, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this food.",
            });
        }

        const payload = parseFoodPayload(req.body, { isUpdate: true });

        if (payload.categoryId) {
            const category = await Category.findById(payload.categoryId);
            if (!category) {
                return res.status(404).json({
                    success: false,
                    message: "Category not found.",
                });
            }
            if (category.restaurantId.toString() !== food.restaurantId.toString()) {
                return res.status(400).json({
                    success: false,
                    message: "Category does not belong to this food's restaurant.",
                });
            }
            if (!category.isActive) {
                return res.status(400).json({
                    success: false,
                    message: "Cannot move food to an inactive category.",
                });
            }
        }

        if (payload.foodName) {
            const duplicate = await Food.findOne({
                _id: { $ne: foodId },
                restaurantId: food.restaurantId,
                foodName: new RegExp(`^${escapeRegex(payload.foodName)}$`, "i"),
            });
            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "Food already exists in this restaurant.",
                });
            }
        }

        const updatedFood = await Food.findByIdAndUpdate(
            foodId,
            { $set: payload },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Food updated successfully.",
            food: updatedFood,
        });
    } catch (error) {
        return handleControllerError(res, error, "Food already exists in this restaurant.");
    }
};

export const updateFoodAvailability = async (req, res) => {
    try {
        const { foodId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID.",
            });
        }

        const food = await Food.findById(foodId);
        if (!food || food.isActive === false) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        const restaurant = await Restaurant.findById(food.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        if (!isOwnerOrAdmin(restaurant, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this food.",
            });
        }

        let nextAvailable = !food.isAvailable;
        if (req.body && Object.keys(req.body).length > 0) {
            if (!isPlainObject(req.body)) {
                return res.status(400).json({
                    success: false,
                    message: "Request body must be a valid JSON object.",
                });
            }
            const extraKeys = Object.keys(req.body).filter((k) => k !== "isAvailable");
            if (extraKeys.length > 0 || typeof req.body.isAvailable !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "Only boolean field isAvailable is allowed.",
                });
            }
            nextAvailable = req.body.isAvailable;
        }

        food.isAvailable = nextAvailable;
        await food.save();

        return res.status(200).json({
            success: true,
            message: `Food marked as ${food.isAvailable ? "available" : "unavailable"}.`,
            food,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const deleteFood = async (req, res) => {
    try {
        const { foodId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(foodId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid food ID.",
            });
        }

        const food = await Food.findById(foodId);
        if (!food) {
            return res.status(404).json({
                success: false,
                message: "Food not found.",
            });
        }

        const restaurant = await Restaurant.findById(food.restaurantId);
        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        if (!isOwnerOrAdmin(restaurant, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this food.",
            });
        }

        await Cart.deleteMany({ foodId });

        const referencedInOrder = await Order.exists({ "items.foodId": foodId });
        if (referencedInOrder) {
            const deactivated = await Food.findByIdAndUpdate(
                foodId,
                { $set: { isActive: false, isAvailable: false } },
                { returnDocument: "after" }
            );

            return res.status(200).json({
                success: true,
                action: "deactivated",
                message:
                    "Food is referenced by historical orders and was deactivated safely without deleting order history.",
                food: deactivated,
            });
        }

        await Food.findByIdAndDelete(foodId);

        return res.status(200).json({
            success: true,
            action: "deleted",
            message: "Food deleted successfully.",
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
