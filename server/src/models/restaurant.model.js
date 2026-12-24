import mongoose from "mongoose";

export const RESTAURANT_STATUSES = ["Pending", "Approved", "Rejected"];

const restaurantSchema = new mongoose.Schema(
    {
        restaurantName: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        cuisines: {
            type: [String],
            default: [],
        },
        logo: {
            type: String,
            default: "",
            trim: true,
        },
        coverImage: {
            type: String,
            default: "",
            trim: true,
        },
        phoneNumber: {
            type: String,
            unique: true,
            trim: true,
            required: true,
        },
        email: {
            type: String,
            required: false,
            trim: true,
            unique: true,
            sparse: true,
            lowercase: true,
        },
        addressId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Address",
            required: true,
        },
        openingTime: {
            type: String,
            required: true,
            trim: true,
        },
        closingTime: {
            type: String,
            required: true,
            trim: true,
        },
        isOpen: {
            type: Boolean,
            default: false,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
        rating: {
            type: Number,
            default: 0,
            min: 0,
            max: 5,
        },
        totalReviews: {
            type: Number,
            default: 0,
            min: 0,
        },
        ownerId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        status: {
            type: String,
            enum: RESTAURANT_STATUSES,
            default: "Pending",
        },
        rejectionReason: {
            type: String,
            default: "",
            trim: true,
        },
        reviewedAt: {
            type: Date,
        },
        reviewedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
        },
    },
    {
        timestamps: true,
    }
);

restaurantSchema.index({ ownerId: 1, createdAt: -1 });
restaurantSchema.index({ status: 1, isActive: 1, isOpen: 1 });

const Restaurant = mongoose.model("Restaurant", restaurantSchema);

export default Restaurant;
