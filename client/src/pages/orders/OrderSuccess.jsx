import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { CheckCircle2, MapPin, ClipboardList, Home } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import Loader from "../../components/common/Loader";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import { fetchOrderById } from "../../services/order.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";

const OrderSuccess = () => {
    const { orderId } = useParams();
    const location = useLocation();
    const initialOrder = location.state?.order || null;

    const [order, setOrder] = useState(initialOrder);
    const [loading, setLoading] = useState(!initialOrder);
    const [error, setError] = useState("");

    useEffect(() => {
        if (initialOrder) return undefined;
        let active = true;
        fetchOrderById(orderId)
            .then((res) => {
                if (active) setOrder(res?.order || null);
            })
            .catch((err) => {
                if (active) setError(extractApiError(err, "Could not load order details."));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, [initialOrder, orderId]);

    return (
        <CustomerLayout>
            {loading ? (
                <Loader label="Confirming your order..." />
            ) : error || !order ? (
                <ErrorState message={error || "Order not found."} />
            ) : (
                <div className="qb-card qb-animate-fade-up mx-auto max-w-xl rounded-[2rem] p-6 text-center sm:p-9">
                    <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 text-[#168A45]">
                        <CheckCircle2 className="h-12 w-12" />
                    </div>

                    <h1 className="mt-4 text-2xl font-extrabold text-[#171717] sm:text-3xl">
                        Order Placed!
                    </h1>
                    <p className="mt-1.5 text-sm text-[#737373]">
                        Thank you for ordering with QuickBite. Your food is being confirmed.
                    </p>

                    <div className="mt-6 rounded-2xl border border-[#F0E5DC] bg-[#FFF4EA]/60 p-4 text-left text-sm space-y-3">
                        <div className="flex items-center justify-between">
                            <span className="text-[#737373]">Order ID</span>
                            <span className="font-mono text-xs font-bold text-[#171717]">
                                #{order._id}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[#737373]">Restaurant</span>
                            <span className="font-bold text-[#171717]">
                                {location.state?.restaurantName ||
                                    order.restaurantId?.restaurantName ||
                                    "QuickBite Kitchen"}
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-[#737373]">Payment</span>
                            <span className="font-bold text-[#171717]">
                                {order.paymentMethod} ({order.paymentStatus})
                            </span>
                        </div>
                        <div className="flex items-center justify-between border-t border-[#F0E5DC] pt-2.5">
                            <span className="font-bold text-[#171717]">Total Paid / Payable</span>
                            <span className="text-lg font-extrabold text-[#F45A00]">
                                {formatCurrency(order.totalAmount)}
                            </span>
                        </div>
                    </div>

                    {order.deliveryAddress && (
                        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#F0E5DC] bg-white p-4 text-left text-xs text-[#737373]">
                            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div>
                                <p className="font-bold text-[#171717]">
                                    Delivering to {order.deliveryAddress.name}
                                </p>
                                <p>
                                    {order.deliveryAddress.street}, {order.deliveryAddress.city},{" "}
                                    {order.deliveryAddress.state} — {order.deliveryAddress.pincode}
                                </p>
                            </div>
                        </div>
                    )}

                    <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <Link to={`/orders/${order._id}`}>
                            <Button fullWidth size="lg">
                                <ClipboardList className="h-4 w-4" />
                                View Order & Track
                            </Button>
                        </Link>
                        <Link to="/">
                            <Button fullWidth variant="outline" size="lg">
                                <Home className="h-4 w-4" />
                                Continue Browsing
                            </Button>
                        </Link>
                    </div>
                </div>
            )}
        </CustomerLayout>
    );
};

export default OrderSuccess;
