import { Pencil, Trash2 } from "lucide-react";
import { formatCurrency } from "../../utils/formatters";
import { handleImageError, resolveFoodImage } from "../../utils/media";

const FoodTable = ({
    foods = [],
    onEdit,
    onDelete,
    onToggleAvailability,
    togglingId = "",
}) => (
    <>
        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-2xl border border-[#EEEEEE] bg-white shadow-xs md:block">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EEEEEE] bg-[#F8F8F8] text-xs font-bold uppercase text-[#737373]">
                    <tr>
                        <th className="px-4 py-3.5">Dish</th>
                        <th className="px-4 py-3.5">Category</th>
                        <th className="px-4 py-3.5">Price</th>
                        <th className="px-4 py-3.5">Availability</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                    {foods.map((food) => {
                        const isBusy = togglingId === food._id;
                        return (
                            <tr key={food._id} className="hover:bg-[#F8F8F8]/60">
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={resolveFoodImage(
                                                food.image,
                                                `${food.foodName} ${food.categoryId?.categoryName || ""}`
                                            )}
                                            alt={food.foodName}
                                            onError={handleImageError}
                                            className="h-12 w-12 shrink-0 rounded-xl object-cover bg-[#FFF4EA]"
                                        />
                                        <div className="min-w-0">
                                            <p className="font-bold text-[#171717]">
                                                {food.foodName}
                                            </p>
                                            {food.description && (
                                                <p className="line-clamp-1 max-w-xs text-xs text-[#737373]">
                                                    {food.description}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <span className="rounded-full bg-[#FFF4EA] px-2.5 py-0.5 text-xs font-bold text-[#F45A00]">
                                        {food.categoryId?.categoryName || "Uncategorized"}
                                    </span>
                                </td>
                                <td className="px-4 py-3 font-extrabold text-[#171717]">
                                    {formatCurrency(food.price)}
                                </td>
                                <td className="px-4 py-3">
                                    <button
                                        type="button"
                                        disabled={isBusy}
                                        onClick={() => onToggleAvailability(food)}
                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                                            food.isAvailable
                                                ? "border-emerald-200 bg-emerald-50 text-[#168A45]"
                                                : "border-rose-200 bg-rose-50 text-[#DC3545]"
                                        }`}
                                    >
                                        <span
                                            className={`h-2 w-2 rounded-full ${
                                                food.isAvailable ? "bg-[#168A45]" : "bg-[#DC3545]"
                                            }`}
                                        />
                                        {food.isAvailable ? "Available" : "Unavailable"}
                                    </button>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center justify-end gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => onEdit(food)}
                                            aria-label={`Edit ${food.foodName}`}
                                            className="rounded-xl p-2 text-[#737373] hover:bg-[#FFF4EA] hover:text-[#F45A00] cursor-pointer"
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => onDelete(food)}
                                            aria-label={`Delete ${food.foodName}`}
                                            className="rounded-xl p-2 text-[#737373] hover:bg-rose-50 hover:text-[#DC3545] cursor-pointer"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>

        {/* Mobile Cards */}
        <div className="space-y-3 md:hidden">
            {foods.map((food) => {
                const isBusy = togglingId === food._id;
                return (
                    <div
                        key={food._id}
                        className="rounded-2xl border border-[#EEEEEE] bg-white p-3.5 shadow-xs"
                    >
                        <div className="flex items-start gap-3">
                            <img
                                src={resolveFoodImage(food.image, food.foodName)}
                                alt={food.foodName}
                                onError={handleImageError}
                                className="h-16 w-16 shrink-0 rounded-xl object-cover bg-[#FFF4EA]"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex items-start justify-between gap-2">
                                    <p className="font-bold text-[#171717]">
                                        {food.foodName}
                                    </p>
                                    <span className="font-extrabold text-[#F45A00]">
                                        {formatCurrency(food.price)}
                                    </span>
                                </div>
                                <p className="text-xs font-semibold text-[#737373]">
                                    {food.categoryId?.categoryName || "Category"}
                                </p>
                                {food.description && (
                                    <p className="mt-1 line-clamp-2 text-xs text-[#737373]">
                                        {food.description}
                                    </p>
                                )}
                            </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between border-t border-[#EEEEEE] pt-2.5">
                            <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => onToggleAvailability(food)}
                                className={`rounded-full border px-3 py-1 text-xs font-bold cursor-pointer ${
                                    food.isAvailable
                                        ? "border-emerald-200 bg-emerald-50 text-[#168A45]"
                                        : "border-rose-200 bg-rose-50 text-[#DC3545]"
                                }`}
                            >
                                {food.isAvailable ? "Available" : "Unavailable"}
                            </button>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => onEdit(food)}
                                    aria-label={`Edit ${food.foodName}`}
                                    className="rounded-xl p-2 text-[#737373] hover:bg-[#FFF4EA] hover:text-[#F45A00]"
                                >
                                    <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(food)}
                                    aria-label={`Delete ${food.foodName}`}
                                    className="rounded-xl p-2 text-[#737373] hover:bg-rose-50 hover:text-[#DC3545]"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    </>
);

export default FoodTable;
