import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    ArrowRight,
    CheckCircle2,
    IndianRupee,
    RefreshCw,
    ShoppingBag,
    Store,
    Users,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import PlatformGrowthChart from "../../components/admin/PlatformGrowthChart";
import PendingRestaurantCard from "../../components/admin/PendingRestaurantCard";
import ApprovalModal from "../../components/admin/ApprovalModal";
import StatCard from "../../components/owner/StatCard";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useToast from "../../hooks/useToast";
import {
    approveOrRejectRestaurant,
    fetchAdminOverview,
} from "../../services/admin.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";

const AdminDashboard = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [months, setMonths] = useState(6);
    const [overview, setOverview] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [approvalModal, setApprovalModal] = useState({
        open: false,
        mode: "Approved",
        restaurant: null,
    });
    const [submittingApproval, setSubmittingApproval] = useState(false);

    const loadOverview = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchAdminOverview({ months });
            setOverview(res);
        } catch (err) {
            setError(extractApiError(err, "Unable to load platform overview."));
        } finally {
            setLoading(false);
        }
    }, [months]);

    useEffect(() => {
        loadOverview();
    }, [loadOverview]);

    const handleConfirmApproval = async (payload) => {
        const rest = approvalModal.restaurant;
        if (!rest) return;
        setSubmittingApproval(true);
        try {
            await approveOrRejectRestaurant(rest._id, payload);
            showToast(
                `${rest.restaurantName} ${payload.status.toLowerCase()} successfully.`,
                "success"
            );
            setApprovalModal({ open: false, mode: "Approved", restaurant: null });
            await loadOverview();
        } catch (err) {
            showToast(extractApiError(err, "Failed to update restaurant approval."), "error");
        } finally {
            setSubmittingApproval(false);
        }
    };

    const summary = overview?.summary;
    const pendingList = overview?.pendingRestaurants || [];

    return (
        <AdminLayout title="Dashboard">
            {error ? (
                <ErrorState
                    title="Could not load admin dashboard"
                    message={error}
                    onRetry={loadOverview}
                />
            ) : (
                <div className="space-y-6">
                    {/* Top utility row */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <p className="text-xs font-semibold text-[#737373]">
                            Live platform metrics aggregated directly from MongoDB
                        </p>
                        <Button
                            size="sm"
                            variant="outline"
                            onClick={loadOverview}
                            disabled={loading}
                        >
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                    </div>

                    {/* 4 Statistic Cards matching showcase layout */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        <StatCard
                            label="Total Users"
                            value={summary?.users?.total ?? 0}
                            subLabel={`${summary?.users?.customers ?? 0} customers • ${
                                summary?.users?.restaurantOwners ?? 0
                            } owners`}
                            icon={Users}
                            loading={loading}
                        />
                        <StatCard
                            label="Restaurants"
                            value={summary?.restaurants?.total ?? 0}
                            subLabel={`${summary?.restaurants?.approved ?? 0} approved • ${
                                summary?.restaurants?.pending ?? 0
                            } pending`}
                            icon={Store}
                            loading={loading}
                        />
                        <StatCard
                            label="Total Orders"
                            value={summary?.orders?.total ?? 0}
                            subLabel={`${summary?.orders?.delivered ?? 0} delivered • ${
                                summary?.orders?.active ?? 0
                            } active`}
                            icon={ShoppingBag}
                            loading={loading}
                        />
                        <StatCard
                            label="Gross Order Value"
                            value={formatCurrency(summary?.orders?.grossOrderValue ?? 0)}
                            subLabel={`Paid: ${formatCurrency(
                                summary?.orders?.paidOrderValue ?? 0
                            )} (non-cancelled)`}
                            icon={IndianRupee}
                            loading={loading}
                        />
                    </div>

                    {/* Platform Growth Chart + Pending Approvals Panel */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                        <div className="lg:col-span-2">
                            <PlatformGrowthChart
                                data={overview?.monthlySeries || []}
                                months={months}
                                onMonthsChange={setMonths}
                                title="Platform Growth"
                                loading={loading}
                            />
                        </div>

                        <div className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs lg:col-span-1">
                            <div className="mb-4 flex items-center justify-between">
                                <h2 className="text-base font-extrabold text-[#171717]">
                                    Pending Approvals
                                </h2>
                                <Link
                                    to="/admin/restaurants?status=Pending"
                                    className="inline-flex items-center gap-1 text-xs font-bold text-[#F45A00] hover:underline"
                                >
                                    View All
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>

                            {loading ? (
                                <div className="space-y-3">
                                    {Array.from({ length: 3 }).map((_, i) => (
                                        <div
                                            key={i}
                                            className="h-24 animate-pulse rounded-2xl bg-gray-100"
                                        />
                                    ))}
                                </div>
                            ) : pendingList.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-10 text-center">
                                    <span className="mb-2 flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-[#168A45]">
                                        <CheckCircle2 className="h-6 w-6" />
                                    </span>
                                    <p className="text-sm font-bold text-[#171717]">
                                        All caught up!
                                    </p>
                                    <p className="mt-1 text-xs text-[#737373]">
                                        No restaurants are awaiting approval right now.
                                    </p>
                                </div>
                            ) : (
                                <div className="space-y-3">
                                    {pendingList.slice(0, 4).map((rest) => (
                                        <PendingRestaurantCard
                                            key={rest._id}
                                            restaurant={rest}
                                            onView={(r) => navigate(`/admin/restaurants/${r._id}`)}
                                            onApprove={(r) =>
                                                setApprovalModal({
                                                    open: true,
                                                    mode: "Approved",
                                                    restaurant: r,
                                                })
                                            }
                                            onReject={(r) =>
                                                setApprovalModal({
                                                    open: true,
                                                    mode: "Rejected",
                                                    restaurant: r,
                                                })
                                            }
                                            busy={submittingApproval}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <ApprovalModal
                open={approvalModal.open}
                mode={approvalModal.mode}
                restaurant={approvalModal.restaurant}
                onClose={() =>
                    setApprovalModal({ open: false, mode: "Approved", restaurant: null })
                }
                onConfirm={handleConfirmApproval}
                submitting={submittingApproval}
            />
        </AdminLayout>
    );
};

export default AdminDashboard;
