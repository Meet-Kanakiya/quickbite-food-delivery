import { USER_ROLES } from "../models/user.model.js";

/**
 * Restricts route access to users whose req.user.role is in allowedRoles.
 * Must be mounted after authMiddleware.
 */
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: "Authentication required.",
            });
        }

        if (!req.user.role || !USER_ROLES.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. Invalid or missing user role.",
            });
        }

        if (allowedRoles.length === 0 || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "Access denied. You do not have permission to perform this action.",
            });
        }

        next();
    };
};

export default authorizeRoles;
