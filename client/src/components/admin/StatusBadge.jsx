import { RESTAURANT_STATUS_META } from "../../utils/formatters";

export const ROLE_META = {
    customer: {
        label: "Customer",
        badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    },
    restaurantOwner: {
        label: "Restaurant Owner",
        badgeClass: "bg-orange-50 text-[#F45A00] border-orange-200",
    },
    admin: {
        label: "Admin",
        badgeClass: "bg-neutral-900 text-white border-neutral-800",
    },
};

export const RoleBadge = ({ role }) => {
    const meta = ROLE_META[role] || {
        label: role || "Unknown",
        badgeClass: "bg-gray-100 text-[#737373] border-gray-200",
    };
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
        >
            {meta.label}
        </span>
    );
};

export const ActiveBadge = ({ isActive, activeLabel = "Active", inactiveLabel = "Inactive" }) => (
    <span
        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
            isActive !== false
                ? "border-emerald-200 bg-emerald-50 text-[#168A45]"
                : "border-rose-200 bg-rose-50 text-[#DC3545]"
        }`}
    >
        {isActive !== false ? activeLabel : inactiveLabel}
    </span>
);

export const RestaurantApprovalBadge = ({ status }) => {
    const meta = RESTAURANT_STATUS_META[status] || RESTAURANT_STATUS_META.Pending;
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${meta.badgeClass}`}
        >
            {meta.label}
        </span>
    );
};
