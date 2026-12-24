import { Check, Eye, X } from "lucide-react";
import { formatDateTime } from "../../utils/formatters";
import { handleImageError, resolveRestaurantImage } from "../../utils/media";

const PendingRestaurantCard = ({
    restaurant,
    onView,
    onApprove,
    onReject,
    busy = false,
}) => (
    <div className="rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8]/70 p-3.5 transition hover:border-[#F45A00]/30 hover:bg-white">
        <div className="flex items-start gap-3">
            <img
                src={resolveRestaurantImage(
                    restaurant.logo || restaurant.coverImage,
                    restaurant.restaurantName,
                    restaurant.cuisines
                )}
                alt={restaurant.restaurantName}
                onError={handleImageError}
                className="h-11 w-11 shrink-0 rounded-xl bg-[#FFF4EA] object-cover"
            />
            <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-2">
                    <p className="truncate text-sm font-extrabold text-[#171717]">
                        {restaurant.restaurantName}
                    </p>
                    <span className="shrink-0 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-[#E99A20]">
                        Awaiting Approval
                    </span>
                </div>
                <p className="mt-0.5 truncate text-xs text-[#737373]">
                    Owner: <strong className="text-[#171717]">{restaurant.ownerId?.name || "Unknown"}</strong>
                    {restaurant.phoneNumber ? ` • ${restaurant.phoneNumber}` : ""}
                </p>
                <p className="mt-0.5 text-[11px] text-[#737373]">
                    Applied {formatDateTime(restaurant.createdAt)}
                </p>
            </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-end gap-2">
            <button
                type="button"
                onClick={() => onView?.(restaurant)}
                className="inline-flex items-center gap-1 rounded-xl border border-[#EEEEEE] bg-white px-2.5 py-1.5 text-xs font-bold text-[#171717] transition hover:border-[#F45A00] hover:text-[#F45A00] cursor-pointer"
            >
                <Eye className="h-3.5 w-3.5" />
                View
            </button>
            <button
                type="button"
                disabled={busy}
                onClick={() => onApprove?.(restaurant)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#168A45] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50 cursor-pointer"
            >
                <Check className="h-3.5 w-3.5" />
                Approve
            </button>
            <button
                type="button"
                disabled={busy}
                onClick={() => onReject?.(restaurant)}
                className="inline-flex items-center gap-1 rounded-xl bg-[#DC3545] px-3 py-1.5 text-xs font-bold text-white transition hover:bg-rose-700 disabled:opacity-50 cursor-pointer"
            >
                <X className="h-3.5 w-3.5" />
                Reject
            </button>
        </div>
    </div>
);

export default PendingRestaurantCard;
