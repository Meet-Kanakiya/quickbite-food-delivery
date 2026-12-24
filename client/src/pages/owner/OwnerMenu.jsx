import { useCallback, useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Plus, Search, Store, UtensilsCrossed } from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import FoodTable from "../../components/owner/FoodTable";
import FoodForm from "../../components/owner/FoodForm";
import ConfirmModal from "../../components/owner/ConfirmModal";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import useOwner from "../../hooks/useOwner";
import useToast from "../../hooks/useToast";
import {
    createFood,
    deleteFood,
    fetchFoodsByRestaurant,
    updateFood,
    updateFoodAvailability,
} from "../../services/food.service";
import { fetchCategoriesByRestaurant } from "../../services/category.service";
import { extractApiError } from "../../services/api";

const OwnerMenu = () => {
    const navigate = useNavigate();
    const { restaurants, activeSingleRestaurant, loadingRestaurants } = useOwner();
    const { showToast } = useToast();

    const [foods, setFoods] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [searchQuery, setSearchQuery] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("ALL");

    const [formModalOpen, setFormModalOpen] = useState(false);
    const [editingFood, setEditingFood] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [togglingId, setTogglingId] = useState("");
    const [deletingFood, setDeletingFood] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    const loadMenuData = useCallback(async () => {
        if (loadingRestaurants) return;
        if (!activeSingleRestaurant) {
            setFoods([]);
            setCategories([]);
            setError("");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");
        try {
            const [foodRes, catRes] = await Promise.all([
                fetchFoodsByRestaurant(activeSingleRestaurant._id, { limit: 100 }),
                fetchCategoriesByRestaurant(activeSingleRestaurant._id, {
                    includeInactive: true,
                }),
            ]);
            setFoods(foodRes?.foods || []);
            setCategories(catRes?.categories || []);
        } catch (err) {
            setError(extractApiError(err, "Failed to load menu items."));
        } finally {
            setLoading(false);
        }
    }, [activeSingleRestaurant, loadingRestaurants]);

    useEffect(() => {
        loadMenuData();
    }, [loadMenuData]);

    const activeCategories = useMemo(
        () => categories.filter((c) => c.isActive !== false),
        [categories]
    );

    const filteredFoods = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return foods.filter((f) => {
            const catId = f.categoryId?._id || f.categoryId;
            if (categoryFilter !== "ALL" && catId !== categoryFilter) return false;
            if (!q) return true;
            return (
                (f.foodName || "").toLowerCase().includes(q) ||
                (f.description || "").toLowerCase().includes(q)
            );
        });
    }, [categoryFilter, foods, searchQuery]);

    const openCreateModal = () => {
        if (loading) return;
        if (activeCategories.length === 0) {
            showToast("Please create at least one active category first.", "info");
            navigate("/owner/categories");
            return;
        }
        setEditingFood(null);
        setFormModalOpen(true);
    };

    const handleFormSubmit = async (values) => {
        if (!activeSingleRestaurant) return;
        setSubmitting(true);
        try {
            if (editingFood) {
                await updateFood(editingFood._id, values);
                showToast("Dish updated successfully.", "success");
            } else {
                await createFood({
                    ...values,
                    restaurantId: activeSingleRestaurant._id,
                });
                showToast("Dish added to your menu!", "success");
            }
            setFormModalOpen(false);
            setEditingFood(null);
            setSubmitting(false);
            await loadMenuData();
        } catch (err) {
            showToast(extractApiError(err, "Failed to save dish."), "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleAvailability = async (food) => {
        if (togglingId) return;
        setTogglingId(food._id);
        try {
            const nextState = !food.isAvailable;
            await updateFoodAvailability(food._id, nextState);
            setFoods((prev) =>
                prev.map((item) =>
                    item._id === food._id ? { ...item, isAvailable: nextState } : item
                )
            );
            showToast(
                `${food.foodName} marked ${nextState ? "Available" : "Unavailable"}.`,
                "success"
            );
        } catch (err) {
            showToast(extractApiError(err, "Could not update availability."), "error");
        } finally {
            setTogglingId("");
        }
    };

    const handleConfirmDelete = async () => {
        if (!deletingFood) return;
        setDeletingBusy(true);
        try {
            const res = await deleteFood(deletingFood._id);
            const wasDeactivated = res?.action === "deactivated";
            showToast(
                wasDeactivated
                    ? `${deletingFood.foodName} deactivated (preserved for past orders).`
                    : `${deletingFood.foodName} deleted permanently.`,
                "success"
            );
            setDeletingFood(null);
            await loadMenuData();
        } catch (err) {
            showToast(extractApiError(err, "Failed to delete dish."), "error");
        } finally {
            setDeletingBusy(false);
        }
    };

    return (
        <OwnerLayout title="Menu" allowAllRestaurants={false}>
            {!loadingRestaurants && restaurants.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No restaurants found"
                    description="Create a restaurant first before adding dishes to your menu."
                    actionLabel="Go to Restaurant Info"
                    onAction={() => navigate("/owner/restaurant")}
                />
            ) : (
                <div className="space-y-5">
                    {/* No active categories helper banner */}
                    {!loading && activeCategories.length === 0 && (
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
                            <p className="font-semibold">
                                Create an active category for{" "}
                                <strong>{activeSingleRestaurant?.restaurantName}</strong> before
                                adding dishes.
                            </p>
                            <Link
                                to="/owner/categories"
                                className="font-extrabold text-[#F45A00] hover:underline"
                            >
                                Manage Categories →
                            </Link>
                        </div>
                    )}

                    {/* Toolbar */}
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                        <div className="flex flex-1 flex-wrap items-center gap-3">
                            <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
                                <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#737373]" />
                                <input
                                    type="search"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search dishes..."
                                    aria-label="Search dishes"
                                    className="w-full rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] py-2 pr-3 pl-9 text-sm text-[#171717] focus:border-[#F45A00] focus:bg-white focus:outline-none"
                                />
                            </div>

                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                aria-label="Filter by category"
                                className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-3 py-2 text-xs font-bold text-[#171717] focus:border-[#F45A00] focus:outline-none cursor-pointer"
                            >
                                <option value="ALL">All Categories</option>
                                {categories.map((cat) => (
                                    <option key={cat._id} value={cat._id}>
                                        {cat.categoryName}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <Button onClick={openCreateModal} size="md" disabled={loading}>
                            <Plus className="h-4 w-4" />
                            Add Dish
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
                            title="Could not load menu"
                            message={error}
                            onRetry={loadMenuData}
                        />
                    ) : filteredFoods.length === 0 ? (
                        <EmptyState
                            icon={UtensilsCrossed}
                            title={foods.length === 0 ? "Menu is empty" : "No matching dishes"}
                            description={
                                foods.length === 0
                                    ? `Add your first dish to ${
                                          activeSingleRestaurant?.restaurantName || "this restaurant"
                                      }.`
                                    : "Try adjusting your search or category filter."
                            }
                            actionLabel={foods.length === 0 ? "Add Dish" : "Clear Filters"}
                            onAction={
                                foods.length === 0
                                    ? openCreateModal
                                    : () => {
                                          setSearchQuery("");
                                          setCategoryFilter("ALL");
                                      }
                            }
                        />
                    ) : (
                        <FoodTable
                            foods={filteredFoods}
                            onEdit={(food) => {
                                setEditingFood(food);
                                setFormModalOpen(true);
                            }}
                            onDelete={(food) => setDeletingFood(food)}
                            onToggleAvailability={handleToggleAvailability}
                            togglingId={togglingId}
                        />
                    )}
                </div>
            )}

            <Modal
                open={formModalOpen}
                onClose={() => {
                    if (!submitting) {
                        setFormModalOpen(false);
                        setEditingFood(null);
                    }
                }}
                title={editingFood ? "Edit Dish" : "Add New Dish"}
                maxWidth="max-w-lg"
            >
                <FoodForm
                    key={editingFood?._id || "new-food"}
                    initialValues={editingFood}
                    categories={categories}
                    onSubmit={handleFormSubmit}
                    onCancel={() => {
                        setFormModalOpen(false);
                        setEditingFood(null);
                    }}
                    submitting={submitting}
                />
            </Modal>

            <ConfirmModal
                open={Boolean(deletingFood)}
                onClose={() => !deletingBusy && setDeletingFood(null)}
                onConfirm={handleConfirmDelete}
                title="Remove Dish"
                message={`Are you sure you want to remove "${
                    deletingFood?.foodName || ""
                }"? If this dish is part of past orders, it will be deactivated safely so order history stays intact.`}
                confirmLabel="Remove Dish"
                confirmVariant="danger"
                loading={deletingBusy}
            />
        </OwnerLayout>
    );
};

export default OwnerMenu;
