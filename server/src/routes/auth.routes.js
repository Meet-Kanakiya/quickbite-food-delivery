import express from "express";
import { 
    registerUser ,
    loginUser ,
    getProfile 
} from "../controllers/auth.controller.js";
import authMiddleware from "../middleware/auth.middleware.js";

const router = express.Router();

//Register Router
router.post("/register",registerUser);
router.post("/login",loginUser);

router.get(
    "/profile",
    authMiddleware,
    getProfile
);

export default router;
