import { MapPin, Store, User } from "lucide-react";
import Modal from "../common/Modal";
import Button from "../common/Button";
import OrderStatusBadge from "./OrderStatusBadge";
import {
    ALLOWED_OWNER_TRANSITIONS,
    formatCurrency,
    formatDateTime,
} from "../../utils/formatters";

const OrderDetailsModal = ({
    order,
    open,
    onClose,
    onUpdateStatus,
    updatingStatus = false,
}) => {
    if (!order) return null;

    const actions = ALLOWED_OWNER_TRANSITIONS[order.orderStatus] || [];

    return (
        <Modal
            open={open}
            onClose={onClose}
            title={`Order #${order._id.slice(-8).toUpperCase()}`}
            maxWidth="max-w-2xl"
        >
            <div className="space-y-5 text-sm">
                {/* Header Summary */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-4">
                    <div>
                        <p className="text-xs text-[#737373]">
                            Placed {formatDateTime(order.createdAt)}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs font-bold text-[#171717]">
                            <Store className="h-4 w-4 text-[#F45A00]" />
                            {order.restaurantId?.restaurantName || "Restaurant"}
                        </div>
                    </div>
                    <OrderStatusBadge status={order.orderStatus} />
                </div>

                {/* Customer & Delivery Snapshot */}
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[#EEEEEE] p-3.5">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-[#737373]">
                            <User className="h-3.5 w-3.5 text-[#F45A00]" />
                            Customer
                        </p>
                        <p className="font-bold text-[#171717]">
                            {order.userId?.name || order.deliveryAddress?.name || "Customer"}
                        </p>
                        {order.deliveryAddress?.phone && (
                            <p className="text-xs text-[#737373]">
                                Phone: {order.deliveryAddress.phone}
                            </p>
                        )}
                    </div>

                    <div className="rounded-2xl border border-[#EEEEEE] p-3.5">
                        <p className="mb-1 flex items-center gap-1.5 text-xs font-bold uppercase text-[#737373]">
                            <MapPin className="h-3.5 w-3.5 text-[#F45A00]" />
                            Delivery Address
                        </p>
                        {order.deliveryAddress ? (
                            <p className="text-xs text-[#737373]">
                                {order.deliveryAddress.street}, {order.deliveryAddress.city},{" "}
                                {order.deliveryAddress.state} — {order.deliveryAddress.pincode}
                            </p>
                        ) : (
                            <p className="text-xs text-[#737373]">Not provided</p>
                        )}
                    </div>
                </div>

                {/* Items & Price Breakdown */}
                <div className="rounded-2xl border border-[#EEEEEE] p-4">
                    <h3 className="mb-3 text-xs font-bold uppercase text-[#737373]">
                        Ordered Items
                    </h3>
                    <div className="divide-y divide-[#EEEEEE]">
                        {(order.items || []).map((item, i) => (
                            <div
                                key={`${item.foodId}-${i}`}
                                className="flex items-center justify-between py-2"
                            >
                                <span>
                                    <strong className="text-[#171717]">
                                        {item.quantity}×
                                    </strong>{" "}
                                    {item.foodName}{" "}
                                    <span className="text-xs text-[#737373]">
                                        ({formatCurrency(item.price)})
                                    </span>
                                </span>
                                <span className="font-bold text-[#171717]">
                                    {formatCurrency(item.price * item.quantity)}
                                </span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-3 space-y-1.5 border-t border-dashed border-[#EEEEEE] pt-3 text-xs">
                        <div className="flex justify-between text-[#737373]">
                            <span>Subtotal</span>
                            <span>{formatCurrency(order.subtotal ?? order.totalAmount)}</span>
                        </div>
                        <div className="flex justify-between text-[#737373]">
                            <span>Delivery Fee</span>
                            <span>{formatCurrency(order.deliveryFee ?? 0)}</span>
                        </div>
                        <div className="flex justify-between text-[#737373]">
                            <span>Payment</span>
                            <span className="font-bold text-[#171717]">
                                {order.paymentMethod} • {order.paymentStatus}
                            </span>
                        </div>
                        <div className="flex justify-between pt-1 text-sm font-extrabold text-[#171717]">
                            <span>Total</span>
                            <span className="text-[#F45A00]">
                                {formatCurrency(order.totalAmount)}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Authorized Status Transitions */}
                {actions.length > 0 && (
                    <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#EEEEEE] pt-4">
                        {actions.map((act) => (
                            <Button
                                key={act.nextStatus}
                                variant={act.variant}
                                size="sm"
                                loading={updatingStatus}
                                disabled={updatingStatus}
                                onClick={() => onUpdateStatus(order._id, act.nextStatus)}
                            >
                                {act.label}
                            </Button>
                        ))}
                    </div>
                )}
            </div>
        </Modal>
    );
};

export default OrderDetailsModal;
