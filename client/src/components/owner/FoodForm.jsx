import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";

const FoodForm = ({
    initialValues = null,
    categories = [],
    onSubmit,
    onCancel,
    submitting = false,
}) => {
    const activeCategories = categories.filter((c) => c.isActive !== false);

    const [form, setForm] = useState({
        foodName: initialValues?.foodName || "",
        categoryId:
            initialValues?.categoryId?._id ||
            initialValues?.categoryId ||
            activeCategories[0]?._id ||
            "",
        price: initialValues?.price !== undefined ? String(initialValues.price) : "",
        description: initialValues?.description || "",
        image: initialValues?.image || "",
        isAvailable:
            initialValues?.isAvailable !== undefined ? initialValues.isAvailable : true,
    });
    const [errors, setErrors] = useState({});

    const handleChange = (field) => (e) => {
        const value =
            e.target.type === "checkbox" ? e.target.checked : e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
    };

    const validate = () => {
        const next = {};
        if (form.foodName.trim().length < 2 || form.foodName.trim().length > 100) {
            next.foodName = "Food name must be 2 to 100 characters.";
        }
        if (!form.categoryId) {
            next.categoryId = "Please select an active category.";
        }
        const parsedPrice = Number(form.price);
        if (!form.price || !Number.isFinite(parsedPrice) || parsedPrice <= 0 || parsedPrice > 100000) {
            next.price = "Price must be greater than 0 and at most ₹100000.";
        }
        if (form.description.trim().length > 500) {
            next.description = "Description must be at most 500 characters.";
        }
        if (form.image.trim().length > 500) {
            next.image = "Image URL must be at most 500 characters.";
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        onSubmit({
            foodName: form.foodName.trim(),
            categoryId: form.categoryId,
            price: Math.round(Number(form.price) * 100) / 100,
            description: form.description.trim(),
            image: form.image.trim(),
            isAvailable: form.isAvailable,
        });
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
                label="Food Name"
                name="foodName"
                placeholder="e.g. Peppy Paneer Pizza"
                value={form.foodName}
                onChange={handleChange("foodName")}
                error={errors.foodName}
                required
            />

            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                <div className="space-y-1.5">
                    <label
                        htmlFor="food-category"
                        className="block text-xs font-semibold tracking-wide text-[#171717]"
                    >
                        Category
                    </label>
                    <select
                        id="food-category"
                        name="categoryId"
                        value={form.categoryId}
                        onChange={handleChange("categoryId")}
                        className={`w-full rounded-2xl border bg-white px-4 py-3 text-sm text-[#171717] focus:outline-none focus:ring-2 ${
                            errors.categoryId
                                ? "border-[#DC3545] focus:ring-[#DC3545]/20"
                                : "border-[#F0E5DC] focus:border-[#F45A00] focus:ring-[#F45A00]/20"
                        }`}
                        required
                    >
                        <option value="">Select category</option>
                        {activeCategories.map((cat) => (
                            <option key={cat._id} value={cat._id}>
                                {cat.categoryName}
                            </option>
                        ))}
                    </select>
                    {errors.categoryId && (
                        <p className="text-xs font-medium text-[#DC3545]">
                            {errors.categoryId}
                        </p>
                    )}
                </div>

                <Input
                    label="Price (₹)"
                    name="price"
                    type="number"
                    step="0.01"
                    min="1"
                    placeholder="249"
                    value={form.price}
                    onChange={handleChange("price")}
                    error={errors.price}
                    required
                />
            </div>

            <div className="space-y-1.5">
                <label
                    htmlFor="food-description"
                    className="block text-xs font-semibold tracking-wide text-[#171717]"
                >
                    Description
                </label>
                <textarea
                    id="food-description"
                    name="description"
                    rows={3}
                    placeholder="Fresh veggies, mozzarella cheese and signature sauce..."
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

            <Input
                label="Food Image URL (Optional)"
                name="image"
                placeholder="https://... (leave blank for curated category photo)"
                value={form.image}
                onChange={handleChange("image")}
                error={errors.image}
            />

            <label className="flex items-center gap-2.5 text-sm font-semibold text-[#171717] cursor-pointer">
                <input
                    type="checkbox"
                    checked={form.isAvailable}
                    onChange={handleChange("isAvailable")}
                    className="h-4 w-4 accent-[#F45A00] rounded"
                />
                Available for customers to order
            </label>

            <div className="flex justify-end gap-3 pt-2">
                {onCancel && (
                    <Button variant="outline" onClick={onCancel} disabled={submitting}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={submitting}>
                    {initialValues ? "Update Food" : "Add Food Item"}
                </Button>
            </div>
        </form>
    );
};

export default FoodForm;
