import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
    {
        restaurantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Restaurant",
            required: true,
        },
        categoryName: {
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            default: "",
            trim: true,
        },
        isActive: {
            type: Boolean,
            default: true,
        },
    },
    {
        timestamps: true,
    }
);

categorySchema.index(
    {
        restaurantId: 1,
        categoryName: 1,
    },
    {
        unique: true,
    }
);

categorySchema.index({ restaurantId: 1, isActive: 1 });

const Category = mongoose.model("Category", categorySchema);

export default Category;
