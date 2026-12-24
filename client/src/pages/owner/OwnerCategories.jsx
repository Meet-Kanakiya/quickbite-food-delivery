import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FolderKanban, Plus, Store } from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import CategoryTable from "../../components/owner/CategoryTable";
import CategoryForm from "../../components/owner/CategoryForm";
import ConfirmModal from "../../components/owner/ConfirmModal";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import useOwner from "../../hooks/useOwner";
import useToast from "../../hooks/useToast";
import {
    createCategory,
    deleteCategory,
    fetchCategoriesByRestaurant,
    updateCategory,
} from "../../services/category.service";
import { fetchFoodsByRestaurant } from "../../services/food.service";
import { extractApiError } from "../../services/api";

const OwnerCategories = () => {
    const navigate = useNavigate();
    const { restaurants, activeSingleRestaurant, loadingRestaurants } = useOwner();
    const { showToast } = useToast();

    const [categories, setCategories] = useState([]);
    const [foods, setFoods] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [modalOpen, setModalOpen] = useState(false);
    const [editingCat, setEditingCat] = useState(null);
    const [submitting, setSubmitting] = useState(false);

    const [deletingCat, setDeletingCat] = useState(null);
    const [deletingBusy, setDeletingBusy] = useState(false);

    const loadCategories = useCallback(async () => {
        if (loadingRestaurants) return;
        if (!activeSingleRestaurant) {
            setCategories([]);
            setFoods([]);
            setError("");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError("");
        try {
            const [catRes, foodRes] = await Promise.all([
                fetchCategoriesByRestaurant(activeSingleRestaurant._id, {
                    includeInactive: true,
                }),
                fetchFoodsByRestaurant(activeSingleRestaurant._id, { limit: 100 }),
            ]);
            setCategories(catRes?.categories || []);
            setFoods(foodRes?.foods || []);
        } catch (err) {
            setError(extractApiError(err, "Failed to load categories."));
        } finally {
            setLoading(false);
        }
    }, [activeSingleRestaurant, loadingRestaurants]);

    useEffect(() => {
        loadCategories();
    }, [loadCategories]);

    const foodCountMap = useMemo(() => {
        const map = {};
        foods.forEach((f) => {
            const cid = f.categoryId?._id || f.categoryId;
            if (cid) map[cid] = (map[cid] || 0) + 1;
        });
        return map;
    }, [foods]);

    const handleFormSubmit = async (values) => {
        if (!activeSingleRestaurant) return;
        setSubmitting(true);
        try {
            if (editingCat) {
                await updateCategory(editingCat._id, values);
                showToast("Category updated successfully.", "success");
            } else {
                await createCategory({
                    ...values,
                    restaurantId: activeSingleRestaurant._id,
                });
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
            const wasDeactivated = res?.action === "deactivated";
            showToast(
                wasDeactivated
                    ? `${deletingCat.categoryName} deactivated because dishes still reference it.`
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
        <OwnerLayout title="Categories" allowAllRestaurants={false}>
            {!loadingRestaurants && restaurants.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No restaurants found"
                    description="Create a restaurant first before organizing menu categories."
                    actionLabel="Go to Restaurant Info"
                    onAction={() => navigate("/owner/restaurant")}
                />
            ) : (
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs">
                        <div>
                            <h2 className="text-sm font-extrabold text-[#171717]">
                                {activeSingleRestaurant?.restaurantName || "Restaurant"} Categories
                            </h2>
                            <p className="text-xs text-[#737373]">
                                Organize dishes into sections like Pizza, Sides, Main Course, and Drinks.
                            </p>
                        </div>

                        <Button
                            onClick={() => {
                                setEditingCat(null);
                                setModalOpen(true);
                            }}
                        >
                            <Plus className="h-4 w-4" />
                            Add Category
                        </Button>
                    </div>

                    {loading ? (
                        <div className="space-y-3">
                            {Array.from({ length: 3 }).map((_, i) => (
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
                            icon={FolderKanban}
                            title="No categories yet"
                            description="Add your first category so you can start adding dishes to this restaurant's menu."
                            actionLabel="Add Category"
                            onAction={() => {
                                setEditingCat(null);
                                setModalOpen(true);
                            }}
                        />
                    ) : (
                        <CategoryTable
                            categories={categories}
                            foodCountMap={foodCountMap}
                            onEdit={(cat) => {
                                setEditingCat(cat);
                                setModalOpen(true);
                            }}
                            onDelete={(cat) => setDeletingCat(cat)}
                        />
                    )}
                </div>
            )}

            <Modal
                open={modalOpen}
                onClose={() => {
                    if (!submitting) {
                        setModalOpen(false);
                        setEditingCat(null);
                    }
                }}
                title={editingCat ? "Edit Category" : "Create Category"}
                maxWidth="max-w-md"
            >
                <CategoryForm
                    key={editingCat?._id || "new-cat"}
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
                title="Delete Category"
                message={`Remove category "${
                    deletingCat?.categoryName || ""
                }"? Categories containing dishes are safely deactivated instead of corrupting food records.`}
                confirmLabel="Delete Category"
                confirmVariant="danger"
                loading={deletingBusy}
            />
        </OwnerLayout>
    );
};

export default OwnerCategories;
