import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    IndianRupee,
    RefreshCw,
    ShoppingBag,
    Store,
    UtensilsCrossed,
} from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import StatCard from "../../components/owner/StatCard";
import RevenueChart from "../../components/owner/RevenueChart";
import RecentOrders from "../../components/owner/RecentOrders";
import OrderDetailsModal from "../../components/owner/OrderDetailsModal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useOwner from "../../hooks/useOwner";
import useToast from "../../hooks/useToast";
import { fetchRestaurantOrders, updateOrderStatus } from "../../services/order.service";
import { fetchFoodsByRestaurant } from "../../services/food.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import { buildTimeSeries, computeOrderMetrics } from "../../utils/ownerMetrics";

const fetchAllOwnerOrders = async (restaurantId) => {
    const params = { page: 1, limit: 100 };
    if (restaurantId && restaurantId !== "ALL") {
        params.restaurantId = restaurantId;
    }

    const first = await fetchRestaurantOrders(params);
    const collected = [...(first?.orders || [])];
    const totalPages = Math.min(Number(first?.totalPages || 1), 10);

    for (let page = 2; page <= totalPages; page += 1) {
        const next = await fetchRestaurantOrders({ ...params, page });
        if (Array.isArray(next?.orders)) {
            collected.push(...next.orders);
        }
    }
    return collected;
};

const OwnerDashboard = () => {
    const navigate = useNavigate();
    const {
        restaurants,
        selectedRestaurantId,
        loadingRestaurants,
        restaurantsError,
        refreshRestaurants,
    } = useOwner();
    const { showToast } = useToast();

    const [orders, setOrders] = useState([]);
    const [activeFoodsCount, setActiveFoodsCount] = useState(0);
    const [totalFoodsCount, setTotalFoodsCount] = useState(0);
    const [loadingData, setLoadingData] = useState(true);
    const [dataError, setDataError] = useState("");
    const [timeframe, setTimeframe] = useState("daily");
    const [chartMetric, setChartMetric] = useState("orders");
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [updatingStatus, setUpdatingStatus] = useState(false);

    const scopedRestaurants = useMemo(() => {
        if (selectedRestaurantId === "ALL") return restaurants;
        return restaurants.filter((r) => r._id === selectedRestaurantId);
    }, [restaurants, selectedRestaurantId]);

    const loadDashboardData = useCallback(async () => {
        if (loadingRestaurants) return;
        if (restaurants.length === 0) {
            setOrders([]);
            setActiveFoodsCount(0);
            setTotalFoodsCount(0);
            setDataError("");
            setLoadingData(false);
            return;
        }

        setLoadingData(true);
        setDataError("");
        try {
            const targetRestIds =
                selectedRestaurantId === "ALL"
                    ? restaurants.map((r) => r._id)
                    : [selectedRestaurantId];

            const [fetchedOrders, foodResponses] = await Promise.all([
                fetchAllOwnerOrders(selectedRestaurantId).catch((err) => {
                    if (err?.response?.status === 404) return [];
                    throw err;
                }),
                Promise.all(
                    targetRestIds.map((rid) =>
                        fetchFoodsByRestaurant(rid, { limit: 100 }).catch(() => ({
                            foods: [],
                        }))
                    )
                ),
            ]);

            const allFoods = foodResponses.flatMap((res) => res?.foods || []);
            const availableCount = allFoods.filter(
                (f) => f.isActive !== false && f.isAvailable !== false
            ).length;

            setOrders(fetchedOrders);
            setTotalFoodsCount(allFoods.length);
            setActiveFoodsCount(availableCount);
        } catch (err) {
            setDataError(extractApiError(err, "Unable to load dashboard metrics."));
        } finally {
            setLoadingData(false);
        }
    }, [loadingRestaurants, restaurants, selectedRestaurantId]);

    useEffect(() => {
        loadDashboardData();
    }, [loadDashboardData]);

    const metrics = useMemo(() => computeOrderMetrics(orders), [orders]);
    const chartSeries = useMemo(
        () => buildTimeSeries(orders, timeframe),
        [orders, timeframe]
    );

    const handleRefresh = async () => {
        await refreshRestaurants();
        await loadDashboardData();
    };

    const handleUpdateStatus = async (orderId, nextStatus) => {
        setUpdatingStatus(true);
        try {
            const res = await updateOrderStatus(orderId, nextStatus);
            const updatedOrder = res?.order;
            showToast(`Order marked ${nextStatus}.`, "success");
            setOrders((prev) =>
                prev.map((o) =>
                    o._id === orderId ? { ...o, ...(updatedOrder || {}), orderStatus: nextStatus } : o
                )
            );
            setSelectedOrder((prev) =>
                prev && prev._id === orderId
                    ? { ...prev, ...(updatedOrder || {}), orderStatus: nextStatus }
                    : prev
            );
        } catch (err) {
            showToast(extractApiError(err, "Could not update order status."), "error");
        } finally {
            setUpdatingStatus(false);
        }
    };

    const isLoading = loadingRestaurants || loadingData;

    return (
        <OwnerLayout title="Dashboard" allowAllRestaurants>
            {restaurantsError ? (
                <ErrorState
                    title="Could not load restaurants"
                    message={restaurantsError}
                    onRetry={refreshRestaurants}
                />
            ) : !loadingRestaurants && restaurants.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="Create your first restaurant"
                    description="You do not have any restaurants linked to this owner account yet. Add your restaurant details to start managing categories, dishes, and incoming orders."
                    actionLabel="Add Restaurant"
                    onAction={() => navigate("/owner/restaurant")}
                />
            ) : dataError ? (
                <ErrorState
                    title="Dashboard failed to load"
                    message={dataError}
                    onRetry={loadDashboardData}
                />
            ) : (
                <div className="space-y-6">
                    {/* Top utility row */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs font-semibold text-[#737373]">
                            Showing real-time totals across{" "}
                            <span className="font-bold text-[#171717]">
                                {scopedRestaurants.length}
                            </span>{" "}
                            {scopedRestaurants.length === 1 ? "restaurant" : "restaurants"}
                        </p>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={handleRefresh}
                            disabled={isLoading}
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                    </div>

                    {/* 3 Statistic Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <StatCard
                            label="Total Orders"
                            value={metrics.totalOrders}
                            subLabel={`${metrics.activeOrdersCount} active • ${metrics.deliveredCount} delivered`}
                            icon={ShoppingBag}
                            loading={isLoading}
                        />
                        <StatCard
                            label="Total Revenue"
                            value={formatCurrency(metrics.totalRevenue)}
                            subLabel={
                                metrics.nonCancelledCount > 0
                                    ? `Avg ${formatCurrency(metrics.averageOrderValue)} per non-cancelled order`
                                    : "No completed revenue yet"
                            }
                            icon={IndianRupee}
                            loading={isLoading}
                        />
                        <StatCard
                            label="Active Menu Items"
                            value={activeFoodsCount}
                            subLabel={`${totalFoodsCount} total menu ${
                                totalFoodsCount === 1 ? "dish" : "dishes"
                            }`}
                            icon={UtensilsCrossed}
                            loading={isLoading}
                        />
                    </div>

                    {/* Orders Overview Chart + Recent Orders */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="space-y-3 lg:col-span-2">
                            <div className="flex justify-end">
                                <div className="inline-flex rounded-xl border border-[#EEEEEE] bg-white p-1 text-xs font-bold shadow-xs">
                                    {[
                                        { key: "orders", label: "Order Count" },
                                        { key: "revenue", label: "Revenue (₹)" },
                                    ].map((opt) => (
                                        <button
                                            key={opt.key}
                                            type="button"
                                            onClick={() => setChartMetric(opt.key)}
                                            className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                                                chartMetric === opt.key
                                                    ? "bg-[#171717] text-white"
                                                    : "text-[#737373] hover:text-[#171717]"
                                            }`}
                                        >
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <RevenueChart
                                data={chartSeries}
                                metric={chartMetric}
                                timeframe={timeframe}
                                onTimeframeChange={setTimeframe}
                                title="Orders Overview"
                                loading={isLoading}
                            />
                        </div>

                        <div className="lg:col-span-1">
                            <RecentOrders
                                orders={orders}
                                loading={isLoading}
                                onSelectOrder={(order) => setSelectedOrder(order)}
                            />
                        </div>
                    </div>
                </div>
            )}

            <OrderDetailsModal
                order={selectedOrder}
                open={Boolean(selectedOrder)}
                onClose={() => setSelectedOrder(null)}
                onUpdateStatus={handleUpdateStatus}
                updatingStatus={updatingStatus}
            />
        </OwnerLayout>
    );
};

export default OwnerDashboard;
