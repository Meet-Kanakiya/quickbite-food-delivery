import mongoose from "mongoose";

export const ADDRESS_TYPES = ["HOME", "OFFICE", "HOSTEL", "OTHER"];

const addressSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        addressType: {
            type: String,
            enum: ADDRESS_TYPES,
            required: true,
            trim: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        phone: {
            type: String,
            required: true,
            trim: true,
        },
        street: {
            type: String,
            required: true,
            trim: true,
        },
        landmark: {
            type: String,
            default: "",
            trim: true,
        },
        city: {
            type: String,
            required: true,
            trim: true,
        },
        state: {
            type: String,
            required: true,
            trim: true,
        },
        pincode: {
            type: String,
            required: true,
            trim: true,
        },
        isDefault: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: true,
    }
);

addressSchema.index({ userId: 1, createdAt: -1 });

// Database-level guarantee: a user can have at most one address with isDefault: true
addressSchema.index(
    { userId: 1, isDefault: 1 },
    {
        unique: true,
        partialFilterExpression: { isDefault: true },
    }
);

const Address = mongoose.model("Address", addressSchema);

export default Address;