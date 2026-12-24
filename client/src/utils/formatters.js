const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const INDIAN_MOBILE_REGEX = /^(?:\+91)?([6-9]\d{9})$/;
const INTERNATIONAL_E164_REGEX = /^\+[1-9]\d{7,14}$/;
const INDIAN_PINCODE_REGEX = /^[1-9]\d{5}$/;
const PASSWORD_STRENGTH_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9])\S{8,72}$/;

export const formatCurrency = (amount) => {
    const num = Number(amount);
    if (!Number.isFinite(num)) return "₹0";
    return `₹${Number.isInteger(num) ? num : num.toFixed(2)}`;
};

export const formatDateTime = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
    });
};

export const validateEmail = (email) =>
    typeof email === "string" && EMAIL_REGEX.test(email.trim().toLowerCase());

export const validatePhone = (phone) => {
    if (typeof phone !== "string") return false;
    const compacted = phone.trim().replace(/[\s-]+/g, "");
    if (INDIAN_MOBILE_REGEX.test(compacted)) return true;
    if (compacted.startsWith("+91")) return false;
    return INTERNATIONAL_E164_REGEX.test(compacted);
};

export const validatePincode = (pincode) =>
    typeof pincode === "string" && INDIAN_PINCODE_REGEX.test(pincode.trim());

export const validateStrongPassword = (password) =>
    typeof password === "string" && PASSWORD_STRENGTH_REGEX.test(password);

export const ORDER_STATUS_META = {
    PLACED: {
        label: "Order Placed",
        badgeClass: "bg-amber-50 text-amber-700 border-amber-200",
    },
    CONFIRMED: {
        label: "Confirmed",
        badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    },
    PREPARING: {
        label: "Preparing",
        badgeClass: "bg-orange-50 text-[#F45A00] border-orange-200",
    },
    OUT_FOR_DELIVERY: {
        label: "Out for Delivery",
        badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    },
    DELIVERED: {
        label: "Delivered",
        badgeClass: "bg-emerald-50 text-[#168A45] border-emerald-200",
    },
    CANCELLED: {
        label: "Cancelled",
        badgeClass: "bg-rose-50 text-[#DC3545] border-rose-200",
    },
};

export const ORDER_TIMELINE_STEPS = [
    { key: "PLACED", label: "Order Placed", description: "We received your order" },
    { key: "CONFIRMED", label: "Confirmed", description: "Restaurant accepted your order" },
    { key: "PREPARING", label: "Preparing", description: "Chef is cooking fresh food" },
    { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", description: "Rider is on the way" },
    { key: "DELIVERED", label: "Delivered", description: "Enjoy your meal!" },
];

export const ALLOWED_OWNER_TRANSITIONS = {
    PLACED: [
        { nextStatus: "CONFIRMED", label: "Confirm Order", variant: "primary" },
        { nextStatus: "CANCELLED", label: "Cancel Order", variant: "danger" },
    ],
    CONFIRMED: [{ nextStatus: "PREPARING", label: "Start Preparing", variant: "primary" }],
    PREPARING: [
        { nextStatus: "OUT_FOR_DELIVERY", label: "Dispatch Order", variant: "primary" },
    ],
    OUT_FOR_DELIVERY: [
        { nextStatus: "DELIVERED", label: "Mark Delivered", variant: "primary" },
    ],
    DELIVERED: [],
    CANCELLED: [],
};

export const RESTAURANT_STATUS_META = {
    Pending: {
        label: "Pending Approval",
        badgeClass: "bg-amber-50 text-[#E99A20] border-amber-200",
    },
    Approved: {
        label: "Approved",
        badgeClass: "bg-emerald-50 text-[#168A45] border-emerald-200",
    },
    Rejected: {
        label: "Rejected",
        badgeClass: "bg-rose-50 text-[#DC3545] border-rose-200",
    },
};
