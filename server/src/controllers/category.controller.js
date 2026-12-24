import mongoose from "mongoose";
import Category from "../models/category.model.js";
import Restaurant from "../models/restaurant.model.js";
import Food from "../models/food.model.js";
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
    "categoryName",
    "name",
    "description",
    "isActive",
]);

const ALLOWED_UPDATE_FIELDS = new Set([
    "categoryName",
    "name",
    "description",
    "isActive",
]);

const isOwnerOrAdmin = (restaurant, user) =>
    Boolean(user) &&
    (user.role === "admin" || restaurant.ownerId.toString() === user.userId);

const parseCategoryPayload = (body, { isUpdate = false } = {}) => {
    if (!isPlainObject(body)) {
        throw createHttpError(400, "Request body must be a valid JSON object.");
    }

    const keys = Object.keys(body);

    if (isUpdate && keys.includes("restaurantId")) {
        throw createHttpError(403, "Category cannot be moved to another restaurant.");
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
        const rawRestId = body.restaurantId;
        if (!rawRestId || typeof rawRestId !== "string" || !mongoose.Types.ObjectId.isValid(rawRestId)) {
            throw createHttpError(400, "Valid restaurantId is required.");
        }
        data.restaurantId = rawRestId;
    }

    const hasCatName = Object.prototype.hasOwnProperty.call(body, "categoryName");
    const hasNameAlias = Object.prototype.hasOwnProperty.call(body, "name");
    if (hasCatName && hasNameAlias && body.categoryName !== body.name) {
        throw createHttpError(400, "Conflicting values provided for categoryName and name.");
    }

    if (!isUpdate || hasCatName || hasNameAlias) {
        const rawName = hasCatName ? body.categoryName : body.name;
        data.categoryName = validateRequiredString(rawName, "Category name", 2, 60);
    }

    if (Object.prototype.hasOwnProperty.call(body, "description")) {
        data.description = validateOptionalString(body.description, "description", 300);
    }

    if (Object.prototype.hasOwnProperty.call(body, "isActive")) {
        if (typeof body.isActive !== "boolean") {
            throw createHttpError(400, "isActive must be a boolean.");
        }
        data.isActive = body.isActive;
    }

    if (isUpdate && Object.keys(data).length === 0) {
        throw createHttpError(400, "No fields provided for update.");
    }

    return data;
};

export const createCategory = async (req, res) => {
    try {
        const payload = parseCategoryPayload(req.body, { isUpdate: false });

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
                message: "You are not authorized to add categories to this restaurant.",
            });
        }

        if (restaurant.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "Cannot add categories to a deactivated restaurant.",
            });
        }

        const existingCategory = await Category.findOne({
            restaurantId: payload.restaurantId,
            categoryName: new RegExp(`^${escapeRegex(payload.categoryName)}$`, "i"),
        });

        if (existingCategory) {
            return res.status(409).json({
                success: false,
                message: "Category already exists in this restaurant.",
            });
        }

        const category = await Category.create(payload);

        return res.status(201).json({
            success: true,
            message: "Category created successfully.",
            category,
        });
    } catch (error) {
        return handleControllerError(res, error, "Category already exists in this restaurant.");
    }
};

export const getAllCategories = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const rawLimit = Number.parseInt(req.query.limit, 10) || 20;
        const limit = Math.min(100, Math.max(1, rawLimit));
        const skip = (page - 1) * limit;

        const eligibleRestaurants = await Restaurant.find({
            status: "Approved",
            isActive: { $ne: false },
        }).select("_id");
        const eligibleIds = eligibleRestaurants.map((r) => r._id);

        const filter = {
            isActive: true,
            restaurantId: { $in: eligibleIds },
        };

        if (req.query.restaurantId !== undefined) {
            if (!mongoose.Types.ObjectId.isValid(req.query.restaurantId)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid restaurant ID.",
                });
            }
            const requestedId = new mongoose.Types.ObjectId(req.query.restaurantId);
            const isEligible = eligibleIds.some((id) => id.equals(requestedId));
            if (!isEligible) {
                return res.status(200).json({
                    success: true,
                    count: 0,
                    total: 0,
                    page,
                    totalPages: 1,
                    categories: [],
                });
            }
            filter.restaurantId = requestedId;
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [{ categoryName: regex }, { description: regex }];
        }

        const [categories, total] = await Promise.all([
            Category.find(filter)
                .populate("restaurantId", "restaurantName isOpen status")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Category.countDocuments(filter),
        ]);

        return res.status(200).json({
            success: true,
            count: categories.length,
            total,
            page,
            totalPages: Math.ceil(total / limit) || 1,
            categories,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getRestaurantCategories = async (req, res) => {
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

        const filter = { restaurantId };
        if (!privileged) {
            filter.isActive = true;
        } else if (req.query.isActive === "true") {
            filter.isActive = true;
        } else if (req.query.isActive === "false") {
            filter.isActive = false;
        }

        const categories = await Category.find(filter).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: categories.length,
            categories,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getCategoryById = async (req, res) => {
    try {
        const { categoryId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(categoryId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid category ID.",
            });
        }

        const category = await Category.findById(categoryId).populate(
            "restaurantId",
            "restaurantName ownerId status isActive isOpen"
        );

        if (!category || !category.restaurantId) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        const caller = await resolveOptionalCaller(req);
        const privileged = isOwnerOrAdmin(category.restaurantId, caller);

        if (
            !privileged &&
            (!category.isActive ||
                category.restaurantId.isActive === false ||
                category.restaurantId.status !== "Approved")
        ) {
            return res.status(404).json({
                success: false,
                message: "Category not found.",
            });
        }

        return res.status(200).json({
            success: true,
            category,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const updateCategory = async (req, res) => {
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

        if (!isOwnerOrAdmin(restaurant, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this category.",
            });
        }

        const payload = parseCategoryPayload(req.body, { isUpdate: true });

        if (payload.categoryName) {
            const duplicate = await Category.findOne({
                _id: { $ne: categoryId },
                restaurantId: category.restaurantId,
                categoryName: new RegExp(`^${escapeRegex(payload.categoryName)}$`, "i"),
            });

            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "Category already exists in this restaurant.",
                });
            }
        }

        const updatedCategory = await Category.findByIdAndUpdate(
            categoryId,
            { $set: payload },
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Category updated successfully.",
            category: updatedCategory,
        });
    } catch (error) {
        return handleControllerError(res, error, "Category already exists in this restaurant.");
    }
};

export const deleteCategory = async (req, res) => {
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

        if (!isOwnerOrAdmin(restaurant, req.user)) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this category.",
            });
        }

        const hasFoods = await Food.exists({ categoryId });
        if (hasFoods) {
            const deactivated = await Category.findByIdAndUpdate(
                categoryId,
                { $set: { isActive: false } },
                { returnDocument: "after" }
            );

            return res.status(200).json({
                success: true,
                action: "deactivated",
                message:
                    "Category has associated foods and was deactivated safely without deleting or corrupting food records.",
                category: deactivated,
            });
        }

        await Category.findByIdAndDelete(categoryId);

        return res.status(200).json({
            success: true,
            action: "deleted",
            message: "Category deleted successfully.",
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
