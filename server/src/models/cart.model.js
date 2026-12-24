import mongoose from "mongoose";

const cartSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        foodId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Food",
            required: true,
        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        quantity: {
            type: Number,
            default: 1,
            required: true,
            min: 1,
        },
    },
    {
        timestamps: true,
    }
);

cartSchema.index(
    {
        userId: 1,
        foodId: 1,
    },
    {
        unique: true,
    }
);

const Cart = mongoose.model("Cart", cartSchema);

export default Cart;
