import { useEffect, useState } from "react";
import { Plus } from "lucide-react";
import Input from "../common/Input";
import Button from "../common/Button";
import { validateEmail, validatePhone } from "../../utils/formatters";

const TIME_24H_REGEX = /^([01]?\d|2[0-3]):[0-5]\d$/;

const RestaurantInfoForm = ({
    initialValues = null,
    addresses = [],
    onAddAddressClick,
    onSubmit,
    onCancel,
    submitting = false,
}) => {
    const buildState = (src) => ({
        restaurantName: src?.restaurantName || "",
        description: src?.description || "",
        cuisines: Array.isArray(src?.cuisines) ? src.cuisines.join(", ") : "",
        phoneNumber: src?.phoneNumber || "",
        email: src?.email || "",
        addressId: src?.addressId?._id || src?.addressId || addresses[0]?._id || "",
        openingTime: src?.openingTime || "09:00",
        closingTime: src?.closingTime || "23:00",
        logo: src?.logo || "",
        coverImage: src?.coverImage || "",
    });

    const [form, setForm] = useState(() => buildState(initialValues));
    const [errors, setErrors] = useState({});

    useEffect(() => {
        setForm(buildState(initialValues));
        setErrors({});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [initialValues?._id]);

    useEffect(() => {
        if (!form.addressId && addresses.length > 0) {
            setForm((prev) => ({ ...prev, addressId: addresses[0]._id }));
        }
    }, [addresses, form.addressId]);

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
        const next = {};
        if (
            form.restaurantName.trim().length < 2 ||
            form.restaurantName.trim().length > 100
        ) {
            next.restaurantName = "Restaurant name must be 2 to 100 characters.";
        }
        if (!validatePhone(form.phoneNumber)) {
            next.phoneNumber = "Enter a valid 10-digit Indian mobile or E.164 number.";
        }
        if (form.email.trim() && !validateEmail(form.email)) {
            next.email = "Please enter a valid email address.";
        }
        if (!form.addressId) {
            next.addressId = "Please select or create an owned address.";
        }
        if (!TIME_24H_REGEX.test(form.openingTime.trim())) {
            next.openingTime = "Use 24-hour HH:MM format (e.g. 09:00).";
        }
        if (!TIME_24H_REGEX.test(form.closingTime.trim())) {
            next.closingTime = "Use 24-hour HH:MM format (e.g. 23:00).";
        }
        if (form.description.trim().length > 500) {
            next.description = "Description must be at most 500 characters.";
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        const cuisinesList = form.cuisines
            .split(",")
            .map((c) => c.trim())
            .filter(Boolean);

        const payload = {
            restaurantName: form.restaurantName.trim(),
            description: form.description.trim(),
            cuisines: cuisinesList,
            phoneNumber: form.phoneNumber.trim(),
            email: form.email.trim().toLowerCase(),
            addressId: form.addressId,
            openingTime: form.openingTime.trim(),
            closingTime: form.closingTime.trim(),
            logo: form.logo.trim(),
            coverImage: form.coverImage.trim(),
        };
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                    label="Restaurant Name"
                    name="restaurantName"
                    placeholder="e.g. Pizza Hut"
                    value={form.restaurantName}
                    onChange={handleChange("restaurantName")}
                    error={errors.restaurantName}
                    required
                />
                <Input
                    label="Phone Number"
                    name="phoneNumber"
                    placeholder="9876543210"
                    value={form.phoneNumber}
                    onChange={handleChange("phoneNumber")}
                    error={errors.phoneNumber}
                    required
                />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                    label="Contact Email (Optional)"
                    name="email"
                    type="email"
                    placeholder="kitchen@example.com"
                    value={form.email}
                    onChange={handleChange("email")}
                    error={errors.email}
                />
                <Input
                    label="Cuisines (Comma-separated)"
                    name="cuisines"
                    placeholder="Pizza, Italian, Sides"
                    value={form.cuisines}
                    onChange={handleChange("cuisines")}
                />
            </div>

            <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                    <label
                        htmlFor="rest-address"
                        className="block text-xs font-semibold tracking-wide text-[#171717]"
                    >
                        Restaurant Address
                    </label>
                    {onAddAddressClick && (
                        <button
                            type="button"
                            onClick={onAddAddressClick}
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#F45A00] hover:underline cursor-pointer"
                        >
                            <Plus className="h-3.5 w-3.5" />
                            New Address
                        </button>
                    )}
                </div>
                <select
                    id="rest-address"
                    name="addressId"
                    value={form.addressId}
                    onChange={handleChange("addressId")}
                    className={`w-full rounded-2xl border bg-white px-4 py-3 text-sm text-[#171717] focus:outline-none focus:ring-2 ${
                        errors.addressId
                            ? "border-[#DC3545] focus:ring-[#DC3545]/20"
                            : "border-[#F0E5DC] focus:border-[#F45A00] focus:ring-[#F45A00]/20"
                    }`}
                    required
                >
                    <option value="">Select an owned address</option>
                    {addresses.map((addr) => (
                        <option key={addr._id} value={addr._id}>
                            [{addr.addressType}] {addr.street}, {addr.city} ({addr.pincode})
                        </option>
                    ))}
                </select>
                {errors.addressId && (
                    <p className="text-xs font-medium text-[#DC3545]">
                        {errors.addressId}
                    </p>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                    label="Opening Time (24h HH:MM)"
                    name="openingTime"
                    placeholder="09:00"
                    value={form.openingTime}
                    onChange={handleChange("openingTime")}
                    error={errors.openingTime}
                    required
                />
                <Input
                    label="Closing Time (24h HH:MM)"
                    name="closingTime"
                    placeholder="23:00"
                    value={form.closingTime}
                    onChange={handleChange("closingTime")}
                    error={errors.closingTime}
                    required
                />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Input
                    label="Logo Image URL (Optional)"
                    name="logo"
                    placeholder="https://..."
                    value={form.logo}
                    onChange={handleChange("logo")}
                />
                <Input
                    label="Cover Image URL (Optional)"
                    name="coverImage"
                    placeholder="https://..."
                    value={form.coverImage}
                    onChange={handleChange("coverImage")}
                />
            </div>

            <div className="space-y-1.5">
                <label
                    htmlFor="rest-description"
                    className="block text-xs font-semibold tracking-wide text-[#171717]"
                >
                    Description
                </label>
                <textarea
                    id="rest-description"
                    name="description"
                    rows={3}
                    placeholder="Tell customers about your kitchen..."
                    value={form.description}
                    onChange={handleChange("description")}
                    className="w-full rounded-2xl border border-[#F0E5DC] bg-white px-4 py-2.5 text-sm text-[#171717] focus:border-[#F45A00] focus:outline-none focus:ring-2 focus:ring-[#F45A00]/20"
                />
                {errors.description && (
                    <p className="text-xs font-medium text-[#DC3545]">
                        {errors.description}
                    </p>
                )}
            </div>

            <div className="flex justify-end gap-3 pt-2">
                {onCancel && (
                    <Button variant="outline" onClick={onCancel} disabled={submitting}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={submitting}>
                    {initialValues ? "Save Restaurant Changes" : "Create Restaurant"}
                </Button>
            </div>
        </form>
    );
};

export default RestaurantInfoForm;
