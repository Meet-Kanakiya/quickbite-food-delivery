import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";
import { validatePhone, validatePincode } from "../../utils/formatters";

const ADDRESS_TYPES = ["HOME", "OFFICE", "HOSTEL", "OTHER"];

const AddressForm = ({
    initialValues = null,
    onSubmit,
    onCancel,
    submitting = false,
}) => {
    const [form, setForm] = useState({
        addressType: initialValues?.addressType || "HOME",
        name: initialValues?.name || "",
        phone: initialValues?.phone || "",
        street: initialValues?.street || "",
        landmark: initialValues?.landmark || "",
        city: initialValues?.city || "",
        state: initialValues?.state || "",
        pincode: initialValues?.pincode || "",
        isDefault: Boolean(initialValues?.isDefault),
    });

    const [errors, setErrors] = useState({});

    const handleChange = (field) => (e) => {
        const value =
            e.target.type === "checkbox" ? e.target.checked : e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: "" }));
        }
    };

    const validate = () => {
        const next = {};
        if (form.name.trim().length < 2 || form.name.trim().length > 80) {
            next.name = "Full name must be 2 to 80 characters.";
        }
        if (!validatePhone(form.phone)) {
            next.phone = "Enter a valid 10-digit Indian mobile or E.164 number.";
        }
        if (form.street.trim().length < 5 || form.street.trim().length > 200) {
            next.street = "Address line must be 5 to 200 characters.";
        }
        if (form.landmark.trim().length > 120) {
            next.landmark = "Landmark must be at most 120 characters.";
        }
        if (form.city.trim().length < 2 || form.city.trim().length > 60) {
            next.city = "City must be 2 to 60 characters.";
        }
        if (form.state.trim().length < 2 || form.state.trim().length > 60) {
            next.state = "State must be 2 to 60 characters.";
        }
        if (!validatePincode(form.pincode)) {
            next.pincode = "Enter a valid 6-digit Indian pincode.";
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        const payload = {
            addressType: form.addressType,
            name: form.name.trim(),
            phone: form.phone.trim(),
            street: form.street.trim(),
            landmark: form.landmark.trim(),
            city: form.city.trim(),
            state: form.state.trim(),
            pincode: form.pincode.trim(),
        };
        if (!initialValues?.isDefault) {
            payload.isDefault = form.isDefault;
        }
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4">
            <div>
                <span className="block text-xs font-semibold text-[#171717]">
                    Address Type
                </span>
                <div className="mt-1.5 grid grid-cols-4 gap-2">
                    {ADDRESS_TYPES.map((type) => (
                        <button
                            key={type}
                            type="button"
                            onClick={() =>
                                setForm((prev) => ({ ...prev, addressType: type }))
                            }
                            className={`rounded-xl border py-2 text-xs font-bold transition cursor-pointer ${
                                form.addressType === type
                                    ? "border-[#F45A00] bg-[#F45A00] text-white"
                                    : "border-[#F0E5DC] bg-[#FFF4EA] text-[#171717] hover:border-[#F45A00]"
                            }`}
                        >
                            {type}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <Input
                    label="Full Name"
                    name="name"
                    placeholder="e.g. Aarav Sharma"
                    value={form.name}
                    onChange={handleChange("name")}
                    error={errors.name}
                    required
                />
                <Input
                    label="Phone Number"
                    name="phone"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={handleChange("phone")}
                    error={errors.phone}
                    required
                />
            </div>

            <Input
                label="Street / House / Flat Address"
                name="street"
                placeholder="House No, Building, Street Area"
                value={form.street}
                onChange={handleChange("street")}
                error={errors.street}
                required
            />

            <Input
                label="Landmark (Optional)"
                name="landmark"
                placeholder="Near metro station, park, etc."
                value={form.landmark}
                onChange={handleChange("landmark")}
                error={errors.landmark}
            />

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
                <Input
                    label="City"
                    name="city"
                    placeholder="Bengaluru"
                    value={form.city}
                    onChange={handleChange("city")}
                    error={errors.city}
                    required
                />
                <Input
                    label="State"
                    name="state"
                    placeholder="Karnataka"
                    value={form.state}
                    onChange={handleChange("state")}
                    error={errors.state}
                    required
                />
                <Input
                    label="Pincode"
                    name="pincode"
                    placeholder="560001"
                    value={form.pincode}
                    onChange={handleChange("pincode")}
                    error={errors.pincode}
                    required
                />
            </div>

            {!initialValues?.isDefault && (
                <label className="flex items-center gap-2.5 text-sm font-medium text-[#171717] cursor-pointer">
                    <input
                        type="checkbox"
                        checked={form.isDefault}
                        onChange={handleChange("isDefault")}
                        className="h-4 w-4 accent-[#F45A00] rounded"
                    />
                    Set as my default delivery address
                </label>
            )}

            <div className="flex items-center justify-end gap-3 pt-2">
                {onCancel && (
                    <Button variant="outline" onClick={onCancel} disabled={submitting}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={submitting}>
                    {initialValues ? "Update Address" : "Save Address"}
                </Button>
            </div>
        </form>
    );
};

export default AddressForm;
