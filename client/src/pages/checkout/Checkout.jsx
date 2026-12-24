import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    ArrowLeft,
    Banknote,
    CreditCard,
    MapPin,
    Plus,
    ShoppingBag,
    AlertCircle,
} from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import AddressCard from "../../components/address/AddressCard";
import AddressForm from "../../components/address/AddressForm";
import CartSummary from "../../components/cart/CartSummary";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import Loader from "../../components/common/Loader";
import useCart from "../../hooks/useCart";
import useToast from "../../hooks/useToast";
import {
    createAddress,
    deleteAddress,
    fetchAddresses,
    setDefaultAddress,
    updateAddress,
} from "../../services/address.service";
import { createOrder } from "../../services/order.service";
import { extractApiError } from "../../services/api";
import { formatCurrency } from "../../utils/formatters";

const Checkout = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();
    const {
        cart,
        subtotal,
        totalAmount,
        totalItems,
        restaurant,
        loading: cartLoading,
        loadCart,
    } = useCart();

    const [addresses, setAddresses] = useState([]);
    const [selectedAddressId, setSelectedAddressId] = useState("");
    const [addrLoading, setAddrLoading] = useState(true);

    const [paymentMethod, setPaymentMethod] = useState("COD");
    const [placingOrder, setPlacingOrder] = useState(false);
    const [orderError, setOrderError] = useState("");

    const [addrModalOpen, setAddrModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [showNewForm, setShowNewForm] = useState(false);
    const [addrSaving, setAddrSaving] = useState(false);

    const loadAddresses = useCallback(async (preferredId) => {
        setAddrLoading(true);
        try {
            const res = await fetchAddresses();
            const list = res?.addresses || [];
            setAddresses(list);
            const targetId = preferredId !== undefined ? preferredId : selectedAddressId;
            const preferred =
                list.find((a) => a._id === targetId) ||
                list.find((a) => a.isDefault) ||
                list[0] ||
                null;
            setSelectedAddressId(preferred?._id || "");
        } catch (err) {
            showToast(extractApiError(err, "Failed to load saved addresses."), "error");
        } finally {
            setAddrLoading(false);
        }
    }, [selectedAddressId, showToast]);

    useEffect(() => {
        loadAddresses();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const selectedAddress =
        addresses.find((a) => a._id === selectedAddressId) || null;

    const handleSaveAddress = async (payload) => {
        setAddrSaving(true);
        try {
            let nextSelectedId = "";
            if (editingAddress) {
                const res = await updateAddress(editingAddress._id, payload);
                showToast("Address updated.");
                nextSelectedId = res?.address?._id || editingAddress._id;
            } else {
                const res = await createAddress(payload);
                showToast("Address saved.");
                nextSelectedId = res?.address?._id || "";
            }
            setEditingAddress(null);
            setShowNewForm(false);
            await loadAddresses(nextSelectedId);
        } catch (err) {
            showToast(extractApiError(err, "Could not save address."), "error");
        } finally {
            setAddrSaving(false);
        }
    };

    const handleDeleteAddress = async (addr) => {
        try {
            await deleteAddress(addr._id);
            showToast("Address deleted.", "info");
            const nextId = selectedAddressId === addr._id ? "" : selectedAddressId;
            await loadAddresses(nextId);
        } catch (err) {
            showToast(extractApiError(err, "Could not delete address."), "error");
        }
    };

    const handleSetDefault = async (addressId) => {
        try {
            await setDefaultAddress(addressId);
            showToast("Default address updated.");
            await loadAddresses(addressId);
        } catch (err) {
            showToast(extractApiError(err, "Could not update default address."), "error");
        }
    };

    const handlePlaceOrder = async () => {
        if (placingOrder) return;
        setOrderError("");

        if (!selectedAddressId) {
            setOrderError("Please select or add a delivery address.");
            return;
        }
        if (paymentMethod !== "COD") {
            setOrderError("Online payment gateway is not enabled yet. Please select Cash on Delivery.");
            return;
        }

        setPlacingOrder(true);
        try {
            const res = await createOrder({
                deliveryAddressId: selectedAddressId,
                paymentMethod: "COD",
            });
            await loadCart();
            showToast("Order placed successfully!");
            navigate(`/orders/success/${res.order._id}`, {
                replace: true,
                state: { order: res.order, restaurantName: restaurant?.restaurantName },
            });
        } catch (err) {
            const msg = extractApiError(err, "Unable to place order. Please review your cart.");
            setOrderError(msg);
            showToast(msg, "error");
        } finally {
            setPlacingOrder(false);
        }
    };

    if (cartLoading || addrLoading) {
        return (
            <CustomerLayout>
                <Loader label="Preparing checkout..." />
            </CustomerLayout>
        );
    }

    if (cart.length === 0) {
        return (
            <CustomerLayout>
                <EmptyState
                    icon={ShoppingBag}
                    title="Nothing to checkout"
                    description="Add items from a restaurant to place an order."
                    actionLabel="Browse Restaurants"
                    onAction={() => navigate("/restaurants")}
                />
            </CustomerLayout>
        );
    }

    return (
        <CustomerLayout>
            <div className="space-y-6">
                <div className="flex items-center gap-3">
                    <button
                        type="button"
                        onClick={() => navigate("/cart")}
                        aria-label="Back to cart"
                        className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00] cursor-pointer"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-extrabold text-[#171717]">
                            Checkout
                        </h1>
                        {restaurant && (
                            <p className="text-xs font-semibold text-[#737373]">
                                Ordering from {restaurant.restaurantName}
                            </p>
                        )}
                    </div>
                </div>

                {orderError && (
                    <div
                        role="alert"
                        className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-semibold text-[#DC3545]"
                    >
                        <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />
                        <span>{orderError}</span>
                    </div>
                )}

                <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                    <div className="space-y-5 lg:col-span-2">
                        {/* Delivery Address Section */}
                        <section className="qb-card rounded-3xl p-5">
                            <div className="mb-4 flex items-center justify-between gap-2">
                                <h2 className="flex items-center gap-2 text-base font-extrabold text-[#171717]">
                                    <MapPin className="h-5 w-5 text-[#F45A00]" />
                                    Delivery Address
                                </h2>
                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setEditingAddress(null);
                                            setShowNewForm(true);
                                            setAddrModalOpen(true);
                                        }}
                                        className="inline-flex items-center gap-1 text-xs font-bold text-[#F45A00] hover:underline cursor-pointer"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add New
                                    </button>
                                    {addresses.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setEditingAddress(null);
                                                setShowNewForm(false);
                                                setAddrModalOpen(true);
                                            }}
                                            className="rounded-full border border-[#F0E5DC] px-3 py-1 text-xs font-bold text-[#171717] hover:border-[#F45A00] hover:text-[#F45A00] cursor-pointer"
                                        >
                                            Change
                                        </button>
                                    )}
                                </div>
                            </div>

                            {selectedAddress ? (
                                <AddressCard
                                    address={selectedAddress}
                                    selected
                                    compact
                                />
                            ) : (
                                <div className="rounded-2xl border border-dashed border-[#F0E5DC] bg-[#FFF4EA]/60 p-5 text-center">
                                    <p className="text-sm font-semibold text-[#171717]">
                                        No delivery address selected
                                    </p>
                                    <p className="mt-1 text-xs text-[#737373]">
                                        Add an address to deliver your food.
                                    </p>
                                    <Button
                                        size="sm"
                                        className="mt-3"
                                        onClick={() => {
                                            setEditingAddress(null);
                                            setShowNewForm(true);
                                            setAddrModalOpen(true);
                                        }}
                                    >
                                        <Plus className="h-4 w-4" />
                                        Add Delivery Address
                                    </Button>
                                </div>
                            )}
                        </section>

                        {/* Payment Method Section (Honest Backend Support) */}
                        <section className="qb-card rounded-3xl p-5">
                            <h2 className="mb-4 text-base font-extrabold text-[#171717]">
                                Payment Method
                            </h2>
                            <div className="space-y-3">
                                <label
                                    className={`flex items-center justify-between rounded-2xl border p-4 transition cursor-pointer ${
                                        paymentMethod === "COD"
                                            ? "border-[#F45A00] bg-[#FFF4EA]/60"
                                            : "border-[#F0E5DC] bg-white"
                                    }`}
                                >
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="COD"
                                            checked={paymentMethod === "COD"}
                                            onChange={() => setPaymentMethod("COD")}
                                            className="h-4 w-4 accent-[#F45A00]"
                                        />
                                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#168A45] shadow-xs">
                                            <Banknote className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold text-[#171717]">
                                                Cash on Delivery (COD)
                                            </p>
                                            <p className="text-xs text-[#737373]">
                                                Pay with cash or UPI when your order arrives
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#168A45]">
                                        Available
                                    </span>
                                </label>

                                <div
                                    aria-disabled="true"
                                    className="flex items-center justify-between rounded-2xl border border-[#F0E5DC] bg-gray-50/70 p-4 opacity-70"
                                >
                                    <div className="flex items-center gap-3">
                                        <input
                                            type="radio"
                                            name="paymentMethod"
                                            value="ONLINE"
                                            disabled
                                            className="h-4 w-4"
                                        />
                                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#737373]">
                                            <CreditCard className="h-5 w-5" />
                                        </span>
                                        <div>
                                            <p className="text-sm font-bold text-[#171717]">
                                                Online Payment (UPI / Card via Razorpay)
                                            </p>
                                            <p className="text-xs text-[#737373]">
                                                Gateway verification is not enabled yet
                                            </p>
                                        </div>
                                    </div>
                                    <span className="rounded-full bg-[#FFF4EA] px-2.5 py-0.5 text-[11px] font-bold text-[#F45A00]">
                                        Coming Soon
                                    </span>
                                </div>
                            </div>
                        </section>

                        {/* Items Review */}
                        <section className="qb-card rounded-3xl p-5">
                            <h2 className="mb-3 text-base font-extrabold text-[#171717]">
                                Order Items ({totalItems})
                            </h2>
                            <div className="divide-y divide-[#F0E5DC]">
                                {cart.map((item) => (
                                    <div
                                        key={item._id}
                                        className="flex items-center justify-between py-2.5 text-sm"
                                    >
                                        <span className="font-medium text-[#171717]">
                                            {item.quantity}× {item.foodId?.foodName}
                                        </span>
                                        <span className="font-bold text-[#171717]">
                                            {formatCurrency(
                                                item.itemTotal ?? item.price * item.quantity
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </section>
                    </div>

                    <div className="lg:sticky lg:top-24 lg:self-start">
                        <CartSummary
                            subtotal={subtotal}
                            totalAmount={totalAmount}
                            totalItems={totalItems}
                            actionLabel={`Place COD Order • ${formatCurrency(totalAmount)}`}
                            onAction={handlePlaceOrder}
                            disabled={placingOrder || !selectedAddressId}
                            loading={placingOrder}
                        />
                    </div>
                </div>
            </div>

            {/* Address Selector / Add / Edit Modal */}
            <Modal
                open={addrModalOpen}
                onClose={() => {
                    setAddrModalOpen(false);
                    setEditingAddress(null);
                    setShowNewForm(false);
                }}
                title={
                    editingAddress
                        ? "Edit Delivery Address"
                        : showNewForm
                          ? "Add New Address"
                          : "Choose Delivery Address"
                }
            >
                {showNewForm || editingAddress ? (
                    <AddressForm
                        initialValues={editingAddress}
                        onSubmit={handleSaveAddress}
                        onCancel={() => {
                            setEditingAddress(null);
                            setShowNewForm(false);
                            if (addresses.length === 0) setAddrModalOpen(false);
                        }}
                        submitting={addrSaving}
                    />
                ) : (
                    <div className="space-y-3">
                        {addresses.map((addr) => (
                            <AddressCard
                                key={addr._id}
                                address={addr}
                                selected={selectedAddressId === addr._id}
                                onSelect={(chosen) => {
                                    setSelectedAddressId(chosen._id);
                                    setAddrModalOpen(false);
                                }}
                                onEdit={(a) => setEditingAddress(a)}
                                onDelete={handleDeleteAddress}
                                onSetDefault={handleSetDefault}
                            />
                        ))}
                        <Button
                            fullWidth
                            variant="secondary"
                            onClick={() => setShowNewForm(true)}
                        >
                            <Plus className="h-4 w-4" />
                            Add New Address
                        </Button>
                    </div>
                )}
            </Modal>
        </CustomerLayout>
    );
};

export default Checkout;
