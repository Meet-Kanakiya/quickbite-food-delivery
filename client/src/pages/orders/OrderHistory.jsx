import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ClipboardList } from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import OrderCard from "../../components/order/OrderCard";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Loader from "../../components/common/Loader";
import Button from "../../components/common/Button";
import { fetchMyOrders } from "../../services/order.service";
import { extractApiError } from "../../services/api";

const FILTER_TABS = [
    { key: "", label: "All" },
    { key: "PLACED", label: "Placed" },
    { key: "CONFIRMED", label: "Confirmed" },
    { key: "PREPARING", label: "Preparing" },
    { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
    { key: "DELIVERED", label: "Delivered" },
    { key: "CANCELLED", label: "Cancelled" },
];

const OrderHistory = () => {
    const navigate = useNavigate();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 10 };
            if (statusFilter) params.orderStatus = statusFilter;
            const res = await fetchMyOrders(params);
            setOrders(res?.orders || []);
            setTotalPages(res?.totalPages || 1);
        } catch (err) {
            setError(extractApiError(err, "Unable to load your orders."));
        } finally {
            setLoading(false);
        }
    }, [page, statusFilter]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    return (
        <CustomerLayout>
            <div className="space-y-5">
                <div>
                    <h1 className="text-2xl font-extrabold text-[#171717] sm:text-3xl">
                        My Orders
                    </h1>
                    <p className="text-sm text-[#737373]">
                        Track active orders and view your order history
                    </p>
                </div>

                <div className="flex gap-2 overflow-x-auto pb-1 qb-no-scrollbar">
                    {FILTER_TABS.map((tab) => (
                        <button
                            key={tab.key || "all"}
                            type="button"
                            onClick={() => {
                                setStatusFilter(tab.key);
                                setPage(1);
                            }}
                            className={`shrink-0 rounded-full px-4 py-2 text-xs font-bold transition cursor-pointer ${
                                statusFilter === tab.key
                                    ? "bg-[#F45A00] text-white"
                                    : "border border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00]"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {loading ? (
                    <Loader label="Loading your orders..." />
                ) : error ? (
                    <ErrorState message={error} onRetry={loadOrders} />
                ) : orders.length === 0 ? (
                    <EmptyState
                        icon={ClipboardList}
                        title={statusFilter ? "No orders with this status" : "No orders yet"}
                        description={
                            statusFilter
                                ? "Try viewing All orders."
                                : "Place your first order from any approved restaurant!"
                        }
                        actionLabel={statusFilter ? "Show All Orders" : "Explore Restaurants"}
                        onAction={() =>
                            statusFilter ? setStatusFilter("") : navigate("/restaurants")
                        }
                    />
                ) : (
                    <>
                        <div className="space-y-3.5">
                            {orders.map((order) => (
                                <OrderCard key={order._id} order={order} />
                            ))}
                        </div>

                        {totalPages > 1 && (
                            <div className="flex items-center justify-center gap-3 pt-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page <= 1}
                                    onClick={() => setPage((p) => p - 1)}
                                >
                                    Previous
                                </Button>
                                <span className="text-xs font-bold text-[#737373]">
                                    Page {page} of {totalPages}
                                </span>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={page >= totalPages}
                                    onClick={() => setPage((p) => p + 1)}
                                >
                                    Next
                                </Button>
                            </div>
                        )}
                    </>
                )}
            </div>
        </CustomerLayout>
    );
};

export default OrderHistory;
