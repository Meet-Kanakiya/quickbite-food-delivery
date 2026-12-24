import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
    {
        restaurantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
            required: true,
        },
        categoryId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Category",
            required: true,
        },
        foodName: {
            type: String,
            required: true,
            trim: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        image: {
            type: String,
            default: "",
            trim: true,
        },
        isAvailable: {
            type: Boolean,
            default: true,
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
    },
    {
        timestamps: true,
    }
);

foodSchema.index(
    {
        restaurantId: 1,
        foodName: 1,
    },
    {
        unique: true,
    }
);

foodSchema.index({ restaurantId: 1, isAvailable: 1, isActive: 1 });
foodSchema.index({ categoryId: 1, isAvailable: 1, isActive: 1 });

const Food = mongoose.model("Food", foodSchema);

export default Food;
