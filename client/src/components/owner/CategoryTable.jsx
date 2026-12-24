import { Pencil, Trash2 } from "lucide-react";

const CategoryTable = ({ categories = [], foodCountMap = {}, onEdit, onDelete }) => (
    <div className="overflow-x-auto rounded-2xl border border-[#EEEEEE] bg-white shadow-xs">
        <table className="w-full text-left text-sm">
            <thead className="border-b border-[#EEEEEE] bg-[#F8F8F8] text-xs font-bold uppercase text-[#737373]">
                <tr>
                    <th className="px-4 py-3.5">Category</th>
                    <th className="px-4 py-3.5">Description</th>
                    <th className="px-4 py-3.5">Foods</th>
                    <th className="px-4 py-3.5">Status</th>
                    <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-[#EEEEEE]">
                {categories.map((cat) => (
                    <tr key={cat._id} className="hover:bg-[#F8F8F8]/60">
                        <td className="px-4 py-3.5 font-extrabold text-[#171717]">
                            {cat.categoryName}
                        </td>
                        <td className="max-w-xs px-4 py-3.5 text-xs text-[#737373]">
                            {cat.description || "—"}
                        </td>
                        <td className="px-4 py-3.5 font-bold text-[#171717]">
                            {foodCountMap[cat._id] || 0}
                        </td>
                        <td className="px-4 py-3.5">
                            <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold ${
                                    cat.isActive
                                        ? "border-emerald-200 bg-emerald-50 text-[#168A45]"
                                        : "border-gray-200 bg-gray-100 text-[#737373]"
                                }`}
                            >
                                {cat.isActive ? "Active" : "Inactive"}
                            </span>
                        </td>
                        <td className="px-4 py-3.5">
                            <div className="flex items-center justify-end gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => onEdit(cat)}
                                    aria-label={`Edit ${cat.categoryName}`}
                                    className="rounded-xl p-2 text-[#737373] hover:bg-[#FFF4EA] hover:text-[#F45A00] cursor-pointer"
                                >
                                    <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => onDelete(cat)}
                                    aria-label={`Delete ${cat.categoryName}`}
                                    className="rounded-xl p-2 text-[#737373] hover:bg-rose-50 hover:text-[#DC3545] cursor-pointer"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </button>
                            </div>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    </div>
);

export default CategoryTable;
