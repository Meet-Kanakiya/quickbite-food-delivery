import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { RefreshCw, Search, Store } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import RestaurantTable from "../../components/admin/RestaurantTable";
import ApprovalModal from "../../components/admin/ApprovalModal";
import PaginationBar from "../../components/admin/PaginationBar";
import ConfirmModal from "../../components/owner/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useToast from "../../hooks/useToast";
import {
    approveOrRejectRestaurant,
    fetchAdminRestaurants,
    toggleAdminRestaurantActive,
} from "../../services/admin.service";
import { extractApiError } from "../../services/api";

const STATUS_TABS = [
    { key: "ALL", label: "All" },
    { key: "Pending", label: "Pending" },
    { key: "Approved", label: "Approved" },
    { key: "Rejected", label: "Rejected" },
];

const AdminRestaurants = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { showToast } = useToast();

    const initialStatus = searchParams.get("status");
    const [statusFilter, setStatusFilter] = useState(
        ["Pending", "Approved", "Rejected"].includes(initialStatus) ? initialStatus : "ALL"
    );
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(1);

    const [restaurants, setRestaurants] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [approvalModal, setApprovalModal] = useState({
        open: false,
        mode: "Approved",
        restaurant: null,
    });
    const [busyId, setBusyId] = useState("");
    const [activeTarget, setActiveTarget] = useState(null);

    useEffect(() => {
        const timer = setTimeout(() => {
            setAppliedSearch(searchInput.trim());
            setPage(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadRestaurants = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (statusFilter !== "ALL") params.status = statusFilter;
            if (activeFilter !== "ALL") params.isActive = activeFilter;
            if (appliedSearch) params.search = appliedSearch;

            const res = await fetchAdminRestaurants(params);
            setRestaurants(res?.restaurants || []);
            setTotal(Number(res?.total || 0));
            setTotalPages(Math.max(1, Number(res?.totalPages || 1)));
        } catch (err) {
            setError(extractApiError(err, "Failed to load restaurants."));
        } finally {
            setLoading(false);
        }
    }, [activeFilter, appliedSearch, page, statusFilter]);

    useEffect(() => {
        loadRestaurants();
    }, [loadRestaurants]);

    const handleStatusTab = (nextKey) => {
        setStatusFilter(nextKey);
        setPage(1);
        if (nextKey === "ALL") {
            setSearchParams({});
        } else {
            setSearchParams({ status: nextKey });
        }
    };

    const handleConfirmApproval = async (payload) => {
        const target = approvalModal.restaurant;
        if (!target) return;
        setBusyId(target._id);
        try {
            await approveOrRejectRestaurant(target._id, payload);
            showToast(
                `${target.restaurantName} ${payload.status.toLowerCase()} successfully.`,
                "success"
            );
            setApprovalModal({ open: false, mode: "Approved", restaurant: null });
            await loadRestaurants();
        } catch (err) {
            showToast(extractApiError(err, "Failed to update approval status."), "error");
        } finally {
            setBusyId("");
        }
    };

    const handleConfirmToggleActive = async () => {
        if (!activeTarget) return;
        const nextActive = activeTarget.isActive === false;
        setBusyId(activeTarget._id);
        try {
            await toggleAdminRestaurantActive(activeTarget._id, nextActive);
            showToast(
                `${activeTarget.restaurantName} ${nextActive ? "activated" : "deactivated"}.`,
                "success"
            );
            setActiveTarget(null);
            await loadRestaurants();
        } catch (err) {
            showToast(extractApiError(err, "Could not update restaurant status."), "error");
        } finally {
            setBusyId("");
        }
    };

    return (
        <AdminLayout title="Restaurants">
            <div className="space-y-5">
                <div className="space-y-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative min-w-[220px] flex-1 sm:max-w-md">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search restaurant, owner, email, or cuisine..."
                                aria-label="Search restaurants"
                                className="w-full rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] py-2 pr-3 pl-9 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div className="flex items-center gap-2.5">
                            <select
                                value={activeFilter}
                                onChange={(e) => {
                                    setActiveFilter(e.target.value);
                                    setPage(1);
                                }}
                                aria-label="Filter by active state"
                                className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All States</option>
                                <option value="true">Active</option>
                                <option value="false">Inactive</option>
                            </select>

                            <Button
                                size="sm"
                                variant="outline"
                                onClick={loadRestaurants}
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
                        {STATUS_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => handleStatusTab(tab.key)}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                    statusFilter === tab.key
                                        ? "border-[#F45A00] bg-[#F45A00] text-white"
                                        : "border-[#EEEEEE] bg-[#F8F8F8] text-[#737373] hover:text-[#171717]"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-20 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <ErrorState
                        title="Could not load restaurants"
                        message={error}
                        onRetry={loadRestaurants}
                    />
                ) : restaurants.length === 0 ? (
                    <EmptyState
                        icon={Store}
                        title="No matching restaurants"
                        description="No restaurants match the selected approval or search filters."
                        actionLabel="Show All Restaurants"
                        onAction={() => {
                            handleStatusTab("ALL");
                            setActiveFilter("ALL");
                            setSearchInput("");
                            setAppliedSearch("");
                        }}
                    />
                ) : (
                    <>
                        <RestaurantTable
                            restaurants={restaurants}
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
                            onToggleActive={(r) => setActiveTarget(r)}
                            busyId={busyId}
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

            <ApprovalModal
                open={approvalModal.open}
                mode={approvalModal.mode}
                restaurant={approvalModal.restaurant}
                onClose={() =>
                    setApprovalModal({ open: false, mode: "Approved", restaurant: null })
                }
                onConfirm={handleConfirmApproval}
                submitting={Boolean(busyId)}
            />

            <ConfirmModal
                open={Boolean(activeTarget)}
                onClose={() => !busyId && setActiveTarget(null)}
                onConfirm={handleConfirmToggleActive}
                title={
                    activeTarget?.isActive === false
                        ? "Activate Restaurant"
                        : "Deactivate Restaurant"
                }
                message={
                    activeTarget?.isActive === false
                        ? `Reactivate ${activeTarget?.restaurantName} so it becomes eligible on public discovery again?`
                        : `Deactivate ${activeTarget?.restaurantName}? It will close immediately and be hidden from customers while preserving all historical orders and menu items.`
                }
                confirmLabel={activeTarget?.isActive === false ? "Activate" : "Deactivate"}
                confirmVariant={activeTarget?.isActive === false ? "primary" : "danger"}
                loading={Boolean(busyId)}
            />
        </AdminLayout>
    );
};

export default AdminRestaurants;
