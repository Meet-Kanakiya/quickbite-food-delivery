import { useCallback, useEffect, useState } from "react";
import { ClipboardList, RefreshCw, Search } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import PaginationBar from "../../components/admin/PaginationBar";
import OrdersTable from "../../components/owner/OrdersTable";
import OrderDetailsModal from "../../components/owner/OrderDetailsModal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useToast from "../../hooks/useToast";
import { fetchAdminOrders, fetchAdminRestaurants } from "../../services/admin.service";
import { updateOrderStatus } from "../../services/order.service";
import { extractApiError } from "../../services/api";
import { ORDER_STATUS_META } from "../../utils/formatters";
import { ORDER_STATUSES } from "../../utils/orderConstants";

const AdminOrders = () => {
    const { showToast } = useToast();

    const [statusFilter, setStatusFilter] = useState("ALL");
    const [paymentFilter, setPaymentFilter] = useState("ALL");
    const [restaurantFilter, setRestaurantFilter] = useState("ALL");
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(1);

    const [orders, setOrders] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingOrderId, setUpdatingOrderId] = useState("");

    useEffect(() => {
        fetchAdminRestaurants({ limit: 50 })
            .then((res) => setRestaurants(res?.restaurants || []))
            .catch(() => {});
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setAppliedSearch(searchInput.trim());
            setPage(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadOrders = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (statusFilter !== "ALL") params.orderStatus = statusFilter;
            if (paymentFilter !== "ALL") params.paymentStatus = paymentFilter;
            if (restaurantFilter !== "ALL") params.restaurantId = restaurantFilter;
            if (appliedSearch) params.search = appliedSearch;

            const res = await fetchAdminOrders(params);
            setOrders(res?.orders || []);
            setTotal(Number(res?.total || 0));
            setTotalPages(Math.max(1, Number(res?.totalPages || 1)));
        } catch (err) {
            setError(extractApiError(err, "Unable to load platform orders."));
        } finally {
            setLoading(false);
        }
    }, [appliedSearch, page, paymentFilter, restaurantFilter, statusFilter]);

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
            showToast(extractApiError(err, "Status transition rejected by backend."), "error");
        } finally {
            setUpdatingOrderId("");
        }
    };

    return (
        <AdminLayout title="Orders">
            <div className="space-y-5">
                <div className="space-y-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative min-w-[220px] flex-1 sm:max-w-md">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search by Order ID, customer, or restaurant..."
                                aria-label="Search orders"
                                className="w-full rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] py-2 pr-3 pl-9 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                            <select
                                value={restaurantFilter}
                                onChange={(e) => {
                                    setRestaurantFilter(e.target.value);
                                    setPage(1);
                                }}
                                aria-label="Filter orders by restaurant"
                                className="max-w-[190px] rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Restaurants</option>
                                {restaurants.map((r) => (
                                    <option key={r._id} value={r._id}>
                                        {r.restaurantName}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={paymentFilter}
                                onChange={(e) => {
                                    setPaymentFilter(e.target.value);
                                    setPage(1);
                                }}
                                aria-label="Filter by payment status"
                                className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Payments</option>
                                <option value="PENDING">Pending</option>
                                <option value="PAID">Paid</option>
                                <option value="FAILED">Failed</option>
                            </select>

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

                    <div className="flex flex-wrap items-center gap-2">
                        {["ALL", ...ORDER_STATUSES].map((key) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => {
                                    setStatusFilter(key);
                                    setPage(1);
                                }}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                    statusFilter === key
                                        ? "border-[#F45A00] bg-[#F45A00] text-white"
                                        : "border-[#EEEEEE] bg-[#F8F8F8] text-[#737373] hover:text-[#171717]"
                                }`}
                            >
                                {key === "ALL"
                                    ? "All Orders"
                                    : ORDER_STATUS_META[key]?.label || key}
                            </button>
                        ))}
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
                        title="Could not load platform orders"
                        message={error}
                        onRetry={loadOrders}
                    />
                ) : orders.length === 0 ? (
                    <EmptyState
                        icon={ClipboardList}
                        title="No matching orders"
                        description="No orders match the current status, restaurant, or search criteria."
                        actionLabel="Clear Filters"
                        onAction={() => {
                            setStatusFilter("ALL");
                            setPaymentFilter("ALL");
                            setRestaurantFilter("ALL");
                            setSearchInput("");
                            setAppliedSearch("");
                            setPage(1);
                        }}
                    />
                ) : (
                    <>
                        <OrdersTable
                            orders={orders}
                            onViewOrder={(order) => setSelectedOrder(order)}
                            onUpdateStatus={handleUpdateStatus}
                            updatingOrderId={updatingOrderId}
                        />
                        <PaginationBar
                            page={page}
                            totalPages={totalPages}
                            total={total}
                            onPageChange={setPage}
                        />
                    </>
                )}
            </div>

            <OrderDetailsModal
                order={selectedOrder}
                open={Boolean(selectedOrder)}
                onClose={() => setSelectedOrder(null)}
                onUpdateStatus={handleUpdateStatus}
                updatingStatus={Boolean(updatingOrderId)}
            />
        </AdminLayout>
    );
};

export default AdminOrders;
