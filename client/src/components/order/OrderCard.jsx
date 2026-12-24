import { Link } from "react-router-dom";
import { ChevronRight, Store } from "lucide-react";
import {
    formatCurrency,
    formatDateTime,
    ORDER_STATUS_META,
} from "../../utils/formatters";

const OrderCard = ({ order }) => {
    const meta = ORDER_STATUS_META[order.orderStatus] || {
        label: order.orderStatus,
        badgeClass: "bg-gray-100 text-gray-700 border-gray-200",
    };

    const itemsPreview = (order.items || [])
        .map((i) => `${i.quantity}× ${i.foodName}`)
        .join(", ");

    return (
        <Link
            to={`/orders/${order._id}`}
            className="qb-card group block rounded-3xl p-4 transition hover:-translate-y-0.5 hover:shadow-md"
        >
            <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF4EA] text-[#F45A00]">
                        <Store className="h-5 w-5" />
                    </span>
                    <div>
                        <h3 className="text-base font-extrabold text-[#171717] group-hover:text-[#F45A00]">
                            {order.restaurantId?.restaurantName || "QuickBite Kitchen"}
                        </h3>
                        <p className="text-xs text-[#737373]">
                            {formatDateTime(order.createdAt)} • ID #{order._id.slice(-6).toUpperCase()}
                        </p>
                    </div>
                </div>

                <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${meta.badgeClass}`}
                >
                    {meta.label}
                </span>
            </div>

            <p className="mt-3 line-clamp-2 text-sm text-[#737373]">{itemsPreview}</p>

            <div className="mt-3 flex items-center justify-between border-t border-[#F0E5DC] pt-3">
                <div className="flex items-center gap-3">
                    <span className="text-base font-extrabold text-[#171717]">
                        {formatCurrency(order.totalAmount)}
                    </span>
                    <span className="rounded-full bg-[#FFF4EA] px-2.5 py-0.5 text-[11px] font-bold text-[#737373]">
                        {order.paymentMethod} • {order.paymentStatus}
                    </span>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F45A00]">
                    View Details
                    <ChevronRight className="h-4 w-4" />
                </span>
            </div>
        </Link>
    );
};

export default OrderCard;
