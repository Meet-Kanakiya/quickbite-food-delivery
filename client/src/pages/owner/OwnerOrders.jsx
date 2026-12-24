import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ClipboardList, RefreshCw, Store } from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import OrdersTable from "../../components/owner/OrdersTable";
import OrderDetailsModal from "../../components/owner/OrderDetailsModal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useOwner from "../../hooks/useOwner";
import useToast from "../../hooks/useToast";
import { fetchRestaurantOrders, updateOrderStatus } from "../../services/order.service";
import { extractApiError } from "../../services/api";
import { ORDER_STATUS_META } from "../../utils/formatters";
import { ORDER_STATUSES } from "../../utils/orderConstants";

const OwnerOrders = () => {
    const navigate = useNavigate();
    const { restaurants, selectedRestaurantId, loadingRestaurants } = useOwner();
    const { showToast } = useToast();

    const [statusFilter, setStatusFilter] = useState("ALL");
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingOrderId, setUpdatingOrderId] = useState("");

    useEffect(() => {
        setPage(1);
    }, [selectedRestaurantId, statusFilter]);

    const loadOrders = useCallback(async () => {
        if (loadingRestaurants) return;
        if (restaurants.length === 0) {
            setOrders([]);
            setTotalCount(0);
            setTotalPages(1);
            setError("");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (selectedRestaurantId && selectedRestaurantId !== "ALL") {
                params.restaurantId = selectedRestaurantId;
            }
            if (statusFilter !== "ALL") {
                params.orderStatus = statusFilter;
            }

            const res = await fetchRestaurantOrders(params);
            setOrders(res?.orders || []);
            setTotalCount(Number(res?.total ?? (res?.orders?.length || 0)));
            setTotalPages(Math.max(1, Number(res?.totalPages || 1)));
        } catch (err) {
            if (err?.response?.status === 404) {
                setOrders([]);
                setTotalCount(0);
                setTotalPages(1);
            } else {
                setError(extractApiError(err, "Unable to load restaurant orders."));
            }
        } finally {
            setLoading(false);
        }
    }, [loadingRestaurants, page, restaurants.length, selectedRestaurantId, statusFilter]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const handleUpdateStatus = async (orderId, nextStatus) => {
        if (updatingOrderId) return;
        setUpdatingOrderId(orderId);
        try {
            const res = await updateOrderStatus(orderId, nextStatus);
            const updated = res?.order;
            showToast(
                `Order #${orderId.slice(-6).toUpperCase()} updated to ${
                    ORDER_STATUS_META[nextStatus]?.label || nextStatus
                }.`,
                "success"
            );
            setSelectedOrder((prev) =>
                prev && prev._id === orderId
                    ? { ...prev, ...(updated || {}), orderStatus: nextStatus }
                    : prev
            );
            await loadOrders();
        } catch (err) {
            showToast(extractApiError(err, "Failed to update order status."), "error");
        } finally {
            setUpdatingOrderId("");
        }
    };

    return (
        <OwnerLayout title="Orders" allowAllRestaurants>
            {!loadingRestaurants && restaurants.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No restaurants found"
                    description="Create a restaurant first to receive and manage customer orders."
                    actionLabel="Go to Restaurant Info"
                    onAction={() => navigate("/owner/restaurant")}
                />
            ) : (
                <div className="space-y-5">
                    {/* Filter Tabs + Refresh */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                            {["ALL", ...ORDER_STATUSES].map((statusKey) => {
                                const isActive = statusFilter === statusKey;
                                const label =
                                    statusKey === "ALL"
                                        ? "All Orders"
                                        : ORDER_STATUS_META[statusKey]?.label || statusKey;
                                return (
                                    <button
                                        key={statusKey}
                                        type="button"
                                        onClick={() => setStatusFilter(statusKey)}
                                        className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                            isActive
                                                ? "border-[#F45A00] bg-[#F45A00] text-white shadow-xs"
                                                : "border-[#EEEEEE] bg-white text-[#737373] hover:border-[#F45A00]/40 hover:text-[#171717]"
                                        }`}
                                    >
                                        {label}
                                    </button>
                                );
                            })}
                        </div>

                        <div className="flex items-center gap-3">
                            <span className="text-xs font-semibold text-[#737373]">
                                {totalCount} {totalCount === 1 ? "order" : "orders"}
                            </span>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={loadOrders}
                                disabled={loading}
                            >
                                <RefreshCw
                                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                                />
                                Refresh
                            </Button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 5 }).map((_, i) => (
                                <div
                                    key={i}
                                    className="h-16 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white"
                                />
                            ))}
                        </div>
                    ) : error ? (
                        <ErrorState
                            title="Could not load orders"
                            message={error}
                            onRetry={loadOrders}
                        />
                    ) : orders.length === 0 ? (
                        <EmptyState
                            icon={ClipboardList}
                            title="No matching orders"
                            description={
                                statusFilter === "ALL"
                                    ? "Orders placed at your restaurants will appear here."
                                    : `No orders currently have status "${
                                          ORDER_STATUS_META[statusFilter]?.label || statusFilter
                                      }".`
                            }
                            actionLabel={statusFilter !== "ALL" ? "Show All Orders" : undefined}
                            onAction={
                                statusFilter !== "ALL"
                                    ? () => setStatusFilter("ALL")
                                    : undefined
                            }
                        />
                    ) : (
                        <>
                            <OrdersTable
                                orders={orders}
                                onViewOrder={(order) => setSelectedOrder(order)}
                                onUpdateStatus={handleUpdateStatus}
                                updatingOrderId={updatingOrderId}
                            />

                            {totalPages > 1 && (
                                <div className="flex items-center justify-between rounded-2xl border border-[#EEEEEE] bg-white px-4 py-3 text-xs font-semibold text-[#737373]">
                                    <span>
                                        Page {page} of {totalPages}
                                    </span>
                                    <div className="flex items-center gap-2">
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={page <= 1}
                                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                                        >
                                            <ChevronLeft className="h-4 w-4" />
                                            Prev
                                        </Button>
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            disabled={page >= totalPages}
                                            onClick={() =>
                                                setPage((p) => Math.min(totalPages, p + 1))
                                            }
                                        >
                                            Next
                                            <ChevronRight className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            )}

            <OrderDetailsModal
                order={selectedOrder}
                open={Boolean(selectedOrder)}
                onClose={() => setSelectedOrder(null)}
                onUpdateStatus={handleUpdateStatus}
                updatingStatus={Boolean(updatingOrderId)}
            />
        </OwnerLayout>
    );
};

export default OwnerOrders;
