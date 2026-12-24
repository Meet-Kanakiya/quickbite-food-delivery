import { useEffect, useState } from "react";
import { Mail, Phone, Shield, Store, User as UserIcon } from "lucide-react";
import Modal from "../common/Modal";
import Input from "../common/Input";
import Button from "../common/Button";
import { ActiveBadge, RestaurantApprovalBadge, RoleBadge } from "./StatusBadge";
import { formatDateTime, validatePhone } from "../../utils/formatters";

const UserDetailsModal = ({
    open,
    loading = false,
    detailData = null,
    onClose,
    onSaveProfile,
    saving = false,
}) => {
    const user = detailData?.user;
    const restaurants = detailData?.restaurants || [];
    const ordersCount = detailData?.ordersCount || 0;

    const [editing, setEditing] = useState(false);
    const [form, setForm] = useState({ name: "", phoneNumber: "" });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (user) {
            setForm({
                name: user.name || "",
                phoneNumber: user.phoneNumber || "",
            });
            setEditing(false);
            setErrors({});
        }
    }, [user]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const next = {};
        if (form.name.trim().length < 2 || form.name.trim().length > 80) {
            next.name = "Name must be between 2 and 80 characters.";
        }
        if (!validatePhone(form.phoneNumber)) {
            next.phoneNumber = "Enter a valid 10-digit Indian mobile or E.164 number.";
        }
        setErrors(next);
        if (Object.keys(next).length > 0) return;
        onSaveProfile(user._id, {
            name: form.name.trim(),
            phoneNumber: form.phoneNumber.trim(),
        });
    };

    return (
        <Modal
            open={open}
            onClose={() => !saving && onClose()}
            title="User Account Details"
            maxWidth="max-w-xl"
        >
            {loading || !user ? (
                <div className="space-y-3 py-4">
                    <div className="h-16 animate-pulse rounded-2xl bg-gray-100" />
                    <div className="h-28 animate-pulse rounded-2xl bg-gray-100" />
                </div>
            ) : (
                <div className="space-y-5 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-4">
                        <div className="flex items-center gap-3">
                            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] text-lg font-extrabold text-white">
                                {(user.name || "U").charAt(0).toUpperCase()}
                            </span>
                            <div>
                                <p className="font-extrabold text-[#171717]">{user.name}</p>
                                <p className="text-xs text-[#737373]">
                                    Joined {formatDateTime(user.createdAt)}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <RoleBadge role={user.role} />
                            <ActiveBadge isActive={user.isActive} />
                        </div>
                    </div>

                    {editing ? (
                        <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#EEEEEE] p-4" noValidate>
                            <Input
                                label="Full Name"
                                name="name"
                                value={form.name}
                                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                                error={errors.name}
                                icon={UserIcon}
                            />
                            <Input
                                label="Phone Number"
                                name="phoneNumber"
                                value={form.phoneNumber}
                                onChange={(e) => setForm((p) => ({ ...p, phoneNumber: e.target.value }))}
                                error={errors.phoneNumber}
                                icon={Phone}
                            />
                            <p className="text-[11px] text-[#737373]">
                                Account roles are protected against arbitrary escalation and cannot be altered here.
                            </p>
                            <div className="flex justify-end gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    disabled={saving}
                                    onClick={() => setEditing(false)}
                                >
                                    Cancel
                                </Button>
                                <Button type="submit" size="sm" loading={saving}>
                                    Save Changes
                                </Button>
                            </div>
                        </form>
                    ) : (
                        <div className="space-y-3 rounded-2xl border border-[#EEEEEE] p-4">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase text-[#737373]">
                                    Profile Summary
                                </span>
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => setEditing(true)}
                                >
                                    Edit Profile
                                </Button>
                            </div>

                            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                                <div className="flex items-center gap-2 text-xs text-[#737373]">
                                    <Mail className="h-4 w-4 text-[#F45A00]" />
                                    <span className="truncate font-semibold text-[#171717]">
                                        {user.email}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#737373]">
                                    <Phone className="h-4 w-4 text-[#F45A00]" />
                                    <span className="font-semibold text-[#171717]">
                                        {user.phoneNumber}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#737373]">
                                    <Shield className="h-4 w-4 text-[#F45A00]" />
                                    <span>Customer Orders Placed: {ordersCount}</span>
                                </div>
                            </div>
                        </div>
                    )}

                    {restaurants.length > 0 && (
                        <div className="rounded-2xl border border-[#EEEEEE] p-4">
                            <p className="mb-3 flex items-center gap-1.5 text-xs font-bold uppercase text-[#737373]">
                                <Store className="h-3.5 w-3.5 text-[#F45A00]" />
                                Owned Restaurants ({restaurants.length})
                            </p>
                            <div className="divide-y divide-[#EEEEEE]">
                                {restaurants.map((rest) => (
                                    <div
                                        key={rest._id}
                                        className="flex items-center justify-between py-2 text-xs"
                                    >
                                        <span className="font-bold text-[#171717]">
                                            {rest.restaurantName}
                                        </span>
                                        <RestaurantApprovalBadge status={rest.status} />
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}
        </Modal>
    );
};

export default UserDetailsModal;
