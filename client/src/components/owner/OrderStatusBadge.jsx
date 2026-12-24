import { ORDER_STATUS_META } from "../../utils/formatters";

const DOT_COLORS = {
    PLACED: "bg-[#E99A20]",
    CONFIRMED: "bg-sky-500",
    PREPARING: "bg-[#F45A00]",
    OUT_FOR_DELIVERY: "bg-indigo-500",
    DELIVERED: "bg-[#168A45]",
    CANCELLED: "bg-[#DC3545]",
};

const OrderStatusBadge = ({ status, showDot = true }) => {
    const meta = ORDER_STATUS_META[status] || {
        label: status,
        badgeClass: "bg-gray-100 text-gray-700 border-gray-200",
    };
    const dot = DOT_COLORS[status] || "bg-gray-400";

    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${meta.badgeClass}`}
        >
            {showDot && <span className={`h-1.5 w-1.5 rounded-full ${dot}`} />}
            {meta.label}
        </span>
    );
};

export default OrderStatusBadge;
