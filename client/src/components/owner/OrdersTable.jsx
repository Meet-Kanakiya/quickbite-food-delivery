import { Eye } from "lucide-react";
import {
    ALLOWED_OWNER_TRANSITIONS,
    formatCurrency,
    formatDateTime,
} from "../../utils/formatters";
import OrderStatusBadge from "./OrderStatusBadge";
import Button from "../common/Button";

const OrdersTable = ({
    orders = [],
    onViewOrder,
    onUpdateStatus,
    updatingOrderId = "",
}) => (
    <>
        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-2xl border border-[#EEEEEE] bg-white shadow-xs md:block">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EEEEEE] bg-[#F8F8F8] text-xs font-bold uppercase text-[#737373]">
                    <tr>
                        <th className="px-4 py-3.5">Order ID</th>
                        <th className="px-4 py-3.5">Customer & Restaurant</th>
                        <th className="px-4 py-3.5">Items</th>
                        <th className="px-4 py-3.5">Total</th>
                        <th className="px-4 py-3.5">Status</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                    {orders.map((order) => {
                        const primaryAction =
                            ALLOWED_OWNER_TRANSITIONS[order.orderStatus]?.[0] || null;
                        const isUpdating = updatingOrderId === order._id;

                        return (
                            <tr key={order._id} className="hover:bg-[#F8F8F8]/60">
                                <td className="px-4 py-3.5 font-mono text-xs font-bold text-[#171717]">
                                    #{order._id.slice(-6).toUpperCase()}
                                    <p className="mt-0.5 font-sans font-normal text-[11px] text-[#737373]">
                                        {formatDateTime(order.createdAt)}
                                    </p>
                                </td>
                                <td className="px-4 py-3.5">
                                    <p className="font-bold text-[#171717]">
                                        {order.userId?.name || order.deliveryAddress?.name || "Customer"}
                                    </p>
                                    <p className="text-xs text-[#737373]">
                                        {order.restaurantId?.restaurantName || "Kitchen"}
                                    </p>
                                </td>
                                <td className="max-w-[220px] px-4 py-3.5 text-xs text-[#737373]">
                                    <p className="line-clamp-2">
                                        {(order.items || [])
                                            .map((i) => `${i.quantity}× ${i.foodName}`)
                                            .join(", ")}
                                    </p>
                                </td>
                                <td className="px-4 py-3.5 font-extrabold text-[#171717]">
                                    {formatCurrency(order.totalAmount)}
                                </td>
                                <td className="px-4 py-3.5">
                                    <OrderStatusBadge status={order.orderStatus} />
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center justify-end gap-2">
                                        {primaryAction && (
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                loading={isUpdating}
                                                disabled={isUpdating}
                                                onClick={() =>
                                                    onUpdateStatus(order._id, primaryAction.nextStatus)
                                                }
                                            >
                                                {primaryAction.label}
                                            </Button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onViewOrder(order)}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            View
                                        </Button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="space-y-3 md:hidden">
            {orders.map((order) => {
                const primaryAction =
                    ALLOWED_OWNER_TRANSITIONS[order.orderStatus]?.[0] || null;
                const isUpdating = updatingOrderId === order._id;

                return (
                    <div
                        key={order._id}
                        className="rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs"
                    >
                        <div className="flex items-start justify-between gap-2">
                            <div>
                                <p className="font-mono text-xs font-bold text-[#171717]">
                                    #{order._id.slice(-6).toUpperCase()}
                                </p>
                                <p className="text-sm font-extrabold text-[#171717]">
                                    {order.userId?.name || order.deliveryAddress?.name || "Customer"}
                                </p>
                                <p className="text-xs text-[#737373]">
                                    {order.restaurantId?.restaurantName} •{" "}
                                    {formatDateTime(order.createdAt)}
                                </p>
                            </div>
                            <OrderStatusBadge status={order.orderStatus} />
                        </div>

                        <p className="mt-2 text-xs text-[#737373]">
                            {(order.items || [])
                                .map((i) => `${i.quantity}× ${i.foodName}`)
                                .join(", ")}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#EEEEEE] pt-3">
                            <span className="text-base font-extrabold text-[#171717]">
                                {formatCurrency(order.totalAmount)}
                            </span>
                            <div className="flex items-center gap-2">
                                {primaryAction && (
                                    <Button
                                        size="sm"
                                        variant="secondary"
                                        loading={isUpdating}
                                        disabled={isUpdating}
                                        onClick={() =>
                                            onUpdateStatus(order._id, primaryAction.nextStatus)
                                        }
                                    >
                                        {primaryAction.label}
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => onViewOrder(order)}
                                >
                                    View
                                </Button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    </>
);

export default OrdersTable;
