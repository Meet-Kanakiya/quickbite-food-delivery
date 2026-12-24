import { useCallback, useEffect, useState } from "react";
import { Pencil, Power, RefreshCw, Search, Trash2, UtensilsCrossed } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import PaginationBar from "../../components/admin/PaginationBar";
import { ActiveBadge } from "../../components/admin/StatusBadge";
import FoodForm from "../../components/owner/FoodForm";
import ConfirmModal from "../../components/owner/ConfirmModal";
import Modal from "../../components/common/Modal";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useToast from "../../hooks/useToast";
import {
    fetchAdminCategories,
    fetchAdminFoods,
    fetchAdminRestaurants,
    toggleAdminFoodActive,
} from "../../services/admin.service";
import {
    deleteFood,
    updateFood,
    updateFoodAvailability,
} from "../../services/food.service";
import { extractApiError } from "../../services/api";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import { handleImageError, resolveFoodImage } from "../../utils/media";

const AdminFoods = () => {
    const { showToast } = useToast();

    const [foods, setFoods] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [categories, setCategories] = useState([]);
    const [editCategories, setEditCategories] = useState([]);

    const [restaurantFilter, setRestaurantFilter] = useState("ALL");
    const [categoryFilter, setCategoryFilter] = useState("ALL");
    const [availabilityFilter, setAvailabilityFilter] = useState("ALL");
    const [activeFilter, setActiveFilter] = useState("ALL");
    const [searchInput, setSearchInput] = useState("");
    const [appliedSearch, setAppliedSearch] = useState("");
    const [page, setPage] = useState(1);
    const [total, setTotal] = useState(0);
    const [totalPages, setTotalPages] = useState(1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [editingFood, setEditingFood] = useState(null);
    const [editOpen, setEditOpen] = useState(false);
    const [submittingEdit, setSubmittingEdit] = useState(false);
    const [busyId, setBusyId] = useState("");
    const [deletingFood, setDeletingFood] = useState(null);

    useEffect(() => {
        Promise.all([
            fetchAdminRestaurants({ limit: 50 }).catch(() => ({ restaurants: [] })),
            fetchAdminCategories({ limit: 50 }).catch(() => ({ categories: [] })),
        ]).then(([rRes, cRes]) => {
            setRestaurants(rRes?.restaurants || []);
            setCategories(cRes?.categories || []);
        });
    }, []);

    useEffect(() => {
        const timer = setTimeout(() => {
            setAppliedSearch(searchInput.trim());
            setPage(1);
        }, 250);
        return () => clearTimeout(timer);
    }, [searchInput]);

    const loadFoods = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const params = { page, limit: 20 };
            if (restaurantFilter !== "ALL") params.restaurantId = restaurantFilter;
            if (categoryFilter !== "ALL") params.categoryId = categoryFilter;
            if (availabilityFilter !== "ALL") params.isAvailable = availabilityFilter;
            if (activeFilter !== "ALL") params.isActive = activeFilter;
            if (appliedSearch) params.search = appliedSearch;

            const res = await fetchAdminFoods(params);
            setFoods(res?.foods || []);
            setTotal(Number(res?.total || 0));
            setTotalPages(Math.max(1, Number(res?.totalPages || 1)));
        } catch (err) {
            setError(extractApiError(err, "Failed to load platform foods."));
        } finally {
            setLoading(false);
        }
    }, [
        activeFilter,
        appliedSearch,
        availabilityFilter,
        categoryFilter,
        page,
        restaurantFilter,
    ]);

    useEffect(() => {
        loadFoods();
    }, [loadFoods]);

    const filteredFilterCategories =
        restaurantFilter === "ALL"
            ? categories
            : categories.filter(
                  (c) => (c.restaurantId?._id || c.restaurantId) === restaurantFilter
              );

    const openEditModal = async (food) => {
        const restId = food.restaurantId?._id || food.restaurantId;
        setEditingFood(food);
        try {
            const res = await fetchAdminCategories({ restaurantId: restId, limit: 50 });
            setEditCategories(res?.categories || []);
        } catch {
            setEditCategories([]);
        }
        setEditOpen(true);
    };

    const handleEditSubmit = async (values) => {
        if (!editingFood) return;
        setSubmittingEdit(true);
        try {
            await updateFood(editingFood._id, values);
            showToast("Dish updated successfully.", "success");
            setEditOpen(false);
            setEditingFood(null);
            setSubmittingEdit(false);
            await loadFoods();
        } catch (err) {
            showToast(extractApiError(err, "Failed to update dish."), "error");
        } finally {
            setSubmittingEdit(false);
        }
    };

    const handleToggleAvailability = async (food) => {
        if (busyId || food.isActive === false) return;
        setBusyId(food._id);
        try {
            const nextAvail = !food.isAvailable;
            await updateFoodAvailability(food._id, nextAvail);
            showToast(
                `${food.foodName} marked ${nextAvail ? "Available" : "Unavailable"}.`,
                "success"
            );
            await loadFoods();
        } catch (err) {
            showToast(extractApiError(err, "Could not update availability."), "error");
        } finally {
            setBusyId("");
        }
    };

    const handleToggleActive = async (food) => {
        if (busyId) return;
        const nextActive = food.isActive === false;
        setBusyId(food._id);
        try {
            await toggleAdminFoodActive(food._id, nextActive);
            showToast(
                `${food.foodName} ${nextActive ? "activated" : "deactivated"}.`,
                "success"
            );
            await loadFoods();
        } catch (err) {
            showToast(extractApiError(err, "Could not update dish status."), "error");
        } finally {
            setBusyId("");
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingFood) return;
        setBusyId(deletingFood._id);
        try {
            const res = await deleteFood(deletingFood._id);
            showToast(
                res?.action === "deactivated"
                    ? `${deletingFood.foodName} deactivated safely (referenced in past orders).`
                    : `${deletingFood.foodName} deleted permanently.`,
                "success"
            );
            setDeletingFood(null);
            await loadFoods();
        } catch (err) {
            showToast(extractApiError(err, "Could not remove dish."), "error");
        } finally {
            setBusyId("");
        }
    };

    return (
        <AdminLayout title="Foods">
            <div className="space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                    <div className="flex flex-1 flex-wrap items-center gap-2.5">
                        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                            <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                            <input
                                type="search"
                                value={searchInput}
                                onChange={(e) => setSearchInput(e.target.value)}
                                placeholder="Search foods..."
                                aria-label="Search foods"
                                className="w-full rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] py-2 pr-3 pl-9 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                            />
                        </div>

                        <select
                            value={restaurantFilter}
                            onChange={(e) => {
                                setRestaurantFilter(e.target.value);
                                setCategoryFilter("ALL");
                                setPage(1);
                            }}
                            aria-label="Filter foods by restaurant"
                            className="max-w-[180px] rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] cursor-pointer"
                        >
                            <option value="ALL">All Restaurants</option>
                            {restaurants.map((r) => (
                                <option key={r._id} value={r._id}>
                                    {r.restaurantName}
                                </option>
                            ))}
                        </select>

                        <select
                            value={categoryFilter}
                            onChange={(e) => {
                                setCategoryFilter(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter foods by category"
                            className="max-w-[170px] rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] cursor-pointer"
                        >
                            <option value="ALL">All Categories</option>
                            {filteredFilterCategories.map((c) => (
                                <option key={c._id} value={c._id}>
                                    {c.categoryName}
                                </option>
                            ))}
                        </select>

                        <select
                            value={availabilityFilter}
                            onChange={(e) => {
                                setAvailabilityFilter(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter by availability"
                            className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] cursor-pointer"
                        >
                            <option value="ALL">All Availability</option>
                            <option value="true">Available</option>
                            <option value="false">Unavailable</option>
                        </select>

                        <select
                            value={activeFilter}
                            onChange={(e) => {
                                setActiveFilter(e.target.value);
                                setPage(1);
                            }}
                            aria-label="Filter by active state"
                            className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] cursor-pointer"
                        >
                            <option value="ALL">All States</option>
                            <option value="true">Active</option>
                            <option value="false">Inactive</option>
                        </select>
                    </div>

                    <Button size="sm" variant="outline" onClick={loadFoods} disabled={loading}>
                        <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
                        Refresh
                    </Button>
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
                        title="Could not load platform foods"
                        message={error}
                        onRetry={loadFoods}
                    />
                ) : foods.length === 0 ? (
                    <EmptyState
                        icon={UtensilsCrossed}
                        title="No matching dishes"
                        description="Adjust your restaurant, category, or availability filters."
                        actionLabel="Reset Filters"
                        onAction={() => {
                            setRestaurantFilter("ALL");
                            setCategoryFilter("ALL");
                            setAvailabilityFilter("ALL");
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
                                        <th className="px-4 py-3.5">Dish</th>
                                        <th className="px-4 py-3.5">Restaurant & Category</th>
                                        <th className="px-4 py-3.5">Price</th>
                                        <th className="px-4 py-3.5">Availability</th>
                                        <th className="px-4 py-3.5">State</th>
                                        <th className="px-4 py-3.5 text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-[#EEEEEE]">
                                    {foods.map((food) => {
                                        const isBusy = busyId === food._id;
                                        return (
                                            <tr key={food._id} className="hover:bg-[#F8F8F8]/60">
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={resolveFoodImage(
                                                                food.image,
                                                                `${food.foodName} ${
                                                                    food.categoryId?.categoryName || ""
                                                                }`
                                                            )}
                                                            alt={food.foodName}
                                                            onError={handleImageError}
                                                            className="h-11 w-11 shrink-0 rounded-xl bg-[#FFF4EA] object-cover"
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="font-bold text-[#171717]">
                                                                {food.foodName}
                                                            </p>
                                                            <p className="text-[11px] text-[#737373]">
                                                                {formatDateTime(food.createdAt)}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <p className="font-bold text-[#171717]">
                                                        {food.restaurantId?.restaurantName || "Unknown"}
                                                    </p>
                                                    <p className="text-[#737373]">
                                                        {food.categoryId?.categoryName || "Uncategorized"}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3 font-extrabold text-[#171717]">
                                                    {formatCurrency(food.price)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <button
                                                        type="button"
                                                        disabled={isBusy || food.isActive === false}
                                                        onClick={() => handleToggleAvailability(food)}
                                                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold cursor-pointer disabled:opacity-50 ${
                                                            food.isAvailable
                                                                ? "border-emerald-200 bg-emerald-50 text-[#168A45]"
                                                                : "border-amber-200 bg-amber-50 text-[#E99A20]"
                                                        }`}
                                                    >
                                                        {food.isAvailable ? "Available" : "Unavailable"}
                                                    </button>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <ActiveBadge isActive={food.isActive} />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center justify-end gap-1.5">
                                                        {food.isActive !== false && (
                                                            <button
                                                                type="button"
                                                                onClick={() => openEditModal(food)}
                                                                aria-label={`Edit ${food.foodName}`}
                                                                className="rounded-xl p-2 text-[#737373] hover:bg-[#FFF4EA] hover:text-[#F45A00] cursor-pointer"
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </button>
                                                        )}
                                                        <button
                                                            type="button"
                                                            disabled={isBusy}
                                                            onClick={() => handleToggleActive(food)}
                                                            aria-label={
                                                                food.isActive === false
                                                                    ? `Activate ${food.foodName}`
                                                                    : `Deactivate ${food.foodName}`
                                                            }
                                                            className={`rounded-xl p-2 cursor-pointer disabled:opacity-50 ${
                                                                food.isActive === false
                                                                    ? "text-[#168A45] hover:bg-emerald-50"
                                                                    : "text-[#737373] hover:bg-rose-50 hover:text-[#DC3545]"
                                                            }`}
                                                        >
                                                            <Power className="h-4 w-4" />
                                                        </button>
                                                        <button
                                                            type="button"
                                                            onClick={() => setDeletingFood(food)}
                                                            aria-label={`Delete ${food.foodName}`}
                                                            className="rounded-xl p-2 text-[#737373] hover:bg-rose-50 hover:text-[#DC3545] cursor-pointer"
                                                        >
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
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
                open={editOpen}
                onClose={() => {
                    if (!submittingEdit) {
                        setEditOpen(false);
                        setEditingFood(null);
                    }
                }}
                title="Edit Dish"
                maxWidth="max-w-lg"
            >
                <FoodForm
                    key={editingFood?._id || "admin-edit-food"}
                    initialValues={editingFood}
                    categories={editCategories}
                    onSubmit={handleEditSubmit}
                    onCancel={() => {
                        setEditOpen(false);
                        setEditingFood(null);
                    }}
                    submitting={submittingEdit}
                />
            </Modal>

            <ConfirmModal
                open={Boolean(deletingFood)}
                onClose={() => !busyId && setDeletingFood(null)}
                onConfirm={handleConfirmDelete}
                title="Remove Dish"
                message={`Remove "${
                    deletingFood?.foodName || ""
                }"? Dishes referenced by historical orders are deactivated safely without affecting order history.`}
                confirmLabel="Remove Dish"
                confirmVariant="danger"
                loading={Boolean(busyId)}
            />
        </AdminLayout>
    );
};

export default AdminFoods;
