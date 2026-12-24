import mongoose from "mongoose";
import Address, { ADDRESS_TYPES } from "../models/address.model.js";
import Restaurant from "../models/restaurant.model.js";
import {
    isPlainObject,
    normalizeAndValidatePhone,
    validateIndianPincode,
} from "../utils/validators.js";

const ALLOWED_ADDRESS_FIELDS = new Set([
    "addressType",
    "name",
    "fullName",
    "phone",
    "phoneNumber",
    "street",
    "addressLine",
    "landmark",
    "city",
    "state",
    "pincode",
    "isDefault",
]);

const createHttpError = (statusCode, message) => {
    const err = new Error(message);
    err.statusCode = statusCode;
    return err;
};

const runInTransaction = async (work) => {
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

const resolveAliasedField = (body, primaryKey, aliasKey) => {
    const hasPrimary = Object.prototype.hasOwnProperty.call(body, primaryKey);
    const hasAlias = Object.prototype.hasOwnProperty.call(body, aliasKey);

    if (!hasPrimary && !hasAlias) {
        return { present: false, value: undefined };
    }

    if (hasPrimary && hasAlias) {
        if (
            typeof body[primaryKey] === "string" &&
            typeof body[aliasKey] === "string" &&
            body[primaryKey].trim() !== body[aliasKey].trim()
        ) {
            throw createHttpError(
                400,
                `Conflicting values provided for ${primaryKey} and ${aliasKey}.`
            );
        }
        if (body[primaryKey] !== body[aliasKey] && (typeof body[primaryKey] !== "string" || typeof body[aliasKey] !== "string")) {
            throw createHttpError(
                400,
                `Conflicting values provided for ${primaryKey} and ${aliasKey}.`
            );
        }
    }

    return {
        present: true,
        value: hasPrimary ? body[primaryKey] : body[aliasKey],
    };
};

const validateTextField = (value, fieldLabel, minLen, maxLen) => {
    if (value === undefined || value === null) {
        throw createHttpError(400, `${fieldLabel} is required.`);
    }
    if (typeof value !== "string") {
        throw createHttpError(400, `${fieldLabel} must be a string.`);
    }
    const trimmed = value.trim();
    if (trimmed.length === 0) {
        throw createHttpError(400, `${fieldLabel} cannot be empty.`);
    }
    if (trimmed.length < minLen || trimmed.length > maxLen) {
        throw createHttpError(
            400,
            `${fieldLabel} must be between ${minLen} and ${maxLen} characters.`
        );
    }
    return trimmed;
};

const parseAddressPayload = (body, { isUpdate = false } = {}) => {
    if (!isPlainObject(body)) {
        throw createHttpError(400, "Request body must be a valid JSON object.");
    }

    const unexpectedFields = Object.keys(body).filter(
        (key) => !ALLOWED_ADDRESS_FIELDS.has(key)
    );
    if (unexpectedFields.length > 0) {
        throw createHttpError(
            400,
            `Unexpected field(s) not allowed: ${unexpectedFields.join(", ")}.`
        );
    }

    const data = {};

    const nameField = resolveAliasedField(body, "name", "fullName");
    const phoneField = resolveAliasedField(body, "phone", "phoneNumber");
    const streetField = resolveAliasedField(body, "street", "addressLine");

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "addressType")) {
        const rawType = body.addressType;
        if (rawType === undefined || rawType === null) {
            throw createHttpError(400, "addressType is required.");
        }
        if (typeof rawType !== "string" || !ADDRESS_TYPES.includes(rawType.trim())) {
            throw createHttpError(
                400,
                `Invalid addressType. Allowed values: ${ADDRESS_TYPES.join(", ")}.`
            );
        }
        data.addressType = rawType.trim();
    }

    if (!isUpdate || nameField.present) {
        data.name = validateTextField(nameField.value, "Full name", 2, 80);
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
        data.phone = normalizedPhone;
    }

    if (!isUpdate || streetField.present) {
        data.street = validateTextField(streetField.value, "Address line", 5, 200);
    }

    if (Object.prototype.hasOwnProperty.call(body, "landmark")) {
        if (body.landmark === null || typeof body.landmark !== "string") {
            throw createHttpError(400, "landmark must be a string.");
        }
        const trimmedLandmark = body.landmark.trim();
        if (trimmedLandmark.length > 120) {
            throw createHttpError(400, "landmark must be at most 120 characters.");
        }
        data.landmark = trimmedLandmark;
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "city")) {
        data.city = validateTextField(body.city, "City", 2, 60);
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "state")) {
        data.state = validateTextField(body.state, "State", 2, 60);
    }

    if (!isUpdate || Object.prototype.hasOwnProperty.call(body, "pincode")) {
        if (body.pincode === undefined || body.pincode === null) {
            throw createHttpError(400, "Pincode is required.");
        }
        if (typeof body.pincode !== "string") {
            throw createHttpError(400, "Pincode must be a string.");
        }
        const validPincode = validateIndianPincode(body.pincode);
        if (!validPincode) {
            throw createHttpError(400, "Please provide a valid 6-digit Indian pincode.");
        }
        data.pincode = validPincode;
    }

    if (Object.prototype.hasOwnProperty.call(body, "isDefault")) {
        if (typeof body.isDefault !== "boolean") {
            throw createHttpError(400, "isDefault must be a boolean.");
        }
        data.isDefault = body.isDefault;
    }

    if (isUpdate && Object.keys(data).length === 0) {
        throw createHttpError(400, "No fields provided for update.");
    }

    return data;
};

const handleControllerError = (res, error) => {
    if (error?.statusCode) {
        return res.status(error.statusCode).json({
            success: false,
            message: error.message,
        });
    }

    if (error?.code === 11000) {
        return res.status(409).json({
            success: false,
            message: "Default address conflict. Please retry.",
        });
    }

    console.error(error?.message || error);
    return res.status(500).json({
        success: false,
        message: "Internal Server Error.",
    });
};

export const createAddress = async (req, res) => {
    try {
        const userId = req.user.userId;
        const payload = parseAddressPayload(req.body, { isUpdate: false });

        const address = await runInTransaction(async (session) => {
            const existingCount = await Address.countDocuments({ userId }).session(session);
            const shouldBeDefault = existingCount === 0 ? true : Boolean(payload.isDefault);

            if (shouldBeDefault && existingCount > 0) {
                await Address.updateMany(
                    { userId, isDefault: true },
                    { $set: { isDefault: false } },
                    { session }
                );
            }

            const [created] = await Address.create(
                [
                    {
                        userId,
                        ...payload,
                        isDefault: shouldBeDefault,
                    },
                ],
                { session }
            );

            return created;
        });

        return res.status(201).json({
            success: true,
            message: "Address created successfully.",
            address,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getMyAddresses = async (req, res) => {
    try {
        const userId = req.user.userId;

        const addresses = await Address.find({ userId }).sort({
            isDefault: -1,
            updatedAt: -1,
            createdAt: -1,
        });

        const defaultAddress = addresses.find((addr) => addr.isDefault) || null;

        return res.status(200).json({
            success: true,
            count: addresses.length,
            defaultAddressId: defaultAddress?._id || null,
            addresses,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const getAddressById = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { addressId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID.",
            });
        }

        const address = await Address.findOne({
            _id: addressId,
            userId,
        });

        if (!address) {
            return res.status(404).json({
                success: false,
                message: "Address not found.",
            });
        }

        return res.status(200).json({
            success: true,
            address,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const updateAddress = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { addressId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID.",
            });
        }

        const payload = parseAddressPayload(req.body, { isUpdate: true });

        const updatedAddress = await runInTransaction(async (session) => {
            const existing = await Address.findOne({
                _id: addressId,
                userId,
            }).session(session);

            if (!existing) {
                throw createHttpError(404, "Address not found.");
            }

            if (payload.isDefault === false && existing.isDefault) {
                throw createHttpError(
                    400,
                    "Cannot unset the default address directly. Set another address as default instead."
                );
            }

            if (payload.isDefault === true && !existing.isDefault) {
                await Address.updateMany(
                    { userId, _id: { $ne: addressId }, isDefault: true },
                    { $set: { isDefault: false } },
                    { session }
                );
            }

            return Address.findOneAndUpdate(
                { _id: addressId, userId },
                { $set: payload },
                {
                    returnDocument: "after",
                    runValidators: true,
                    session,
                }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Address updated successfully.",
            address: updatedAddress,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const setDefaultAddress = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { addressId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID.",
            });
        }

        const updatedAddress = await runInTransaction(async (session) => {
            const existing = await Address.findOne({
                _id: addressId,
                userId,
            }).session(session);

            if (!existing) {
                throw createHttpError(404, "Address not found.");
            }

            await Address.updateMany(
                { userId, _id: { $ne: addressId }, isDefault: true },
                { $set: { isDefault: false } },
                { session }
            );

            if (existing.isDefault) {
                return existing;
            }

            return Address.findOneAndUpdate(
                { _id: addressId, userId },
                { $set: { isDefault: true } },
                { returnDocument: "after", session }
            );
        });

        return res.status(200).json({
            success: true,
            message: "Default address updated successfully.",
            address: updatedAddress,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};

export const deleteAddress = async (req, res) => {
    try {
        const userId = req.user.userId;
        const { addressId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(addressId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid address ID.",
            });
        }

        const linkedRestaurant = await Restaurant.exists({ addressId });
        if (linkedRestaurant) {
            return res.status(409).json({
                success: false,
                message: "Cannot delete an address that is linked to a restaurant.",
            });
        }

        const result = await runInTransaction(async (session) => {
            const deleted = await Address.findOneAndDelete(
                { _id: addressId, userId },
                { session }
            );

            if (!deleted) {
                throw createHttpError(404, "Address not found.");
            }

            let replacementDefault = null;
            if (deleted.isDefault) {
                const candidate = await Address.findOne({ userId })
                    .sort({ updatedAt: -1, createdAt: -1 })
                    .session(session);

                if (candidate) {
                    replacementDefault = await Address.findOneAndUpdate(
                        { _id: candidate._id, userId },
                        { $set: { isDefault: true } },
                        { returnDocument: "after", session }
                    );
                }
            }

            return { replacementDefault };
        });

        return res.status(200).json({
            success: true,
            message: "Address deleted successfully.",
            newDefaultAddressId: result.replacementDefault?._id || null,
        });
    } catch (error) {
        return handleControllerError(res, error);
    }
};
