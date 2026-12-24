/**
 * Secure CLI utility to provision an Administrator account in development.
 * Never exposed as a public HTTP endpoint.
 *
 * Usage:
 *   node scripts/createAdmin.js --name "Admin Name" --email "admin@quickbite.local" --phone "9876543210" --password "StrongPassword!1"
 */
import dns from "dns";
dns.setServers(["8.8.8.8", "1.1.1.1"]);

import dotenv from "dotenv";
dotenv.config();

import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "../src/models/user.model.js";
import { normalizeAndValidatePhone } from "../src/utils/validators.js";

const args = process.argv.slice(2);
const readArg = (flag) => {
    const idx = args.indexOf(flag);
    return idx !== -1 && args[idx + 1] ? args[idx + 1] : "";
};

const name = readArg("--name").trim();
const email = readArg("--email").trim().toLowerCase();
const phoneRaw = readArg("--phone").trim();
const password = readArg("--password");

if (!name || !email || !phoneRaw || !password) {
    console.error("Usage: node scripts/createAdmin.js --name \"...\" --email \"...\" --phone \"...\" --password \"...\"");
    process.exit(1);
}

const phoneNumber = normalizeAndValidatePhone(phoneRaw);
if (!phoneNumber) {
    console.error("Invalid phone number.");
    process.exit(1);
}

if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,72}$/.test(password)) {
    console.error("Password must be 8-72 chars with uppercase, lowercase, number, and symbol.");
    process.exit(1);
}

await mongoose.connect(process.env.MONGODB_URI, { serverSelectionTimeoutMS: 10000 });

const existing = await User.findOne({ $or: [{ email }, { phoneNumber }] });
if (existing) {
    console.error("An account with this email or phone number already exists.");
    await mongoose.disconnect();
    process.exit(1);
}

const hashedPassword = await bcrypt.hash(password, 10);
const admin = await User.create({
    name,
    email,
    phoneNumber,
    password: hashedPassword,
    role: "admin",
    isActive: true,
});

console.log(`Admin account created successfully: ${admin._id} (${admin.email})`);
await mongoose.disconnect();
