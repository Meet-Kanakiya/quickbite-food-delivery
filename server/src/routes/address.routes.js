import express from "express";
import authMiddleware from "../middleware/auth.middleware.js";
import { authorizeRoles } from "../middleware/role.middleware.js";
import {
    createAddress,
    deleteAddress,
    getAddressById,
    getMyAddresses,
    setDefaultAddress,
    updateAddress,
} from "../controllers/address.controller.js";

const router = express.Router();

// Customers manage delivery addresses and restaurantOwners manage restaurant addresses
router.use(authMiddleware, authorizeRoles("customer", "restaurantOwner"));

router.post("/", createAddress);
router.get("/", getMyAddresses);
router.get("/:addressId", getAddressById);
router.put("/:addressId", updateAddress);
router.patch("/:addressId", updateAddress);
router.patch("/:addressId/default", setDefaultAddress);
router.delete("/:addressId", deleteAddress);

export default router;
