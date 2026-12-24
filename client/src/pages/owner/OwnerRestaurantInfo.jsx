import { useCallback, useEffect, useState } from "react";
import { Plus, Power, ShieldAlert, Store, Trash2 } from "lucide-react";
import OwnerLayout from "../../components/owner/OwnerLayout";
import RestaurantInfoForm from "../../components/owner/RestaurantInfoForm";
import ConfirmModal from "../../components/owner/ConfirmModal";
import AddressForm from "../../components/address/AddressForm";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import useOwner from "../../hooks/useOwner";
import useToast from "../../hooks/useToast";
import { fetchAddresses, createAddress } from "../../services/address.service";
import {
    createRestaurant,
    deleteRestaurant,
    toggleRestaurantOpen,
    updateRestaurant,
} from "../../services/restaurant.service";
import { extractApiError } from "../../services/api";
import { RESTAURANT_STATUS_META } from "../../utils/formatters";
import { handleImageError, resolveRestaurantImage } from "../../utils/media";

const OwnerRestaurantInfo = () => {
    const {
        restaurants,
        activeSingleRestaurant,
        setSelectedRestaurantId,
        loadingRestaurants,
        restaurantsError,
        refreshRestaurants,
    } = useOwner();
    const { showToast } = useToast();

    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [savingEdit, setSavingEdit] = useState(false);
    const [togglingOpen, setTogglingOpen] = useState(false);

    const [createModalOpen, setCreateModalOpen] = useState(false);
    const [savingCreate, setSavingCreate] = useState(false);

    const [addressModalOpen, setAddressModalOpen] = useState(false);
    const [savingAddress, setSavingAddress] = useState(false);

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deletingBusy, setDeletingBusy] = useState(false);

    const loadAddresses = useCallback(async () => {
        setLoadingAddresses(true);
        try {
            const res = await fetchAddresses();
            setAddresses(res?.addresses || []);
        } catch (err) {
            showToast(extractApiError(err, "Failed to load saved addresses."), "error");
        } finally {
            setLoadingAddresses(false);
        }
    }, [showToast]);

    useEffect(() => {
        loadAddresses();
    }, [loadAddresses]);

    const handleToggleOpen = async () => {
        if (!activeSingleRestaurant || togglingOpen) return;
        setTogglingOpen(true);
        try {
            const nextOpen = !activeSingleRestaurant.isOpen;
            await toggleRestaurantOpen(activeSingleRestaurant._id, nextOpen);
            showToast(
                `${activeSingleRestaurant.restaurantName} is now ${
                    nextOpen ? "Open" : "Closed"
                }.`,
                "success"
            );
            await refreshRestaurants();
        } catch (err) {
            showToast(extractApiError(err, "Could not update open/closed status."), "error");
        } finally {
            setTogglingOpen(false);
        }
    };

    const handleUpdate = async (payload) => {
        if (!activeSingleRestaurant) return;
        setSavingEdit(true);
        try {
            await updateRestaurant(activeSingleRestaurant._id, payload);
            showToast("Restaurant details updated successfully.", "success");
            await refreshRestaurants();
        } catch (err) {
            showToast(extractApiError(err, "Could not update restaurant details."), "error");
        } finally {
            setSavingEdit(false);
        }
    };

    const handleCreate = async (payload) => {
        setSavingCreate(true);
        try {
            const res = await createRestaurant(payload);
            const created = res?.restaurant;
            showToast("Restaurant created successfully!", "success");
            setCreateModalOpen(false);
            await refreshRestaurants();
            if (created?._id) {
                setSelectedRestaurantId(created._id);
            }
        } catch (err) {
            showToast(extractApiError(err, "Could not create restaurant."), "error");
        } finally {
            setSavingCreate(false);
        }
    };

    const handleCreateAddress = async (payload) => {
        setSavingAddress(true);
        try {
            await createAddress(payload);
            showToast("Address saved and ready to link!", "success");
            setAddressModalOpen(false);
            await loadAddresses();
        } catch (err) {
            showToast(extractApiError(err, "Could not save address."), "error");
        } finally {
            setSavingAddress(false);
        }
    };

    const handleDeleteRestaurant = async () => {
        if (!activeSingleRestaurant) return;
        setDeletingBusy(true);
        try {
            const res = await deleteRestaurant(activeSingleRestaurant._id);
            showToast(
                res?.action === "deactivated"
                    ? `${activeSingleRestaurant.restaurantName} deactivated (existing orders/foods preserved).`
                    : `${activeSingleRestaurant.restaurantName} removed.`,
                "success"
            );
            setDeleteModalOpen(false);
            await refreshRestaurants();
        } catch (err) {
            showToast(extractApiError(err, "Could not remove restaurant."), "error");
        } finally {
            setDeletingBusy(false);
        }
    };

    const statusMeta =
        RESTAURANT_STATUS_META[activeSingleRestaurant?.status] ||
        RESTAURANT_STATUS_META.Pending;

    return (
        <OwnerLayout title="Restaurant Info" allowAllRestaurants={false}>
            {restaurantsError ? (
                <ErrorState
                    title="Could not load restaurants"
                    message={restaurantsError}
                    onRetry={refreshRestaurants}
                />
            ) : loadingRestaurants || loadingAddresses ? (
                <div className="space-y-4">
                    <div className="h-32 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white" />
                    <div className="h-96 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white" />
                </div>
            ) : restaurants.length === 0 ? (
                <EmptyState
                    icon={Store}
                    title="No restaurants yet"
                    description="Register your restaurant profile and link an owned address to get started."
                    actionLabel="Create Restaurant"
                    onAction={() => setCreateModalOpen(true)}
                />
            ) : (
                <div className="space-y-6">
                    {/* Top Restaurant Status Header Card */}
                    <div className="overflow-hidden rounded-2xl border border-[#EEEEEE] bg-white shadow-xs">
                        <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                            <div className="flex items-center gap-4">
                                <img
                                    src={resolveRestaurantImage(
                                        activeSingleRestaurant?.coverImage ||
                                            activeSingleRestaurant?.logo,
                                        activeSingleRestaurant?.restaurantName,
                                        activeSingleRestaurant?.cuisines
                                    )}
                                    alt={activeSingleRestaurant?.restaurantName}
                                    onError={handleImageError}
                                    className="h-16 w-16 shrink-0 rounded-2xl object-cover bg-[#FFF4EA]"
                                />
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-lg font-extrabold text-[#171717]">
                                            {activeSingleRestaurant?.restaurantName}
                                        </h2>
                                        <span
                                            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${statusMeta.badgeClass}`}
                                        >
                                            {statusMeta.label}
                                        </span>
                                        {activeSingleRestaurant?.isActive === false && (
                                            <span className="rounded-full border border-gray-200 bg-gray-100 px-2.5 py-0.5 text-[11px] font-bold text-[#737373]">
                                                Inactive
                                            </span>
                                        )}
                                    </div>
                                    <p className="mt-1 text-xs text-[#737373]">
                                        {Array.isArray(activeSingleRestaurant?.cuisines) &&
                                        activeSingleRestaurant.cuisines.length > 0
                                            ? activeSingleRestaurant.cuisines.join(" • ")
                                            : "No cuisines added"}{" "}
                                        • Hours: {activeSingleRestaurant?.openingTime || "09:00"} –{" "}
                                        {activeSingleRestaurant?.closingTime || "23:00"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2.5">
                                <button
                                    type="button"
                                    disabled={togglingOpen}
                                    onClick={handleToggleOpen}
                                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                                        activeSingleRestaurant?.isOpen
                                            ? "border-emerald-200 bg-emerald-50 text-[#168A45] hover:bg-emerald-100"
                                            : "border-rose-200 bg-rose-50 text-[#DC3545] hover:bg-rose-100"
                                    }`}
                                >
                                    <Power className="h-3.5 w-3.5" />
                                    {activeSingleRestaurant?.isOpen
                                        ? "Open for Orders"
                                        : "Currently Closed"}
                                </button>

                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setCreateModalOpen(true)}
                                >
                                    <Plus className="h-4 w-4" />
                                    Add Restaurant
                                </Button>
                            </div>
                        </div>

                        {activeSingleRestaurant?.status !== "Approved" && (
                            <div className="flex items-start gap-2 border-t border-[#EEEEEE] bg-amber-50/70 px-5 py-3 text-xs text-amber-900">
                                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#E99A20]" />
                                <span>
                                    Approval status (<strong>{activeSingleRestaurant?.status}</strong>) is
                                    reviewed and controlled exclusively by QuickBite Admin. Customers can
                                    discover and order once your restaurant is Approved and Open.
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Edit Restaurant Details Form */}
                    <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs sm:p-6">
                        <div className="mb-5">
                            <h3 className="text-base font-extrabold text-[#171717]">
                                Edit Restaurant Details
                            </h3>
                            <p className="text-xs text-[#737373]">
                                Update contact information, operating hours, cuisines, images, and linked address.
                            </p>
                        </div>

                        <RestaurantInfoForm
                            initialValues={activeSingleRestaurant}
                            addresses={addresses}
                            onAddAddressClick={() => setAddressModalOpen(true)}
                            onSubmit={handleUpdate}
                            submitting={savingEdit}
                        />
                    </section>

                    {/* Safe Deactivation / Deletion Section */}
                    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-rose-200 bg-rose-50/40 p-5">
                        <div>
                            <h3 className="text-sm font-extrabold text-[#171717]">
                                Deactivate or Remove Restaurant
                            </h3>
                            <p className="mt-0.5 text-xs text-[#737373]">
                                Restaurants with existing orders or dishes are safely deactivated so
                                historical order records remain intact.
                            </p>
                        </div>
                        <Button
                            variant="danger"
                            size="sm"
                            onClick={() => setDeleteModalOpen(true)}
                        >
                            <Trash2 className="h-4 w-4" />
                            Remove Restaurant
                        </Button>
                    </section>
                </div>
            )}

            {/* Add New Restaurant Modal */}
            <Modal
                open={createModalOpen}
                onClose={() => !savingCreate && setCreateModalOpen(false)}
                title="Add New Restaurant"
                maxWidth="max-w-2xl"
            >
                <RestaurantInfoForm
                    initialValues={null}
                    addresses={addresses}
                    onAddAddressClick={() => setAddressModalOpen(true)}
                    onSubmit={handleCreate}
                    onCancel={() => setCreateModalOpen(false)}
                    submitting={savingCreate}
                />
            </Modal>

            {/* Add Address Inline Modal */}
            <Modal
                open={addressModalOpen}
                onClose={() => !savingAddress && setAddressModalOpen(false)}
                title="Add Restaurant Address"
                maxWidth="max-w-lg"
            >
                <AddressForm
                    onSubmit={handleCreateAddress}
                    onCancel={() => setAddressModalOpen(false)}
                    submitting={savingAddress}
                />
            </Modal>

            <ConfirmModal
                open={deleteModalOpen}
                onClose={() => !deletingBusy && setDeleteModalOpen(false)}
                onConfirm={handleDeleteRestaurant}
                title="Remove Restaurant"
                message={`Are you sure you want to remove "${
                    activeSingleRestaurant?.restaurantName || ""
                }"? If historical orders or foods exist, the restaurant will be deactivated instead of hard-deleted.`}
                confirmLabel="Confirm Remove"
                confirmVariant="danger"
                loading={deletingBusy}
            />
        </OwnerLayout>
    );
};

export default OwnerRestaurantInfo;
