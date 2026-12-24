import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    BarChart3,
    CheckCircle2,
    IndianRupee,
    Info,
    RefreshCw,
    ShoppingBag,
    Store,
    TrendingUp,
} from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import StatCard from "../../components/owner/StatCard";
import RevenueChart from "../../components/owner/RevenueChart";
import OrdersChart from "../../components/owner/OrdersChart";
import OrderStatusBadge from "../../components/owner/OrderStatusBadge";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useOwner from "../../hooks/useOwner";
import { fetchRestaurantOrders } from "../../services/order.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";
import {
    buildTimeSeries,
    computeOrderMetrics,
    computeStatusDistribution,
    computeTopFoods,
} from "../../utils/ownerMetrics";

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

const OwnerAnalytics = () => {
    const navigate = useNavigate();
    const { restaurants, selectedRestaurantId, loadingRestaurants } = useOwner();

    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [timeframe, setTimeframe] = useState("daily");

    const loadOrders = useCallback(async () => {
        if (loadingRestaurants) return;
        if (restaurants.length === 0) {
            setOrders([]);
            setError("");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");
        try {
            const list = await fetchAllOwnerOrders(selectedRestaurantId).catch((err) => {
                if (err?.response?.status === 404) return [];
                throw err;
            });
            setOrders(list);
        } catch (err) {
            setError(extractApiError(err, "Failed to load analytics data."));
        } finally {
            setLoading(false);
        }
    }, [loadingRestaurants, restaurants.length, selectedRestaurantId]);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    const metrics = useMemo(() => computeOrderMetrics(orders), [orders]);
    const series = useMemo(
        () => buildTimeSeries(orders, timeframe),
        [orders, timeframe]
    );
    const statusDistribution = useMemo(
        () => computeStatusDistribution(orders),
        [orders]
    );
    const topFoods = useMemo(() => computeTopFoods(orders, 5), [orders]);

    const deliveryRate =
        metrics.totalOrders > 0
            ? Math.round((metrics.deliveredCount / metrics.totalOrders) * 100)
            : 0;

    return (
        <OwnerLayout title="Analytics" allowAllRestaurants>
            {!loadingRestaurants && restaurants.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No restaurants found"
                    description="Analytics appear once your restaurant receives customer orders."
                    actionLabel="Go to Restaurant Info"
                    onAction={() => navigate("/owner/restaurant")}
                />
            ) : error ? (
                <ErrorState
                    title="Analytics unavailable"
                    message={error}
                    onRetry={loadOrders}
                />
            ) : (
                <div className="space-y-6">
                    {/* Data Transparency Banner + Timeframe Filter */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                        <div className="flex items-start gap-2.5 text-xs text-[#737373]">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F45A00]" />
                            <span>
                                All figures are calculated live from actual backend order records.
                                Historical percentage-growth comparisons are omitted until backend
                                aggregation endpoints are added.
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="inline-flex rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] p-1 text-xs font-bold">
                                {["daily", "weekly", "monthly"].map((tf) => (
                                    <button
                                        key={tf}
                                        type="button"
                                        onClick={() => setTimeframe(tf)}
                                        className={`rounded-lg px-3 py-1 capitalize transition cursor-pointer ${
                                            timeframe === tf
                                                ? "bg-[#F45A00] text-white shadow-xs"
                                                : "text-[#737373] hover:text-[#171717]"
                                        }`}
                                    >
                                        {tf}
                                    </button>
                                ))}
                            </div>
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

                    {/* KPI Cards */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        <StatCard
                            label="Total Orders"
                            value={metrics.totalOrders}
                            subLabel={`${metrics.activeOrdersCount} active right now`}
                            icon={ShoppingBag}
                            loading={loading}
                        />
                        <StatCard
                            label="Gross Order Revenue"
                            value={formatCurrency(metrics.totalRevenue)}
                            subLabel="Excludes cancelled orders"
                            icon={IndianRupee}
                            loading={loading}
                        />
                        <StatCard
                            label="Average Order Value"
                            value={formatCurrency(metrics.averageOrderValue)}
                            subLabel={`Across ${metrics.nonCancelledCount} valid orders`}
                            icon={TrendingUp}
                            loading={loading}
                        />
                        <StatCard
                            label="Delivered Rate"
                            value={`${deliveryRate}%`}
                            subLabel={`${metrics.deliveredCount} delivered • ${metrics.cancelledCount} cancelled`}
                            icon={CheckCircle2}
                            loading={loading}
                        />
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <RevenueChart
                            data={series}
                            metric="revenue"
                            timeframe={timeframe}
                            onTimeframeChange={setTimeframe}
                            title="Revenue Trend"
                            loading={loading}
                        />
                        <OrdersChart
                            data={series}
                            timeframe={timeframe}
                            onTimeframeChange={setTimeframe}
                            title="Orders Trend"
                            loading={loading}
                        />
                    </div>

                    {/* Status Distribution & Top Selling Dishes */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <div className="mb-4 flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-[#F45A00]" />
                                <h2 className="text-base font-extrabold text-[#171717]">
                                    Order Status Distribution
                                </h2>
                            </div>
                            <div className="space-y-3">
                                {statusDistribution.map((row) => {
                                    const pct =
                                        metrics.totalOrders > 0
                                            ? Math.round((row.count / metrics.totalOrders) * 100)
                                            : 0;
                                    return (
                                        <div key={row.status} className="space-y-1">
                                            <div className="flex items-center justify-between text-xs">
                                                <OrderStatusBadge status={row.status} />
                                                <span className="font-bold text-[#171717]">
                                                    {row.count} ({pct}%)
                                                </span>
                                            </div>
                                            <div className="h-2 overflow-hidden rounded-full bg-[#F8F8F8]">
                                                <div
                                                    className="h-full rounded-full bg-gradient-to-r from-[#F45A00] to-[#FF7A1A]"
                                                    style={{ width: `${pct}%` }}
                                                />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <h2 className="mb-4 text-base font-extrabold text-[#171717]">
                                Most Popular Dishes
                            </h2>
                            {topFoods.length === 0 ? (
                                <p className="py-8 text-center text-sm text-[#737373]">
                                    No non-cancelled item sales recorded yet.
                                </p>
                            ) : (
                                <div className="divide-y divide-[#EEEEEE]">
                                    {topFoods.map((item, idx) => (
                                        <div
                                            key={`${item.name}-${idx}`}
                                            className="flex items-center justify-between py-3 text-sm"
                                        >
                                            <div className="flex items-center gap-3">
                                                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFF4EA] text-xs font-extrabold text-[#F45A00]">
                                                    #{idx + 1}
                                                </span>
                                                <div>
                                                    <p className="font-bold text-[#171717]">
                                                        {item.name}
                                                    </p>
                                                    <p className="text-xs text-[#737373]">
                                                        {item.quantity} units ordered
                                                    </p>
                                                </div>
                                            </div>
                                            <span className="font-extrabold text-[#171717]">
                                                {formatCurrency(item.revenue)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </OwnerLayout>
    );
};

export default OwnerAnalytics;
