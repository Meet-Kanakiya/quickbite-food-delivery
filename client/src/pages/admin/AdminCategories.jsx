import { useCallback, useEffect, useState } from "react";
import { FolderTree, Pencil, Plus, RefreshCw, Search, Trash2 } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import PaginationBar from "../../components/admin/PaginationBar";
import { ActiveBadge, RestaurantApprovalBadge } from "../../components/admin/StatusBadge";
import CategoryForm from "../../components/owner/CategoryForm";
import ConfirmModal from "../../components/owner/ConfirmModal";
import Modal from "../../components/common/Modal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useToast from "../../hooks/useToast";
import { fetchAdminCategories, fetchAdminRestaurants } from "../../services/admin.service";
import {
    createCategory,
    deleteCategory,
    updateCategory,
} from "../../services/category.service";
import { extractApiError } from "../../services/api";

const AdminCategories = () => {
    const { showToast } = useToast();

    const [categories, setCategories] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [restaurantFilter, setRestaurantFilter] = useState("ALL");
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCat, setEditingCat] = useState(null);
    const [targetRestaurantId, setTargetRestaurantId] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [deletingCat, setDeletingCat] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    useEffect(() => {
        fetchAdminRestaurants({ limit: 50 })
            .then((res) => {
                const list = res?.restaurants || [];
                setRestaurants(list);
                const firstActive = list.find((r) => r.isActive !== false) || list[0];
                if (firstActive) setTargetRestaurantId(firstActive._id);
            })
            .catch(() => {});
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setAppliedSearch(searchInput.trim());
            setPage(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadCategories = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (restaurantFilter !== "ALL") params.restaurantId = restaurantFilter;
            if (activeFilter !== "ALL") params.isActive = activeFilter;
            if (appliedSearch) params.search = appliedSearch;

            const res = await fetchAdminCategories(params);
            setCategories(res?.categories || []);
            setTotal(Number(res?.total || 0));
            setTotalPages(Math.max(1, Number(res?.totalPages || 1)));
        } catch (err) {
            setError(extractApiError(err, "Failed to load categories."));
        } finally {
            setLoading(false);
        }
    }, [activeFilter, appliedSearch, page, restaurantFilter]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    const handleFormSubmit = async (values) => {
        if (!editingCat && !targetRestaurantId) {
            showToast("Please select a restaurant for this category.", "error");
            return;
        }
        setSubmitting(true);
        try {
            if (editingCat) {
                await updateCategory(editingCat._id, values);
                showToast("Category updated successfully.", "success");
            } else {
                await createCategory({ ...values, restaurantId: targetRestaurantId });
                showToast("Category created successfully.", "success");
            }
            setModalOpen(false);
            setEditingCat(null);
            setSubmitting(false);
            await loadCategories();
        } catch (err) {
            showToast(extractApiError(err, "Could not save category."), "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingCat) return;
        setDeletingBusy(true);
        try {
            const res = await deleteCategory(deletingCat._id);
            showToast(
                res?.action === "deactivated"
                    ? `${deletingCat.categoryName} deactivated (referenced by foods).`
                    : `${deletingCat.categoryName} deleted permanently.`,
                "success"
            );
            setDeletingCat(null);
            await loadCategories();
        } catch (err) {
            showToast(extractApiError(err, "Could not delete category."), "error");
        } finally {
            setDeletingBusy(false);
        }
    };

    return (
        <AdminLayout title="Categories">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                    <div className="flex flex-1 flex-wrap items-center gap-3">
                        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search categories..."
                                aria-label="Search categories"
                                className="w-full rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] py-2 pr-3 pl-9 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <select
                            value={restaurantFilter}
                            onChange={(e) => {
                                setRestaurantFilter(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter categories by restaurant"
                            className="max-w-[200px] rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                        >
                            <option value="ALL">All Restaurants</option>
                            {restaurants.map((r) => (
                                <option key={r._id} value={r._id}>
                                    {r.restaurantName}
                                </option>
                            ))}
                        </select>

                        <select
                            value={activeFilter}
                            onChange={(e) => {
                                setActiveFilter(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter categories by status"
                            className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                        >
                            <option value="ALL">All States</option>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>
                    </div>

                    <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={loadCategories} disabled={loading}>
                            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                            Refresh
                        </Button>
                        <Button
                            size="md"
                            onClick={() => {
                                setEditingCat(null);
                                setModalOpen(true);
                            }}
                            disabled={restaurants.length === 0}
                        >
                            <Plus className="h-4 w-4" />
                            Add Category
                        </Button>
                    </div>
                </div>

                {loading ? (
                    <div className="space-y-3">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div
                                key={i}
                                className="h-14 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white"
                            />
                        ))}
                    </div>
                ) : error ? (
                    <ErrorState
                        title="Could not load categories"
                        message={error}
                        onRetry={loadCategories}
                    />
                ) : categories.length === 0 ? (
                    <EmptyState
                        icon={FolderTree}
                        title="No matching categories"
                        description="Categories remain scoped to their owning restaurant."
                        actionLabel="Clear Filters"
                        onAction={() => {
                            setRestaurantFilter("ALL");
                            setActiveFilter("ALL");
                            setSearchInput("");
                            setAppliedSearch("");
                            setPage(1);
                        }}
                    />
                ) : (
                    <>
                        <div className="overflow-x-auto rounded-2xl border border-[#EEEEEE] bg-white shadow-xs">
                            <table className="w-full text-left text-sm">
                                <thead className="border-b border-[#EEEEEE] bg-[#F8F8F8] text-xs font-bold uppercase text-[#737373]">
                                    <tr>
                                        <th className="px-4 py-3.5">Category</th>
                                        <th className="px-4 py-3.5">Restaurant</th>
                                        <th className="px-4 py-3.5">Foods</th>
                                        <th className="px-4 py-3.5">State</th>
                                        <th className="px-4 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EEEEEE]">
                                    {categories.map((cat) => (
                                        <tr key={cat._id} className="hover:bg-[#F8F8F8]/60">
                                            <td className="px-4 py-3.5">
                                                <p className="font-extrabold text-[#171717]">
                                                    {cat.categoryName}
                                                </p>
                                                <p className="max-w-xs truncate text-xs text-[#737373]">
                                                    {cat.description || "—"}
                                                </p>
                                            </td>
                                            <td className="px-4 py-3.5 text-xs">
                                                <p className="font-bold text-[#171717]">
                                                    {cat.restaurantId?.restaurantName || "Unknown"}
                                                </p>
                                                {cat.restaurantId?.status && (
                                                    <div className="mt-1">
                                                        <RestaurantApprovalBadge
                                                            status={cat.restaurantId.status}
                                                        />
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3.5 font-bold text-[#171717]">
                                                {cat.foodCount ?? 0}
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <ActiveBadge isActive={cat.isActive} />
                                            </td>
                                            <td className="px-4 py-3.5">
                                                <div className="flex items-center justify-end gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setEditingCat(cat);
                                                            setModalOpen(true);
                                                        }}
                                                        aria-label={`Edit ${cat.categoryName}`}
                                                        className="rounded-xl p-2 text-[#737373] hover:bg-[#FFF4EA] hover:text-[#F45A00] cursor-pointer"
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setDeletingCat(cat)}
                                                        aria-label={`Delete ${cat.categoryName}`}
                                                        className="rounded-xl p-2 text-[#737373] hover:bg-rose-50 hover:text-[#DC3545] cursor-pointer"
                                                    >
                                                        <Trash2 className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <PaginationBar
                            page={page}
                            totalPages={totalPages}
                            total={total}
                            onPageChange={setPage}
                        />
                    </>
                )}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => {
                    if (!submitting) {
                        setModalOpen(false);
                        setEditingCat(null);
                    }
                }}
                title={editingCat ? "Edit Category" : "Create Restaurant Category"}
                maxWidth="max-w-md"
            >
                {!editingCat && (
                    <div className="mb-4 space-y-1.5">
                        <label
                            htmlFor="admin-cat-restaurant"
                            className="block text-xs font-semibold text-[#171717]"
                        >
                            Target Restaurant
                        </label>
                        <select
                            id="admin-cat-restaurant"
                            value={targetRestaurantId}
                            onChange={(e) => setTargetRestaurantId(e.target.value)}
                            className="w-full rounded-2xl border border-[#F0E5DC] bg-white px-4 py-2.5 text-sm text-[#171717] focus:border-[#F45A00] focus:outline-none"
                        >
                            {restaurants
                                .filter((r) => r.isActive !== false)
                                .map((r) => (
                                    <option key={r._id} value={r._id}>
                                        {r.restaurantName} ({r.status})
                                    </option>
                                ))}
                        </select>
                    </div>
                )}

                <CategoryForm
                    key={editingCat?._id || "admin-new-cat"}
                    initialValues={editingCat}
                    onSubmit={handleFormSubmit}
                    onCancel={() => {
                        setModalOpen(false);
                        setEditingCat(null);
                    }}
                    submitting={submitting}
                />
            </Modal>

            <ConfirmModal
                open={Boolean(deletingCat)}
                onClose={() => !deletingBusy && setDeletingCat(null)}
                onConfirm={handleConfirmDelete}
                title="Remove Category"
                message={`Remove category "${
                    deletingCat?.categoryName || ""
                }"? Categories with existing foods are deactivated safely so food references stay intact.`}
                confirmLabel="Delete Category"
                confirmVariant="danger"
                loading={deletingBusy}
            />
        </AdminLayout>
    );
};

export default AdminCategories;
