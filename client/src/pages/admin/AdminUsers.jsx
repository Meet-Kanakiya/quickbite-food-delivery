import { useCallback, useEffect, useState } from "react";
import { RefreshCw, Search, Users as UsersIcon } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import UserTable from "../../components/admin/UserTable";
import UserDetailsModal from "../../components/admin/UserDetailsModal";
import PaginationBar from "../../components/admin/PaginationBar";
import ConfirmModal from "../../components/owner/ConfirmModal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import {
    fetchAdminUserById,
    fetchAdminUsers,
    updateAdminUser,
    updateAdminUserStatus,
} from "../../services/admin.service";
import { extractApiError } from "../../services/api";

const ROLE_TABS = [
    { key: "ALL", label: "All Users" },
    { key: "customer", label: "Customers" },
    { key: "restaurantOwner", label: "Restaurant Owners" },
    { key: "admin", label: "Admins" },
];

const AdminUsers = () => {
    const { user: currentUser } = useAuth();
    const { showToast } = useToast();

    const [roleFilter, setRoleFilter] = useState("ALL");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(1);

    const [users, setUsers] = useState([]);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailData, setDetailData] = useState(null);
    const [savingProfile, setSavingProfile] = useState(false);

    const [confirmTarget, setConfirmTarget] = useState(null);
    const [togglingId, setTogglingId] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setAppliedSearch(searchInput.trim());
            setPage(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadUsers = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (roleFilter !== "ALL") params.role = roleFilter;
            if (statusFilter !== "ALL") params.isActive = statusFilter;
            if (appliedSearch) params.search = appliedSearch;

            const res = await fetchAdminUsers(params);
            setUsers(res?.users || []);
            setTotal(Number(res?.total || 0));
            setTotalPages(Math.max(1, Number(res?.totalPages || 1)));
        } catch (err) {
            setError(extractApiError(err, "Failed to load users."));
        } finally {
            setLoading(false);
        }
    }, [appliedSearch, page, roleFilter, statusFilter]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    const handleViewUser = async (targetUser) => {
        setDetailModalOpen(true);
        setDetailLoading(true);
        setDetailData(null);
        try {
            const res = await fetchAdminUserById(targetUser._id);
            setDetailData(res);
        } catch (err) {
            showToast(extractApiError(err, "Unable to load user details."), "error");
            setDetailModalOpen(false);
        } finally {
            setDetailLoading(false);
        }
    };

    const handleSaveProfile = async (userId, payload) => {
        setSavingProfile(true);
        try {
            await updateAdminUser(userId, payload);
            showToast("User profile updated successfully.", "success");
            const refreshed = await fetchAdminUserById(userId);
            setDetailData(refreshed);
            await loadUsers();
        } catch (err) {
            showToast(extractApiError(err, "Failed to update user details."), "error");
        } finally {
            setSavingProfile(false);
        }
    };

    const handleConfirmToggleStatus = async () => {
        if (!confirmTarget) return;
        const nextActive = confirmTarget.isActive === false;
        setTogglingId(confirmTarget._id);
        try {
            await updateAdminUserStatus(confirmTarget._id, nextActive);
            showToast(
                `${confirmTarget.name} ${nextActive ? "reactivated" : "deactivated"}.`,
                "success"
            );
            setConfirmTarget(null);
            await loadUsers();
        } catch (err) {
            showToast(extractApiError(err, "Could not update user status."), "error");
        } finally {
            setTogglingId("");
        }
    };

    return (
        <AdminLayout title="Users">
            <div className="space-y-5">
                {/* Search + Role Filters */}
                <div className="space-y-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="relative min-w-[220px] flex-1 sm:max-w-md">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search by name, email, or phone..."
                                aria-label="Search users"
                                className="w-full rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] py-2 pr-3 pl-9 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <div className="flex items-center gap-2.5">
                            <select
                                value={statusFilter}
                                onChange={(e) => {
                                    setStatusFilter(e.target.value);
                                    setPage(1);
                                }}
                                aria-label="Filter by account status"
                                className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Statuses</option>
                                <option value="true">Active Only</option>
                                <option value="false">Inactive Only</option>
                            </select>

                            <Button
                                size="sm"
                                variant="outline"
                                onClick={loadUsers}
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
                        {ROLE_TABS.map((tab) => (
                            <button
                                key={tab.key}
                                type="button"
                                onClick={() => {
                                    setRoleFilter(tab.key);
                                    setPage(1);
                                }}
                                className={`rounded-full border px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                                    roleFilter === tab.key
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
                                className="h-16 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <ErrorState
                        title="Could not load users"
                        message={error}
                        onRetry={loadUsers}
                    />
                ) : users.length === 0 ? (
                    <EmptyState
                        icon={UsersIcon}
                        title="No matching users"
                        description="Try clearing your search or role filters."
                        actionLabel="Reset Filters"
                        onAction={() => {
                            setRoleFilter("ALL");
                            setStatusFilter("ALL");
                            setSearchInput("");
                            setAppliedSearch("");
                            setPage(1);
                        }}
                    />
                ) : (
                    <>
                        <UserTable
                            users={users}
                            currentAdminId={currentUser?._id || currentUser?.id || ""}
                            onViewUser={handleViewUser}
                            onToggleStatus={(u) => setConfirmTarget(u)}
                            togglingId={togglingId}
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

            <UserDetailsModal
                open={detailModalOpen}
                loading={detailLoading}
                detailData={detailData}
                onClose={() => setDetailModalOpen(false)}
                onSaveProfile={handleSaveProfile}
                saving={savingProfile}
            />

            <ConfirmModal
                open={Boolean(confirmTarget)}
                onClose={() => !togglingId && setConfirmTarget(null)}
                onConfirm={handleConfirmToggleStatus}
                title={
                    confirmTarget?.isActive === false
                        ? "Reactivate User Account"
                        : "Deactivate User Account"
                }
                message={
                    confirmTarget?.isActive === false
                        ? `Reactivate ${confirmTarget?.name} (${confirmTarget?.email})? They will regain portal login access.`
                        : `Deactivate ${confirmTarget?.name} (${confirmTarget?.email})? Active tokens will be blocked immediately while preserving historical orders.`
                }
                confirmLabel={
                    confirmTarget?.isActive === false ? "Reactivate" : "Deactivate"
                }
                confirmVariant={confirmTarget?.isActive === false ? "primary" : "danger"}
                loading={Boolean(togglingId)}
            />
        </AdminLayout>
    );
};

export default AdminUsers;
