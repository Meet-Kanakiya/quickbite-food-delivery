import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, MapPin, Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import CustomerLayout from "../../components/layout/CustomerLayout";
import AddressCard from "../../components/address/AddressCard";
import AddressForm from "../../components/address/AddressForm";
import Modal from "../../components/common/Modal";
import Button from "../../components/common/Button";
import EmptyState from "../../components/common/EmptyState";
import ErrorState from "../../components/common/ErrorState";
import Loader from "../../components/common/Loader";
import {
    createAddress,
    deleteAddress,
    fetchAddresses,
    setDefaultAddress,
    updateAddress,
} from "../../services/address.service";
import { extractApiError } from "../../services/api";
import useToast from "../../hooks/useToast";

const AddressList = () => {
    const navigate = useNavigate();
    const { showToast } = useToast();

    const [addresses, setAddresses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [saving, setSaving] = useState(false);

    const loadAddresses = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const res = await fetchAddresses();
            setAddresses(res?.addresses || []);
        } catch (err) {
            setError(extractApiError(err, "Failed to load addresses."));
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadAddresses();
    }, [loadAddresses]);

    const handleSave = async (payload) => {
        setSaving(true);
        try {
            if (editing) {
                await updateAddress(editing._id, payload);
                showToast("Address updated successfully.");
            } else {
                await createAddress(payload);
                showToast("Address added successfully.");
            }
            setModalOpen(false);
            setEditing(null);
            await loadAddresses();
        } catch (err) {
            showToast(extractApiError(err, "Could not save address."), "error");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (addr) => {
        try {
            await deleteAddress(addr._id);
            showToast("Address deleted.", "info");
            await loadAddresses();
        } catch (err) {
            showToast(extractApiError(err, "Could not delete address."), "error");
        }
    };

    const handleSetDefault = async (addressId) => {
        try {
            await setDefaultAddress(addressId);
            showToast("Default delivery address updated.");
            await loadAddresses();
        } catch (err) {
            showToast(extractApiError(err, "Could not update default address."), "error");
        }
    };

    return (
        <CustomerLayout>
            <div className="mx-auto max-w-3xl space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => navigate("/profile")}
                            aria-label="Back to profile"
                            className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F0E5DC] bg-white text-[#171717] hover:border-[#F45A00] cursor-pointer"
                        >
                            <ArrowLeft className="h-5 w-5" />
                        </button>
                        <div>
                            <h1 className="text-2xl font-extrabold text-[#171717]">
                                Saved Addresses
                            </h1>
                            <p className="text-xs text-[#737373]">
                                Manage HOME, OFFICE, HOSTEL & OTHER delivery locations
                            </p>
                        </div>
                    </div>

                    <Button
                        size="sm"
                        onClick={() => {
                            setEditing(null);
                            setModalOpen(true);
                        }}
                    >
                        <Plus className="h-4 w-4" />
                        Add Address
                    </Button>
                </div>

                {loading ? (
                    <Loader label="Loading your addresses..." />
                ) : error ? (
                    <ErrorState message={error} onRetry={loadAddresses} />
                ) : addresses.length === 0 ? (
                    <EmptyState
                        icon={MapPin}
                        title="No saved addresses"
                        description="Add your home, office, or hostel address for quick checkout."
                        actionLabel="Add First Address"
                        onAction={() => {
                            setEditing(null);
                            setModalOpen(true);
                        }}
                    />
                ) : (
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {addresses.map((addr) => (
                            <AddressCard
                                key={addr._id}
                                address={addr}
                                onEdit={(a) => {
                                    setEditing(a);
                                    setModalOpen(true);
                                }}
                                onDelete={handleDelete}
                                onSetDefault={handleSetDefault}
                            />
                        ))}
                    </div>
                )}
            </div>

            <Modal
                open={modalOpen}
                onClose={() => {
                    setModalOpen(false);
                    setEditing(null);
                }}
                title={editing ? "Edit Address" : "Add New Address"}
            >
                <AddressForm
                    initialValues={editing}
                    onSubmit={handleSave}
                    onCancel={() => {
                        setModalOpen(false);
                        setEditing(null);
                    }}
                    submitting={saving}
                />
            </Modal>
        </CustomerLayout>
    );
};

export default AddressList;
