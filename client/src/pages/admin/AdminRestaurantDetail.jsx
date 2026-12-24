import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    ArrowLeft,
    Check,
    Clock,
    Mail,
    MapPin,
    Phone,
    Power,
    User,
    X,
} from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import ApprovalModal from "../../components/admin/ApprovalModal";
import { ActiveBadge, RestaurantApprovalBadge } from "../../components/admin/StatusBadge";
import OrderStatusBadge from "../../components/owner/OrderStatusBadge";
import ConfirmModal from "../../components/owner/ConfirmModal";
import ErrorState from "../../components/common/ErrorState";
import Button from "../../components/common/Button";
import useToast from "../../hooks/useToast";
import {
    approveOrRejectRestaurant,
    fetchAdminRestaurantById,
    toggleAdminRestaurantActive,
} from "../../services/admin.service";
import { extractApiError } from "../../services/api";
import { formatCurrency, formatDateTime } from "../../utils/formatters";
import { handleImageError, resolveRestaurantImage } from "../../utils/media";

const AdminRestaurantDetail = () => {
    const { restaurantId } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [detail, setDetail] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [approvalModal, setApprovalModal] = useState({ open: false, mode: "Approved" });
    const [activeModalOpen, setActiveModalOpen] = useState(false);
    const [busy, setBusy] = useState(false);

    const loadDetail = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchAdminRestaurantById(restaurantId);
            setDetail(res);
        } catch (err) {
            setError(extractApiError(err, "Could not load restaurant details."));
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        loadDetail();
    }, [loadDetail]);

    const restaurant = detail?.restaurant;
    const counts = detail?.counts || { categories: 0, foods: 0, orders: 0 };
    const foods = detail?.foods || [];
    const recentOrders = detail?.recentOrders || [];

    const handleApproval = async (payload) => {
        if (!restaurant) return;
        setBusy(true);
        try {
            await approveOrRejectRestaurant(restaurant._id, payload);
            showToast(
                `Restaurant ${payload.status.toLowerCase()} successfully.`,
                "success"
            );
            setApprovalModal({ open: false, mode: "Approved" });
            await loadDetail();
        } catch (err) {
            showToast(extractApiError(err, "Approval update failed."), "error");
        } finally {
            setBusy(false);
        }
    };

    const handleToggleActive = async () => {
        if (!restaurant) return;
        const nextActive = restaurant.isActive === false;
        setBusy(true);
        try {
            await toggleAdminRestaurantActive(restaurant._id, nextActive);
            showToast(
                `Restaurant ${nextActive ? "activated" : "deactivated"} successfully.`,
                "success"
            );
            setActiveModalOpen(false);
            await loadDetail();
        } catch (err) {
            showToast(extractApiError(err, "Could not update restaurant active state."), "error");
        } finally {
            setBusy(false);
        }
    };

    return (
        <AdminLayout title="Restaurant Details">
            <div className="mb-4">
                <Button
                    size="sm"
                    variant="outline"
                    onClick={() => navigate("/admin/restaurants")}
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Restaurants
                </Button>
            </div>

            {loading ? (
                <div className="space-y-4">
                    <div className="h-40 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white" />
                    <div className="h-64 animate-pulse rounded-2xl border border-[#EEEEEE] bg-white" />
                </div>
            ) : error || !restaurant ? (
                <ErrorState
                    title="Restaurant unavailable"
                    message={error || "Restaurant could not be found."}
                    onRetry={loadDetail}
                />
            ) : (
                <div className="space-y-6">
                    {/* Overview Banner */}
                    <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs sm:p-6">
                        <div className="flex flex-wrap items-start justify-between gap-4">
                            <div className="flex items-start gap-4">
                                <img
                                    src={resolveRestaurantImage(
                                        restaurant.coverImage || restaurant.logo,
                                        restaurant.restaurantName,
                                        restaurant.cuisines
                                    )}
                                    alt={restaurant.restaurantName}
                                    onError={handleImageError}
                                    className="h-20 w-20 shrink-0 rounded-2xl bg-[#FFF4EA] object-cover"
                                />
                                <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <h2 className="text-xl font-extrabold text-[#171717]">
                                            {restaurant.restaurantName}
                                        </h2>
                                        <RestaurantApprovalBadge status={restaurant.status} />
                                        <ActiveBadge isActive={restaurant.isActive} />
                                    </div>
                                    <p className="mt-1 text-xs text-[#737373]">
                                        {Array.isArray(restaurant.cuisines) && restaurant.cuisines.length > 0
                                            ? restaurant.cuisines.join(" • ")
                                            : "No cuisines listed"}{" "}
                                        • Applied {formatDateTime(restaurant.createdAt)}
                                    </p>
                                    {restaurant.description && (
                                        <p className="mt-2 max-w-2xl text-sm text-[#737373]">
                                            {restaurant.description}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                {restaurant.status !== "Approved" && (
                                    <Button
                                        size="sm"
                                        onClick={() =>
                                            setApprovalModal({ open: true, mode: "Approved" })
                                        }
                                    >
                                        <Check className="h-4 w-4" />
                                        Approve
                                    </Button>
                                )}
                                {restaurant.status !== "Rejected" && (
                                    <Button
                                        size="sm"
                                        variant="danger"
                                        onClick={() =>
                                            setApprovalModal({ open: true, mode: "Rejected" })
                                        }
                                    >
                                        <X className="h-4 w-4" />
                                        Reject
                                    </Button>
                                )}
                                <Button
                                    size="sm"
                                    variant={restaurant.isActive !== false ? "outline" : "secondary"}
                                    onClick={() => setActiveModalOpen(true)}
                                >
                                    <Power className="h-4 w-4" />
                                    {restaurant.isActive !== false ? "Deactivate" : "Activate"}
                                </Button>
                            </div>
                        </div>

                        {restaurant.rejectionReason && (
                            <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-[#DC3545]">
                                <strong>Rejection Reason:</strong> {restaurant.rejectionReason}
                            </div>
                        )}

                        <div className="mt-5 grid grid-cols-1 gap-4 border-t border-[#EEEEEE] pt-5 sm:grid-cols-3">
                            <div className="rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5 text-xs">
                                <p className="mb-1 flex items-center gap-1.5 font-bold uppercase text-[#737373]">
                                    <User className="h-3.5 w-3.5 text-[#F45A00]" />
                                    Owner Information
                                </p>
                                <p className="font-bold text-[#171717]">
                                    {restaurant.ownerId?.name || "Unknown"}
                                </p>
                                <p className="text-[#737373]">{restaurant.ownerId?.email}</p>
                                <p className="text-[#737373]">{restaurant.ownerId?.phoneNumber}</p>
                            </div>

                            <div className="rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5 text-xs">
                                <p className="mb-1 flex items-center gap-1.5 font-bold uppercase text-[#737373]">
                                    <MapPin className="h-3.5 w-3.5 text-[#F45A00]" />
                                    Address & Contact
                                </p>
                                {restaurant.addressId ? (
                                    <p className="font-semibold text-[#171717]">
                                        {restaurant.addressId.street}, {restaurant.addressId.city},{" "}
                                        {restaurant.addressId.state} — {restaurant.addressId.pincode}
                                    </p>
                                ) : (
                                    <p className="text-[#737373]">No linked address</p>
                                )}
                                <p className="mt-1 flex items-center gap-1 text-[#737373]">
                                    <Phone className="h-3 w-3" /> {restaurant.phoneNumber}
                                </p>
                                {restaurant.email && (
                                    <p className="flex items-center gap-1 text-[#737373]">
                                        <Mail className="h-3 w-3" /> {restaurant.email}
                                    </p>
                                )}
                            </div>

                            <div className="rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5 text-xs">
                                <p className="mb-1 flex items-center gap-1.5 font-bold uppercase text-[#737373]">
                                    <Clock className="h-3.5 w-3.5 text-[#F45A00]" />
                                    Operations Summary
                                </p>
                                <p className="font-bold text-[#171717]">
                                    {restaurant.openingTime} – {restaurant.closingTime} (
                                    {restaurant.isOpen ? "Open" : "Closed"})
                                </p>
                                <p className="mt-1 text-[#737373]">
                                    {counts.categories} categories • {counts.foods} active dishes •{" "}
                                    {counts.orders} orders
                                </p>
                            </div>
                        </div>
                    </section>

                    {/* Menu & Order History Preview */}
                    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                        <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <h3 className="mb-3 text-base font-extrabold text-[#171717]">
                                Menu Items ({foods.length})
                            </h3>
                            {foods.length === 0 ? (
                                <p className="py-6 text-center text-xs text-[#737373]">
                                    No menu dishes added for this restaurant.
                                </p>
                            ) : (
                                <div className="divide-y divide-[#EEEEEE]">
                                    {foods.map((food) => (
                                        <div
                                            key={food._id}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-bold text-[#171717]">
                                                    {food.foodName}
                                                </p>
                                                <p className="text-[#737373]">
                                                    {food.categoryId?.categoryName || "Uncategorized"} •{" "}
                                                    {food.isAvailable ? "Available" : "Unavailable"}
                                                </p>
                                            </div>
                                            <span className="font-extrabold text-[#171717]">
                                                {formatCurrency(food.price)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className="rounded-2xl border border-[#EEEEEE] bg-white p-5 shadow-xs">
                            <h3 className="mb-3 text-base font-extrabold text-[#171717]">
                                Recent Orders ({recentOrders.length})
                            </h3>
                            {recentOrders.length === 0 ? (
                                <p className="py-6 text-center text-xs text-[#737373]">
                                    No orders placed at this restaurant yet.
                                </p>
                            ) : (
                                <div className="divide-y divide-[#EEEEEE]">
                                    {recentOrders.map((o) => (
                                        <div
                                            key={o._id}
                                            className="flex items-center justify-between py-2.5 text-xs"
                                        >
                                            <div>
                                                <p className="font-mono font-bold text-[#171717]">
                                                    #{o._id.slice(-6).toUpperCase()} •{" "}
                                                    <span className="font-sans text-[#737373]">
                                                        {o.userId?.name || "Customer"}
                                                    </span>
                                                </p>
                                                <p className="text-[#737373]">
                                                    {formatDateTime(o.createdAt)}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className="font-bold text-[#171717]">
                                                    {formatCurrency(o.totalAmount)}
                                                </span>
                                                <OrderStatusBadge status={o.orderStatus} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </section>
                    </div>
                </div>
            )}

            <ApprovalModal
                open={approvalModal.open}
                mode={approvalModal.mode}
                restaurant={restaurant}
                onClose={() => setApprovalModal({ open: false, mode: "Approved" })}
                onConfirm={handleApproval}
                submitting={busy}
            />

            <ConfirmModal
                open={activeModalOpen}
                onClose={() => !busy && setActiveModalOpen(false)}
                onConfirm={handleToggleActive}
                title={
                    restaurant?.isActive === false
                        ? "Activate Restaurant"
                        : "Deactivate Restaurant"
                }
                message={`Confirm changing active status of "${
                    restaurant?.restaurantName || ""
                }"? Historical orders and dishes remain preserved.`}
                confirmLabel={restaurant?.isActive === false ? "Activate" : "Deactivate"}
                confirmVariant={restaurant?.isActive === false ? "primary" : "danger"}
                loading={busy}
            />
        </AdminLayout>
    );
};

export default AdminRestaurantDetail;
