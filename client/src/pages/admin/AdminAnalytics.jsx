import { useCallback, useEffect, useState } from "react";
import {
    BarChart3,
    CheckCircle2,
    IndianRupee,
    Info,
    RefreshCw,
    ShoppingBag,
    Store,
    Users,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import PlatformGrowthChart from "../../components/admin/PlatformGrowthChart";
import StatCard from "../../components/owner/StatCard";
import RevenueChart from "../../components/owner/RevenueChart";
import OrderStatusBadge from "../../components/owner/OrderStatusBadge";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import { fetchAdminOverview } from "../../services/admin.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";

const AdminAnalytics = () => {
    const [months, setMonths] = useState(6);
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const loadAnalytics = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchAdminOverview({ months });
            setOverview(res);
        } catch (err) {
            setError(extractApiError(err, "Failed to load platform analytics."));
        } finally {
            setLoading(false);
        }
    }, [months]);

    useEffect(() => {
        loadAnalytics();
    }, [loadAnalytics]);

    const summary = overview?.summary;
    const totalOrders = summary?.orders?.total || 0;
    const monthlyChartData = (overview?.monthlySeries || []).map((m) => ({
        label: m.label,
        orders: m.orders,
        revenue: m.grossRevenue,
    }));

    return (
        <AdminLayout title="Analytics">
            {error ? (
                <ErrorState
                    title="Analytics unavailable"
                    message={error}
                    onRetry={loadAnalytics}
                />
            ) : (
                <div className="space-y-6">
                    {/* Honesty Notice & Window Controls */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                        <div className="flex items-start gap-2.5 text-xs text-[#737373]">
                            <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F45A00]" />
                            <span>
                                Shows verified Gross Order Value, Delivered Order Value, and Paid Order Value
                                directly from MongoDB orders. Platform commission percentages are not assumed
                                because no commission model is configured.
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="inline-flex rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] p-1 text-xs font-bold">
                                {[6, 12].map((m) => (
                                    <button
                                        key={m}
                                        type="button"
                                        onClick={() => setMonths(m)}
                                        className={`rounded-lg px-3 py-1 transition cursor-pointer ${
                                            months === m
                                                ? "bg-[#F45A00] text-white shadow-xs"
                                                : "text-[#737373] hover:text-[#171717]"
                                        }`}
                                    >
                                        {m} Months
                                    </button>
                                ))}
                            </div>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={loadAnalytics}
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
                            label="Customers / Owners"
                            value={`${summary?.users?.customers ?? 0} / ${
                                summary?.users?.restaurantOwners ?? 0
                            }`}
                            subLabel={`${summary?.users?.admins ?? 0} admin account(s)`}
                            icon={Users}
                            loading={loading}
                        />
                        <StatCard
                            label="Approved / Pending"
                            value={`${summary?.restaurants?.approved ?? 0} / ${
                                summary?.restaurants?.pending ?? 0
                            }`}
                            subLabel={`${summary?.restaurants?.rejected ?? 0} rejected`}
                            icon={Store}
                            loading={loading}
                        />
                        <StatCard
                            label="Delivered / Cancelled"
                            value={`${summary?.orders?.delivered ?? 0} / ${
                                summary?.orders?.cancelled ?? 0
                            }`}
                            subLabel={`${totalOrders} total platform orders`}
                            icon={ShoppingBag}
                            loading={loading}
                        />
                        <StatCard
                            label="Gross Order Value"
                            value={formatCurrency(summary?.orders?.grossOrderValue ?? 0)}
                            subLabel={`Delivered: ${formatCurrency(
                                summary?.orders?.deliveredOrderValue ?? 0
                            )} • Paid: ${formatCurrency(
                                summary?.orders?.paidOrderValue ?? 0
                            )}`}
                            icon={IndianRupee}
                            loading={loading}
                        />
                    </div>

                    {/* Charts */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <PlatformGrowthChart
                            data={overview?.monthlySeries || []}
                            months={months}
                            onMonthsChange={setMonths}
                            title="User & Order Growth"
                            loading={loading}
                        />
                        <RevenueChart
                            data={monthlyChartData}
                            metric="revenue"
                            title="Monthly Gross Order Value"
                            loading={loading}
                        />
                    </div>

                    {/* Status Breakdown, Top Restaurants, Top Foods */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <div className="mb-4 flex items-center gap-2">
                                <BarChart3 className="h-4 w-4 text-[#F45A00]" />
                                <h2 className="text-base font-extrabold text-[#171717]">
                                    Order Status Distribution
                                </h2>
                            </div>
                            <div className="space-y-3">
                                {(overview?.statusDistribution || []).map((row) => {
                                    const pct =
                                        totalOrders > 0
                                            ? Math.round((row.count / totalOrders) * 100)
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
                        </section>

                        <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <div className="mb-4 flex items-center gap-2">
                                <Store className="h-4 w-4 text-[#F45A00]" />
                                <h2 className="text-base font-extrabold text-[#171717]">
                                    Top Restaurants
                                </h2>
                            </div>
                            {(overview?.topRestaurants || []).length === 0 ? (
                                <p className="py-6 text-center text-xs text-[#737373]">
                                    No non-cancelled restaurant orders yet.
                                </p>
                            ) : (
                                <div className="divide-y divide-[#EEEEEE]">
                                    {overview.topRestaurants.map((rest, idx) => (
                                        <div
                                            key={`${rest.restaurantId}-${idx}`}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-bold text-[#171717]">
                                                    #{idx + 1} {rest.restaurantName}
                                                </p>
                                                <p className="text-[#737373]">
                                                    {rest.orders} orders
                                                </p>
                                            </div>
                                            <span className="font-extrabold text-[#171717]">
                                                {formatCurrency(rest.grossRevenue)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <div className="mb-4 flex items-center gap-2">
                                <CheckCircle2 className="h-4 w-4 text-[#F45A00]" />
                                <h2 className="text-base font-extrabold text-[#171717]">
                                    Popular Dishes
                                </h2>
                            </div>
                            {(overview?.topFoods || []).length === 0 ? (
                                <p className="py-6 text-center text-xs text-[#737373]">
                                    No food order items recorded yet.
                                </p>
                            ) : (
                                <div className="divide-y divide-[#EEEEEE]">
                                    {overview.topFoods.map((food, idx) => (
                                        <div
                                            key={`${food.foodId}-${idx}`}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-bold text-[#171717]">
                                                    #{idx + 1} {food.foodName}
                                                </p>
                                                <p className="text-[#737373]">
                                                    {food.quantity} units ordered
                                                </p>
                                            </div>
                                            <span className="font-extrabold text-[#171717]">
                                                {formatCurrency(food.grossRevenue)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminAnalytics;
