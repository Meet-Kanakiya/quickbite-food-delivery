import mongoose from "mongoose";
import jwt from "jsonwebtoken";
import User, { USER_ROLES } from "../models/user.model.js";

const INDIAN_MOBILE_REGEX = /^(?:\+91)?([6-9]\d{9})$/;
const INTERNATIONAL_E164_REGEX = /^\+[1-9]\d{7,14}$/;
const INDIAN_PINCODE_REGEX = /^[1-9]\d{5}$/;

export const isPlainObject = (value) =>
    Boolean(value) && typeof value === "object" && !Array.isArray(value);

/**
 * Normalizes Indian mobile numbers (10 digits starting with 6-9, optional +91)
 * to 10-digit canonical form and validates international E.164 numbers.
 */
export const normalizeAndValidatePhone = (rawPhone) => {
    if (typeof rawPhone !== "string") {
        return null;
    }

    const compacted = rawPhone.trim().replace(/[\s-]+/g, "");

    const indianMatch = compacted.match(INDIAN_MOBILE_REGEX);
    if (indianMatch) {
        return indianMatch[1];
    }

    if (compacted.startsWith("+91")) {
        return null;
    }

    if (INTERNATIONAL_E164_REGEX.test(compacted)) {
        return compacted;
    }

    return null;
};

export const validateIndianPincode = (rawPincode) => {
    if (typeof rawPincode !== "string") {
        return null;
    }

    const trimmed = rawPincode.trim();
    return INDIAN_PINCODE_REGEX.test(trimmed) ? trimmed : null;
};

export const createHttpError = (statusCode, message) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

export const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export const validateRequiredString = (value, label, minLen, maxLen) => {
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

export const validateOptionalString = (value, label, maxLen) => {
    if (value === null || typeof value !== "string") {
        throw createHttpError(400, `${label} must be a string.`);
    }
    const trimmed = value.trim();
    if (trimmed.length > maxLen) {
        throw createHttpError(400, `${label} must be at most ${maxLen} characters.`);
    }
    return trimmed;
};

export const runInTransaction = async (work) => {
    const session = await mongoose.startSession();
    try {
        let result;
        await session.withTransaction(async () => {
            result = await work(session);
        });
        return result;
    } finally {
        await session.endSession();
    }
};

export const resolveOptionalCaller = async (req) => {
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

export const handleControllerError = (res, error, duplicateMessage) => {
    if (error?.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    if (error?.code === 11000) {
        return res.status(409).json({
            success: false,
            message: duplicateMessage || "Duplicate record already exists.",
        });
    }

    console.error(error?.message || error);
    return res.status(500).json({
        success: false,
        message: "Internal Server Error.",
    });
};
