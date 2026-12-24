import User, { USER_ROLES } from "../models/user.model.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { isPlainObject, normalizeAndValidatePhone } from "../utils/validators.js";

const ALLOWED_REGISTER_FIELDS = new Set([
    "name",
    "email",
    "password",
    "phoneNumber",
    "role",
]);

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,72}$/;

export const registerUser = async (req, res) => {
    try {
        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const unexpectedFields = Object.keys(req.body).filter(
            (key) => !ALLOWED_REGISTER_FIELDS.has(key)
        );
        if (unexpectedFields.length > 0) {
            return res.status(400).json({
                success: false,
                message: `Unexpected field(s) not allowed: ${unexpectedFields.join(", ")}.`,
            });
        }

        const { name, email, password, phoneNumber, role } = req.body;

        // Required presence and type validation
        const requiredFields = { name, email, password, phoneNumber };
        for (const [field, value] of Object.entries(requiredFields)) {
            if (value === undefined || value === null) {
                return res.status(400).json({
                    success: false,
                    message: `${field} is required.`,
                });
            }
            if (typeof value !== "string") {
                return res.status(400).json({
                    success: false,
                    message: `${field} must be a string.`,
                });
            }
            if (value.trim().length === 0) {
                return res.status(400).json({
                    success: false,
                    message: `${field} cannot be empty.`,
                });
            }
        }

        const trimmedName = name.trim();
        if (trimmedName.length < 2 || trimmedName.length > 80) {
            return res.status(400).json({
                success: false,
                message: "Name must be between 2 and 80 characters.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();
        if (normalizedEmail.length > 254 || !EMAIL_REGEX.test(normalizedEmail)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid email address.",
            });
        }

        const normalizedPhone = normalizeAndValidatePhone(phoneNumber);
        if (!normalizedPhone) {
            return res.status(400).json({
                success: false,
                message:
                    "Please provide a valid 10-digit Indian mobile number or international E.164 number (e.g., +14155552671).",
            });
        }

        if (!PASSWORD_STRENGTH_REGEX.test(password)) {
            return res.status(400).json({
                success: false,
                message:
                    "Password must be 8-72 characters with no spaces and include uppercase, lowercase, number, and special character.",
            });
        }

        // Prevent privilege escalation or invalid role values on public registration
        if (role !== undefined) {
            if (typeof role !== "string" || !USER_ROLES.includes(role)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid role specified.",
                });
            }

            if (role !== "customer") {
                return res.status(403).json({
                    success: false,
                    message: "You are not allowed to register with a privileged role.",
                });
            }
        }

        // Check existing user by email or phoneNumber
        const existingUser = await User.findOne({
            $or: [{ email: normalizedEmail }, { phoneNumber: normalizedPhone }],
        });

        if (existingUser) {
            const message =
                existingUser.email === normalizedEmail
                    ? "Email Already Registered."
                    : "Phone Number Already Registered.";

            return res.status(409).json({
                success: false,
                message,
            });
        }
        
        //Hash password
        const hashedPassword = await bcrypt.hash(password,10);

        //Create user (always force 'customer' role on public registration)
        const user = await User.create({
            name: trimmedName,
            email: normalizedEmail,
            password : hashedPassword,
            phoneNumber: normalizedPhone,
            role: "customer",
        });

        //Success Response
        return res.status(201).json({
            success:true,
            message:"User Registered Successfully.",
            user:{
                id : user._id,
                name : user.name,
                email : user.email,
                role : user.role,
            },
        });

    }catch(error){
        if (error?.code === 11000) {
            const duplicateField = Object.keys(error.keyPattern || error.keyValue || {})[0];
            const message =
                duplicateField === "phoneNumber"
                    ? "Phone Number Already Registered."
                    : duplicateField === "email"
                      ? "Email Already Registered."
                      : "User already exists.";

            return res.status(409).json({
                success: false,
                message,
            });
        }

        console.error(error);

        return res.status(500).json({
            success:false,
            message:"Internal Server Error !"
        });
    }
};
export const loginUser = async (req,res) => {
    try{
        if (!isPlainObject(req.body)) {
            return res.status(400).json({
                success: false,
                message: "Request body must be a valid JSON object.",
            });
        }

        const { email, password } = req.body;

        //Validation
        if (
            typeof email !== "string" ||
            typeof password !== "string" ||
            !email.trim() ||
            !password
        ) {
            return res.status(400).json({
                success: false,
                message: "Email and Password are required.",
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        // Reject excessively long password inputs to prevent bcrypt CPU DoS
        if (password.length > 128) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password!",
            });
        }

        // Check existing user (explicitly include password hash since schema sets select: false)
        const user = await User.findOne({ email: normalizedEmail }).select("+password");

        if (!user || !user.password) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password!",
            });
        }

        // Compare Password
        const isPasswordMatch = await bcrypt.compare(password, user.password);

        if (!isPasswordMatch) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password!",
            });
        }

        if (user.isActive === false) {
            return res.status(403).json({
                success: false,
                message: "Your account has been deactivated. Please contact QuickBite support.",
            });
        }

        if (!user.role || !USER_ROLES.includes(user.role)) {
            return res.status(403).json({
                success: false,
                message: "User account role is invalid or missing.",
            });
        }

        const jwtSecret = process.env.JWT_SECRET?.trim();
        if (!jwtSecret) {
            return res.status(500).json({
                success: false,
                message: "Server authentication configuration error.",
            });
        }

        // Generate JWT with minimal non-sensitive claims
        const token = jwt.sign(
            {
                userId: user._id.toString(),
                role: user.role,
            },
            jwtSecret,
            {
                expiresIn: process.env.JWT_EXPIRES_IN || "7d",
            }
        );

        return res.status(200).json({
            success:true,
            message:"Login Successfully",
            token,
            user:{
                id:user._id,
                name:user.name,
                email:user.email,
                role:user.role
            },
        });

    }catch(error){

        console.error(error);

        return res.status(500).json({
            success:false,
            message:"Internal Server Error !"
        });
    }
};

export const getProfile = async (req, res) => {
    try {

        const user = await User.findById(req.user.userId)
            .select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "User not found."
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {

        console.error(error);

        return res.status(500).json({
            success: false,
            message: "Internal Server Error"
        });

    }
};
