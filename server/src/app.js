import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import restaurantRoutes from "./routes/restaurant.routes.js";
import foodRoutes from "./routes/food.routes.js";
import categoryRoutes from "./routes/category.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import orderRoutes from "./routes/order.routes.js";
import addressRoutes from "./routes/address.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();

// CORS configuration
const allowedOrigins = process.env.CORS_ORIGIN
    ? process.env.CORS_ORIGIN
        .split(",")
        .map((origin) => origin.trim())
        .filter(Boolean)
    : ["http://localhost:5173"];

app.use(
    cors({
        origin: allowedOrigins,
        credentials: true,
    })
);


// Body parsers
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true }));

// Test & Health Routes
app.get("/", (req, res) => {
    res.send("🚀 QuickBite Backend is Running");
});

app.get("/api/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "QuickBite API is healthy.",
        uptime: process.uptime(),
    });
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/restaurants", restaurantRoutes);
app.use("/api/foods", foodRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/admin", adminRoutes);

// 404 Not Found Handler
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: `Route not found: ${req.method} ${req.originalUrl}`,
    });
});

// Centralized Error Handler
app.use((err, req, res, next) => {
    if (err instanceof SyntaxError && err.status === 400 && "body" in err) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON payload.",
        });
    }

    if (err.name === "ValidationError") {
        const messages = Object.values(err.errors || {}).map((e) => e.message);
        return res.status(400).json({
            success: false,
            message: messages[0] || "Validation error.",
        });
    }

    if (err.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid ID format.",
        });
    }

    if (err.code === 11000) {
        const field = Object.keys(err.keyPattern || err.keyValue || {})[0] || "field";
        return res.status(409).json({
            success: false,
            message: `Duplicate value for ${field}.`,
        });
    }

    const statusCode = err.statusCode || err.status || 500;
    const message = statusCode >= 500 ? "Internal Server Error." : err.message;

    if (statusCode >= 500) {
        console.error(err);
    }

    return res.status(statusCode).json({
        success: false,
        message,
    });
});

export default app;