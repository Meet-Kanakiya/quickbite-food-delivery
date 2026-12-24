import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User, { USER_ROLES } from "../models/user.model.js";

const authMiddleware = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Access denied. No token provided.",
            });
        }

        const token = authHeader.slice(7).trim();

        if (!token) {
            return res.status(401).json({
                success: false,
                message: "Access denied. Invalid token format.",
            });
        }

        const jwtSecret = process.env.JWT_SECRET?.trim();
        if (!jwtSecret) {
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error.",
            });
        }

        const decoded = jwt.verify(token, jwtSecret, {
            algorithms: ["HS256"],
        });

        if (
            !decoded?.userId ||
            !mongoose.Types.ObjectId.isValid(decoded.userId) ||
            !decoded?.role ||
            !USER_ROLES.includes(decoded.role)
        ) {
            return res.status(401).json({
                success: false,
                message: "Invalid token payload.",
            });
        }

        const user = await User.findById(decoded.userId).select("_id role isActive");

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "User no longer exists.",
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Account has been deactivated. Please contact QuickBite support.",
            });
        }

        if (!user.role || !USER_ROLES.includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Invalid or missing user role.",
            });
        }

        req.user = {
            userId: user._id.toString(),
            role: user.role,
        };

        next();
    } catch (error) {
        if (error.name === "TokenExpiredError") {
            return res.status(401).json({
                success: false,
                message: "Token expired. Please login again.",
            });
        }

        if (error.name === "JsonWebTokenError" || error.name === "NotBeforeError") {
            return res.status(401).json({
                success: false,
                message: "Invalid or Expired Token.",
            });
        }

        return next(error);
    }
};

export default authMiddleware;