import { Check, Eye, Power, X } from "lucide-react";
import { formatDateTime } from "../../utils/formatters";
import { handleImageError, resolveRestaurantImage } from "../../utils/media";
import { ActiveBadge, RestaurantApprovalBadge } from "./StatusBadge";
import Button from "../common/Button";

const RestaurantTable = ({
    restaurants = [],
    onView,
    onApprove,
    onReject,
    onToggleActive,
    busyId = "",
}) => (
    <>
        {/* Desktop Table */}
        <div className="hidden overflow-x-auto rounded-2xl border border-[#EEEEEE] bg-white shadow-xs lg:block">
            <table className="w-full text-left text-sm">
                <thead className="border-b border-[#EEEEEE] bg-[#F8F8F8] text-xs font-bold uppercase text-[#737373]">
                    <tr>
                        <th className="px-4 py-3.5">Restaurant</th>
                        <th className="px-4 py-3.5">Owner & Contact</th>
                        <th className="px-4 py-3.5">Approval</th>
                        <th className="px-4 py-3.5">State</th>
                        <th className="px-4 py-3.5">Created</th>
                        <th className="px-4 py-3.5 text-right">Actions</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#EEEEEE]">
                    {restaurants.map((rest) => {
                        const isBusy = busyId === rest._id;
                        return (
                            <tr key={rest._id} className="hover:bg-[#F8F8F8]/60">
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center gap-3">
                                        <img
                                            src={resolveRestaurantImage(
                                                rest.logo || rest.coverImage,
                                                rest.restaurantName,
                                                rest.cuisines
                                            )}
                                            alt={rest.restaurantName}
                                            onError={handleImageError}
                                            className="h-11 w-11 shrink-0 rounded-xl bg-[#FFF4EA] object-cover"
                                        />
                                        <div className="min-w-0">
                                            <p className="font-bold text-[#171717]">
                                                {rest.restaurantName}
                                            </p>
                                            <p className="max-w-[200px] truncate text-xs text-[#737373]">
                                                {Array.isArray(rest.cuisines) && rest.cuisines.length > 0
                                                    ? rest.cuisines.join(", ")
                                                    : "No cuisines"}
                                            </p>
                                        </div>
                                    </div>
                                </td>
                                <td className="px-4 py-3.5 text-xs">
                                    <p className="font-bold text-[#171717]">
                                        {rest.ownerId?.name || "Unknown Owner"}
                                    </p>
                                    <p className="text-[#737373]">
                                        {rest.email || rest.ownerId?.email || rest.phoneNumber}
                                    </p>
                                </td>
                                <td className="px-4 py-3.5">
                                    <RestaurantApprovalBadge status={rest.status} />
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex flex-col items-start gap-1">
                                        <ActiveBadge isActive={rest.isActive} />
                                        <span className="text-[11px] font-semibold text-[#737373]">
                                            {rest.isOpen ? "Open" : "Closed"}
                                        </span>
                                    </div>
                                </td>
                                <td className="px-4 py-3.5 text-xs text-[#737373]">
                                    {formatDateTime(rest.createdAt)}
                                </td>
                                <td className="px-4 py-3.5">
                                    <div className="flex items-center justify-end gap-1.5">
                                        {rest.status !== "Approved" && (
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => onApprove(rest)}
                                                aria-label={`Approve ${rest.restaurantName}`}
                                                className="inline-flex items-center gap-1 rounded-xl bg-[#168A45] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
                                            >
                                                <Check className="h-3.5 w-3.5" />
                                                Approve
                                            </button>
                                        )}
                                        {rest.status !== "Rejected" && (
                                            <button
                                                type="button"
                                                disabled={isBusy}
                                                onClick={() => onReject(rest)}
                                                aria-label={`Reject ${rest.restaurantName}`}
                                                className="inline-flex items-center gap-1 rounded-xl bg-[#DC3545] px-2.5 py-1.5 text-xs font-bold text-white hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
                                            >
                                                <X className="h-3.5 w-3.5" />
                                                Reject
                                            </button>
                                        )}
                                        <Button
                                            size="sm"
                                            variant="outline"
                                            onClick={() => onView(rest)}
                                        >
                                            <Eye className="h-3.5 w-3.5" />
                                            View
                                        </Button>
                                        <button
                                            type="button"
                                            disabled={isBusy}
                                            onClick={() => onToggleActive(rest)}
                                            aria-label={
                                                rest.isActive !== false
                                                    ? `Deactivate ${rest.restaurantName}`
                                                    : `Activate ${rest.restaurantName}`
                                            }
                                            title={
                                                rest.isActive !== false
                                                    ? "Deactivate restaurant"
                                                    : "Activate restaurant"
                                            }
                                            className={`rounded-xl border p-2 text-xs font-bold transition cursor-pointer disabled:opacity-50 ${
                                                rest.isActive !== false
                                                    ? "border-rose-200 text-[#DC3545] hover:bg-rose-50"
                                                    : "border-emerald-200 text-[#168A45] hover:bg-emerald-50"
                                            }`}
                                        >
                                            <Power className="h-3.5 w-3.5" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>

        {/* Mobile/Tablet Cards */}
        <div className="space-y-3 lg:hidden">
            {restaurants.map((rest) => {
                const isBusy = busyId === rest._id;
                return (
                    <div
                        key={rest._id}
                        className="rounded-2xl border border-[#EEEEEE] bg-white p-4 shadow-xs space-y-3"
                    >
                        <div className="flex items-start gap-3">
                            <img
                                src={resolveRestaurantImage(
                                    rest.logo || rest.coverImage,
                                    rest.restaurantName,
                                    rest.cuisines
                                )}
                                alt={rest.restaurantName}
                                onError={handleImageError}
                                className="h-12 w-12 shrink-0 rounded-xl bg-[#FFF4EA] object-cover"
                            />
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <p className="font-bold text-[#171717]">{rest.restaurantName}</p>
                                    <RestaurantApprovalBadge status={rest.status} />
                                </div>
                                <p className="text-xs text-[#737373]">
                                    Owner: {rest.ownerId?.name || "Unknown"} • {rest.phoneNumber}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <ActiveBadge isActive={rest.isActive} />
                            <span className="text-xs text-[#737373]">
                                {rest.isOpen ? "Open" : "Closed"}
                            </span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {rest.status !== "Approved" && (
                                <Button
                                    size="sm"
                                    variant="primary"
                                    disabled={isBusy}
                                    onClick={() => onApprove(rest)}
                                >
                                    Approve
                                </Button>
                            )}
                            {rest.status !== "Rejected" && (
                                <Button
                                    size="sm"
                                    variant="danger"
                                    disabled={isBusy}
                                    onClick={() => onReject(rest)}
                                >
                                    Reject
                                </Button>
                            )}
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={() => onView(rest)}
                            >
                                Details
                            </Button>
                            <Button
                                size="sm"
                                variant="secondary"
                                disabled={isBusy}
                                onClick={() => onToggleActive(rest)}
                            >
                                {rest.isActive !== false ? "Deactivate" : "Activate"}
                            </Button>
                        </div>
                    </div>
                );
            })}
        </div>
    </>
);

export default RestaurantTable;
