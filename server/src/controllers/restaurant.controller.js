import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import Restaurant from "../models/restaurant.model.js";
import Address from "../models/address.model.js";
import Food from "../models/food.model.js";
import Category from "../models/category.model.js";
import Order from "../models/order.model.js";
import User, { USER_ROLES } from "../models/user.model.js";
import { isPlainObject, normalizeAndValidatePhone } from "../utils/validators.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const TIME_24H_REGEX = /^([01]?\d|2[0-3]):[0-5]\d$/;

const ALLOWED_CREATE_FIELDS = new Set([
    "restaurantName",
    "name",
    "description",
    "cuisines",
    "cuisine",
    "logo",
    "image",
    "coverImage",
    "phoneNumber",
    "phone",
    "email",
    "addressId",
    "openingTime",
    "closingTime",
    "isOpen",
]);

const ALLOWED_UPDATE_FIELDS = new Set([...ALLOWED_CREATE_FIELDS]);

const RESTRICTED_FIELDS = new Set([
    "ownerId",
    "status",
    "rating",
    "totalReviews",
    "isActive",
    "_id",
    "createdAt",
    "updatedAt",
]);

const createHttpError = (statusCode, message) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const pickAliasedValue = (body, primaryKey, aliasKey) => {
    const hasPrimary = Object.prototype.hasOwnProperty.call(body, primaryKey);
    const hasAlias = Object.prototype.hasOwnProperty.call(body, aliasKey);

    if (!hasPrimary && !hasAlias) {
        return { present: false, value: undefined };
    }

    if (hasPrimary && hasAlias && body[primaryKey] !== body[aliasKey]) {
        throw createHttpError(
            400,
            `Conflicting values provided for ${primaryKey} and ${aliasKey}.`
        );
    }

    return {
        present: true,
        value: hasPrimary ? body[primaryKey] : body[aliasKey],
    };
};

const validateRequiredString = (value, label, minLen, maxLen) => {
    if (value === undefined || value === null) {
        throw createHttpError(400, `${label} is required.`);
    }
    if (typeof value !== "string") {
        throw createHttpError(400, `${label} must be a string.`);
    }
    const trimmed = value.trim();
    if (!trimmed) {
        throw createHttpError(400, `${label} cannot be empty.`);
    }
    if (trimmed.length < minLen || trimmed.length > maxLen) {
        throw createHttpError(
            400,
            `${label} must be between ${minLen} and ${maxLen} characters.`
        );
    }
    return trimmed;
};

const validateOptionalString = (value, label, maxLen) => {
    if (value === null || typeof value !== "string") {
        throw createHttpError(400, `${label} must be a string.`);
    }
    const trimmed = value.trim();
    if (trimmed.length > maxLen) {
        throw createHttpError(400, `${label} must be at most ${maxLen} characters.`);
    }
    return trimmed;
};

const parseCuisines = (value) => {
    const rawList = Array.isArray(value)
        ? value
        : typeof value === "string"
          ? value.split(",")
          : null;

    if (!rawList) {
        throw createHttpError(400, "cuisines must be an array of strings or comma-separated string.");
    }

    const cleaned = [];
    for (const item of rawList) {
        if (typeof item !== "string") {
            throw createHttpError(400, "Each cuisine must be a string.");
        }
        const trimmed = item.trim();
        if (trimmed) {
            if (trimmed.length > 40) {
                throw createHttpError(400, "Each cuisine name must be at most 40 characters.");
            }
            if (!cleaned.includes(trimmed)) {
                cleaned.push(trimmed);
            }
        }
    }

    if (cleaned.length > 15) {
        throw createHttpError(400, "At most 15 cuisines are allowed.");
    }

    return cleaned;
};

const parseRestaurantPayload = (body, { isUpdate = false } = {}) => {
    if (!isPlainObject(body)) {
        throw createHttpError(400, "Request body must be a valid JSON object.");
    }

    const allowed = isUpdate ? ALLOWED_UPDATE_FIELDS : ALLOWED_CREATE_FIELDS;
    const keys = Object.keys(body);

    const restricted = keys.filter((k) => RESTRICTED_FIELDS.has(k));
    if (restricted.length > 0) {
        throw createHttpError(
            403,
            `Restricted field(s) cannot be modified directly: ${restricted.join(", ")}.`
        );
    }

    const unexpected = keys.filter((k) => !allowed.has(k));
    if (unexpected.length > 0) {
        throw createHttpError(
            400,
            `Unexpected field(s) not allowed: ${unexpected.join(", ")}.`
        );
    }

    const data = {};

    const nameField = pickAliasedValue(body, "restaurantName", "name");
    const phoneField = pickAliasedValue(body, "phoneNumber", "phone");
    const logoField = pickAliasedValue(body, "logo", "image");
    const cuisinesField = pickAliasedValue(body, "cuisines", "cuisine");

    if (!isUpdate || nameField.present) {
        data.restaurantName = validateRequiredString(nameField.value, "Restaurant name", 2, 100);
    }

    if (Object.prototype.hasOwnProperty.call(body, "description")) {
        data.description = validateOptionalString(body.description, "description", 500);
    }

    if (cuisinesField.present) {
        data.cuisines = parseCuisines(cuisinesField.value);
    }

    if (logoField.present) {
        data.logo = validateOptionalString(logoField.value, "logo", 500);
    }

    if (Object.prototype.hasOwnProperty.call(body, "coverImage")) {
        data.coverImage = validateOptionalString(body.coverImage, "coverImage", 500);
    }

    if (!isUpdate || phoneField.present) {
        if (phoneField.value === undefined || phoneField.value === null) {
            throw createHttpError(400, "Phone number is required.");
        }
        if (typeof phoneField.value !== "string") {
            throw createHttpError(400, "Phone number must be a string.");
        }
        const normalizedPhone = normalizeAndValidatePhone(phoneField.value);
        if (!normalizedPhone) {
            throw createHttpError(
                400,
                "Please provide a valid 10-digit Indian mobile number or international E.164 number."
            );
        }
        data.phoneNumber = normalizedPhone;
    }

    if (Object.prototype.hasOwnProperty.call(body, "email")) {
        if (body.email === null || typeof body.email !== "string") {
            throw createHttpError(400, "email must be a string.");
        }
        const normalizedEmail = body.email.trim().toLowerCase();
        if (normalizedEmail.length > 0) {
            if (normalizedEmail.length > 254 || !EMAIL_REGEX.test(normalizedEmail)) {
                throw createHttpError(400, "Please provide a valid email address.");
            }
            data.email = normalizedEmail;
        } else if (isUpdate) {
            data.email = undefined;
        }
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "addressId")) {
        const rawAddrId = body.addressId;
        if (rawAddrId === undefined || rawAddrId === null) {
            throw createHttpError(400, "addressId is required.");
        }
        if (typeof rawAddrId !== "string" || !mongoose.Types.ObjectId.isValid(rawAddrId)) {
            throw createHttpError(400, "Invalid address ID.");
        }
        data.addressId = rawAddrId;
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "openingTime")) {
        const openingTime = validateRequiredString(body.openingTime, "openingTime", 4, 5);
        if (!TIME_24H_REGEX.test(openingTime)) {
            throw createHttpError(400, "openingTime must be in HH:MM 24-hour format.");
        }
        data.openingTime = openingTime;
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "closingTime")) {
        const closingTime = validateRequiredString(body.closingTime, "closingTime", 4, 5);
        if (!TIME_24H_REGEX.test(closingTime)) {
            throw createHttpError(400, "closingTime must be in HH:MM 24-hour format.");
        }
        data.closingTime = closingTime;
    }

    if (Object.prototype.hasOwnProperty.call(body, "isOpen")) {
        if (typeof body.isOpen !== "boolean") {
            throw createHttpError(400, "isOpen must be a boolean.");
        }
        data.isOpen = body.isOpen;
    }

    if (isUpdate && Object.keys(data).length === 0) {
        throw createHttpError(400, "No fields provided for update.");
    }

    return data;
};

const verifyAddressOwnership = async (addressId, expectedOwnerId) => {
    const address = await Address.findById(addressId);
    if (!address) {
        throw createHttpError(404, "Address not found.");
    }
    if (address.userId.toString() !== expectedOwnerId.toString()) {
        throw createHttpError(403, "You can only link an address that belongs to the restaurant owner.");
    }
    return address;
};

const resolveOptionalCaller = async (req) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return null;
    }
    const token = authHeader.slice(7).trim();
    const jwtSecret = process.env.JWT_SECRET?.trim();
    if (!token || !jwtSecret) {
        return null;
    }
    try {
        const decoded = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
        if (!decoded?.userId || !mongoose.Types.ObjectId.isValid(decoded.userId)) {
            return null;
        }
        const user = await User.findById(decoded.userId).select("_id role");
        if (!user || !USER_ROLES.includes(user.role)) {
            return null;
        }
        return { userId: user._id.toString(), role: user.role };
    } catch {
        return null;
    }
};

const handleControllerError = (res, error) => {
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
            message: `A restaurant with this ${field} already exists.`,
        });
    }

    console.error(error?.message || error);
    return res.status(500).json({
        success: false,
        message: "Internal Server Error.",
    });
};

export const createRestaurant = async (req, res) => {
    try {
        const ownerId = req.user.userId;
        const payload = parseRestaurantPayload(req.body, { isUpdate: false });

        await verifyAddressOwnership(payload.addressId, ownerId);

        const existingPhone = await Restaurant.findOne({ phoneNumber: payload.phoneNumber });
        if (existingPhone) {
            return res.status(409).json({
                success: false,
                message: "Phone number is already registered to another restaurant.",
            });
        }

        if (payload.email) {
            const existingEmail = await Restaurant.findOne({ email: payload.email });
            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered to another restaurant.",
                });
            }
        }

        const existingName = await Restaurant.findOne({
            ownerId,
            restaurantName: payload.restaurantName,
        });
        if (existingName) {
            return res.status(409).json({
                success: false,
                message: "You already have a restaurant with this name.",
            });
        }

        const restaurant = await Restaurant.create({
            ...payload,
            ownerId,
        });

        return res.status(201).json({
            success: true,
            message: "Restaurant created successfully.",
            restaurant,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getAllRestaurants = async (req, res) => {
    try {
        const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
        const rawLimit = Number.parseInt(req.query.limit, 10) || 10;
        const limit = Math.min(50, Math.max(1, rawLimit));
        const skip = (page - 1) * limit;

        const filter = {
            status: "Approved",
            isActive: { $ne: false },
        };

        if (req.query.isOpen === "true") {
            filter.isOpen = true;
        } else if (req.query.isOpen === "false") {
            filter.isOpen = false;
        }

        if (typeof req.query.cuisine === "string" && req.query.cuisine.trim()) {
            filter.cuisines = new RegExp(`^${escapeRegex(req.query.cuisine.trim())}$`, "i");
        }

        if (typeof req.query.search === "string" && req.query.search.trim()) {
            const regex = new RegExp(escapeRegex(req.query.search.trim()), "i");
            filter.$or = [
                { restaurantName: regex },
                { description: regex },
                { cuisines: regex },
            ];
        }

        const sortOption =
            req.query.sort === "rating"
                ? { rating: -1, totalReviews: -1, createdAt: -1 }
                : { createdAt: -1 };

        const [restaurants, total] = await Promise.all([
            Restaurant.find(filter)
                .select("-email -phoneNumber")
                .populate("ownerId", "name")
                .populate("addressId", "addressType street landmark city state pincode")
                .sort(sortOption)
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
        return handleControllerError(res, error);
    }
};

export const getMyRestaurants = async (req, res) => {
    try {
        const ownerId = req.user.userId;
        const restaurants = await Restaurant.find({ ownerId })
            .populate("addressId", "addressType street landmark city state pincode isDefault")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: restaurants.length,
            restaurants,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getRestaurantById = async (req, res) => {
    try {
        const { restaurantId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(restaurantId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid restaurant ID.",
            });
        }

        const restaurant = await Restaurant.findById(restaurantId)
            .populate("ownerId", "name")
            .populate("addressId", "addressType street landmark city state pincode");

        if (!restaurant) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        const caller = await resolveOptionalCaller(req);
        const isPrivilegedViewer =
            caller &&
            (caller.role === "admin" ||
                restaurant.ownerId?._id?.toString() === caller.userId ||
                restaurant.ownerId?.toString() === caller.userId);

        if (!isPrivilegedViewer && (restaurant.isActive === false || restaurant.status !== "Approved")) {
            return res.status(404).json({
                success: false,
                message: "Restaurant not found.",
            });
        }

        return res.status(200).json({
            success: true,
            restaurant,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const updateRestaurant = async (req, res) => {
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

        const isOwner = restaurant.ownerId.toString() === req.user.userId;
        const isAdmin = req.user.role === "admin";
        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this restaurant.",
            });
        }

        const payload = parseRestaurantPayload(req.body, { isUpdate: true });

        if (payload.addressId) {
            await verifyAddressOwnership(payload.addressId, restaurant.ownerId);
        }

        if (payload.phoneNumber) {
            const existingPhone = await Restaurant.findOne({
                _id: { $ne: restaurantId },
                phoneNumber: payload.phoneNumber,
            });
            if (existingPhone) {
                return res.status(409).json({
                    success: false,
                    message: "Phone number is already registered to another restaurant.",
                });
            }
        }

        if (payload.email) {
            const existingEmail = await Restaurant.findOne({
                _id: { $ne: restaurantId },
                email: payload.email,
            });
            if (existingEmail) {
                return res.status(409).json({
                    success: false,
                    message: "Email is already registered to another restaurant.",
                });
            }
        }

        if (payload.restaurantName) {
            const existingName = await Restaurant.findOne({
                _id: { $ne: restaurantId },
                ownerId: restaurant.ownerId,
                restaurantName: payload.restaurantName,
            });
            if (existingName) {
                return res.status(409).json({
                    success: false,
                    message: "You already have a restaurant with this name.",
                });
            }
        }

        const updateOps = { $set: {} };
        for (const [key, value] of Object.entries(payload)) {
            if (key === "email" && value === undefined) {
                updateOps.$unset = { email: "" };
            } else {
                updateOps.$set[key] = value;
            }
        }
        if (Object.keys(updateOps.$set).length === 0) {
            delete updateOps.$set;
        }

        const updatedRestaurant = await Restaurant.findByIdAndUpdate(
            restaurantId,
            updateOps,
            {
                returnDocument: "after",
                runValidators: true,
            }
        );

        return res.status(200).json({
            success: true,
            message: "Restaurant updated successfully.",
            restaurant: updatedRestaurant,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const toggleRestaurantOpen = async (req, res) => {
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

        const isOwner = restaurant.ownerId.toString() === req.user.userId;
        const isAdmin = req.user.role === "admin";
        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this restaurant.",
            });
        }

        if (restaurant.isActive === false) {
            return res.status(400).json({
                success: false,
                message: "Deactivated restaurant cannot be opened.",
            });
        }

        if (restaurant.status === "Rejected") {
            return res.status(400).json({
                success: false,
                message: "Rejected restaurant cannot be opened.",
            });
        }

        let nextIsOpen = !restaurant.isOpen;
        if (req.body && Object.keys(req.body).length > 0) {
            if (!isPlainObject(req.body)) {
                return res.status(400).json({
                    success: false,
                    message: "Request body must be a valid JSON object.",
                });
            }
            const extraKeys = Object.keys(req.body).filter((k) => k !== "isOpen");
            if (extraKeys.length > 0 || typeof req.body.isOpen !== "boolean") {
                return res.status(400).json({
                    success: false,
                    message: "Only boolean field isOpen is allowed.",
                });
            }
            nextIsOpen = req.body.isOpen;
        }

        restaurant.isOpen = nextIsOpen;
        await restaurant.save();

        return res.status(200).json({
            success: true,
            message: `Restaurant is now ${restaurant.isOpen ? "open" : "closed"}.`,
            restaurant,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const deleteRestaurant = async (req, res) => {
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

        const isOwner = restaurant.ownerId.toString() === req.user.userId;
        const isAdmin = req.user.role === "admin";
        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to delete this restaurant.",
            });
        }

        const [hasOrders, hasFoods, hasCategories] = await Promise.all([
            Order.exists({ restaurantId }),
            Food.exists({ restaurantId }),
            Category.exists({ restaurantId }),
        ]);

        if (hasOrders || hasFoods || hasCategories) {
            const deactivated = await Restaurant.findByIdAndUpdate(
                restaurantId,
                { $set: { isActive: false, isOpen: false } },
                { returnDocument: "after" }
            );

            return res.status(200).json({
                success: true,
                action: "deactivated",
                message:
                    "Restaurant has existing menu items or orders and has been deactivated safely without deleting historical records.",
                restaurant: deactivated,
            });
        }

        await Restaurant.findByIdAndDelete(restaurantId);

        return res.status(200).json({
            success: true,
            action: "deleted",
            message: "Restaurant deleted successfully.",
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
