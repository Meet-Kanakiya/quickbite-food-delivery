import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Store, XCircle } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import OrderTimeline from "../../components/order/OrderTimeline";
import Button from "../../components/common/Button";
import Modal from "../../components/common/Modal";
import Loader from "../../components/common/Loader";
import ErrorState from "../../components/common/ErrorState";
import { cancelOrder, fetchOrderById } from "../../services/order.service";
import { extractApiError } from "../../services/api";
import {
    formatCurrency,
    formatDateTime,
    ORDER_STATUS_META,
} from "../../utils/formatters";
import useToast from "../../hooks/useToast";

const OrderDetails = () => {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [confirmCancel, setConfirmCancel] = useState(false);
    const [cancelling, setCancelling] = useState(false);

    const loadOrder = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchOrderById(orderId);
            setOrder(res?.order || null);
        } catch (err) {
            setError(extractApiError(err, "Could not load order details."));
        } finally {
            setLoading(false);
        }
    }, [orderId]);

    useEffect(() => {
        loadOrder();
    }, [loadOrder]);

    const handleCancelOrder = async () => {
        setCancelling(true);
        try {
            const res = await cancelOrder(orderId);
            setOrder((prev) => ({
                ...prev,
                ...res.order,
                restaurantId: prev?.restaurantId,
            }));
            setConfirmCancel(false);
            showToast("Order cancelled successfully.", "info");
        } catch (err) {
            showToast(extractApiError(err, "Order could not be cancelled."), "error");
        } finally {
            setCancelling(false);
        }
    };

    const meta = order
        ? ORDER_STATUS_META[order.orderStatus] || {
              label: order.orderStatus,
              badgeClass: "bg-gray-100 text-gray-700 border-gray-200",
          }
        : null;

    return (
        <CustomerLayout>
            {loading ? (
                <Loader label="Loading order details..." />
            ) : error || !order ? (
                <ErrorState message={error || "Order not found."} onRetry={loadOrder} />
            ) : (
                <div className="mx-auto max-w-3xl space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-3">
                            <button
                                type="button"
                                onClick={() => navigate("/orders")}
                                aria-label="Back to orders"
                                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00] cursor-pointer"
                            >
                                <ArrowLeft className="h-5 w-5" />
                            </button>
                            <div>
                                <h1 className="text-xl font-extrabold text-[#171717] sm:text-2xl">
                                    Order #{order._id.slice(-8).toUpperCase()}
                                </h1>
                                <p className="text-xs text-[#737373]">
                                    Placed on {formatDateTime(order.createdAt)}
                                </p>
                            </div>
                        </div>

                        <span
                            className={`rounded-full border px-3.5 py-1 text-xs font-extrabold ${meta.badgeClass}`}
                        >
                            {meta.label}
                        </span>
                    </div>

                    {/* Order Status Timeline */}
                    <section className="qb-card rounded-3xl p-5 sm:p-6">
                        <h2 className="mb-4 text-base font-extrabold text-[#171717]">
                            Order Status Timeline
                        </h2>
                        <OrderTimeline orderStatus={order.orderStatus} />

                        {order.orderStatus === "PLACED" && (
                            <div className="mt-5 border-t border-[#F0E5DC] pt-4">
                                <Button
                                    variant="danger"
                                    size="sm"
                                    onClick={() => setConfirmCancel(true)}
                                >
                                    <XCircle className="h-4 w-4" />
                                    Cancel Order
                                </Button>
                                <p className="mt-1.5 text-xs text-[#737373]">
                                    Orders can be cancelled before the restaurant confirms them.
                                </p>
                            </div>
                        )}
                    </section>

                    {/* Restaurant + Items */}
                    <section className="qb-card rounded-3xl p-5 sm:p-6">
                        <div className="mb-4 flex items-center justify-between border-b border-[#F0E5DC] pb-3">
                            <div className="flex items-center gap-2.5">
                                <Store className="h-5 w-5 text-[#F45A00]" />
                                <span className="text-base font-extrabold text-[#171717]">
                                    {order.restaurantId?.restaurantName || "QuickBite Kitchen"}
                                </span>
                            </div>
                            {order.restaurantId?._id && (
                                <Link
                                    to={`/restaurants/${order.restaurantId._id}`}
                                    className="text-xs font-bold text-[#F45A00] hover:underline"
                                >
                                    View Menu →
                                </Link>
                            )}
                        </div>

                        <div className="space-y-2.5">
                            {(order.items || []).map((item, idx) => (
                                <div
                                    key={`${item.foodId}-${idx}`}
                                    className="flex items-center justify-between text-sm"
                                >
                                    <span className="text-[#171717]">
                                        <span className="font-bold">{item.quantity}×</span>{" "}
                                        {item.foodName}
                                    </span>
                                    <span className="font-bold text-[#171717]">
                                        {formatCurrency(item.price * item.quantity)}
                                    </span>
                                </div>
                            ))}
                        </div>

                        <div className="mt-4 space-y-1.5 border-t border-dashed border-[#F0E5DC] pt-3 text-sm">
                            <div className="flex justify-between text-[#737373]">
                                <span>Subtotal</span>
                                <span>{formatCurrency(order.subtotal ?? order.totalAmount)}</span>
                            </div>
                            <div className="flex justify-between text-[#737373]">
                                <span>Delivery Fee</span>
                                <span>{formatCurrency(order.deliveryFee ?? 0)}</span>
                            </div>
                            <div className="flex justify-between pt-1 text-base font-extrabold text-[#171717]">
                                <span>Total Amount</span>
                                <span className="text-[#F45A00]">
                                    {formatCurrency(order.totalAmount)}
                                </span>
                            </div>
                        </div>
                    </section>

                    {/* Delivery Snapshot & Payment Info */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <section className="qb-card rounded-3xl p-5">
                            <h3 className="mb-2 flex items-center gap-2 text-sm font-extrabold text-[#171717]">
                                <MapPin className="h-4 w-4 text-[#F45A00]" />
                                Delivery Address
                            </h3>
                            {order.deliveryAddress && (
                                <div className="space-y-0.5 text-xs text-[#737373]">
                                    <p className="text-sm font-bold text-[#171717]">
                                        {order.deliveryAddress.name}
                                    </p>
                                    <p>{order.deliveryAddress.street}</p>
                                    <p>
                                        {order.deliveryAddress.city}, {order.deliveryAddress.state} —{" "}
                                        {order.deliveryAddress.pincode}
                                    </p>
                                    <p className="pt-1 font-semibold text-[#171717]">
                                        Phone: {order.deliveryAddress.phone}
                                    </p>
                                </div>
                            )}
                        </section>

                        <section className="qb-card rounded-3xl p-5">
                            <h3 className="mb-2 text-sm font-extrabold text-[#171717]">
                                Payment Details
                            </h3>
                            <div className="space-y-1.5 text-xs text-[#737373]">
                                <div className="flex justify-between">
                                    <span>Method</span>
                                    <span className="font-bold text-[#171717]">
                                        {order.paymentMethod}
                                    </span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Payment Status</span>
                                    <span className="font-bold text-[#171717]">
                                        {order.paymentStatus}
                                    </span>
                                </div>
                            </div>
                        </section>
                    </div>
                </div>
            )}

            <Modal
                open={confirmCancel}
                onClose={() => setConfirmCancel(false)}
                title="Cancel this order?"
                maxWidth="max-w-md"
            >
                <p className="text-sm text-[#737373]">
                    Are you sure you want to cancel this order? This action cannot be undone.
                </p>
                <div className="mt-5 flex justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={() => setConfirmCancel(false)}
                        disabled={cancelling}
                    >
                        Keep Order
                    </Button>
                    <Button
                        variant="danger"
                        onClick={handleCancelOrder}
                        loading={cancelling}
                    >
                        Yes, Cancel Order
                    </Button>
                </div>
            </Modal>
        </CustomerLayout>
    );
};

export default OrderDetails;
