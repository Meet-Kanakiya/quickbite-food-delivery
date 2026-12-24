import { useState } from "react";
import Input from "../common/Input";
import Button from "../common/Button";

const CategoryForm = ({
    initialValues = null,
    onSubmit,
    onCancel,
    submitting = false,
}) => {
    const [form, setForm] = useState({
        categoryName: initialValues?.categoryName || "",
        description: initialValues?.description || "",
        isActive:
            initialValues?.isActive !== undefined ? initialValues.isActive : true,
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
        if (
            form.categoryName.trim().length < 2 ||
            form.categoryName.trim().length > 60
        ) {
            next.categoryName = "Category name must be 2 to 60 characters.";
        }
        if (form.description.trim().length > 300) {
            next.description = "Description must be at most 300 characters.";
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!validate()) return;
        const payload = {
            categoryName: form.categoryName.trim(),
            description: form.description.trim(),
        };
        if (initialValues) {
            payload.isActive = form.isActive;
        }
        onSubmit(payload);
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <Input
                label="Category Name"
                name="categoryName"
                placeholder="e.g. Pizza, Sides, Beverages"
                value={form.categoryName}
                onChange={handleChange("categoryName")}
                error={errors.categoryName}
                required
            />

            <div className="space-y-1.5">
                <label
                    htmlFor="cat-description"
                    className="block text-xs font-semibold tracking-wide text-[#171717]"
                >
                    Description (Optional)
                </label>
                <textarea
                    id="cat-description"
                    name="description"
                    rows={3}
                    placeholder="Short category description..."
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

            {initialValues && (
                <label className="flex items-center gap-2.5 text-sm font-semibold text-[#171717] cursor-pointer">
                    <input
                        type="checkbox"
                        checked={form.isActive}
                        onChange={handleChange("isActive")}
                        className="h-4 w-4 accent-[#F45A00] rounded"
                    />
                    Category is active on public menu
                </label>
            )}

            <div className="flex justify-end gap-3 pt-2">
                {onCancel && (
                    <Button variant="outline" onClick={onCancel} disabled={submitting}>
                        Cancel
                    </Button>
                )}
                <Button type="submit" loading={submitting}>
                    {initialValues ? "Update Category" : "Create Category"}
                </Button>
            </div>
        </form>
    );
};

export default CategoryForm;
