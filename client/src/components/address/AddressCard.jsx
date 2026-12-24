import { Home, Building2, BedDouble, MapPin, Pencil, Trash2, CheckCircle2 } from "lucide-react";

const TYPE_ICONS = {
    HOME: Home,
    OFFICE: Building2,
    HOSTEL: BedDouble,
    OTHER: MapPin,
};

const AddressCard = ({
    address,
    selected = false,
    onSelect,
    onEdit,
    onDelete,
    onSetDefault,
    compact = false,
}) => {
    const TypeIcon = TYPE_ICONS[address.addressType] || MapPin;

    return (
        <div
            onClick={onSelect ? () => onSelect(address) : undefined}
            className={`qb-card rounded-3xl p-4 transition ${
                onSelect ? "cursor-pointer" : ""
            } ${
                selected
                    ? "border-[#F45A00] ring-2 ring-[#F45A00]/20 bg-white"
                    : "hover:border-[#F45A00]/50"
            }`}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#FFF4EA] text-[#F45A00]">
                        <TypeIcon className="h-4 w-4" />
                    </span>
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="rounded-full bg-[#FFF4EA] px-2.5 py-0.5 text-[11px] font-extrabold text-[#F45A00]">
                                {address.addressType}
                            </span>
                            {address.isDefault && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-[#168A45]">
                                    <CheckCircle2 className="h-3 w-3" />
                                    Default
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                {!compact && (onEdit || onDelete) && (
                    <div className="flex items-center gap-1">
                        {onEdit && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEdit(address);
                                }}
                                aria-label="Edit address"
                                className="rounded-full p-1.5 text-[#737373] hover:bg-[#FFF4EA] hover:text-[#F45A00] cursor-pointer"
                            >
                                <Pencil className="h-4 w-4" />
                            </button>
                        )}
                        {onDelete && (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onDelete(address);
                                }}
                                aria-label="Delete address"
                                className="rounded-full p-1.5 text-[#737373] hover:bg-rose-50 hover:text-[#DC3545] cursor-pointer"
                            >
                                <Trash2 className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                )}
            </div>

            <div className="mt-2.5 space-y-0.5 text-sm">
                <p className="font-bold text-[#171717]">{address.name}</p>
                <p className="text-[#737373]">
                    {address.street}
                    {address.landmark ? `, ${address.landmark}` : ""}
                </p>
                <p className="text-[#737373]">
                    {address.city}, {address.state} — {address.pincode}
                </p>
                <p className="pt-1 text-xs font-semibold text-[#171717]">
                    Phone: {address.phone}
                </p>
            </div>

            {!address.isDefault && onSetDefault && (
                <button
                    type="button"
                    onClick={(e) => {
                        e.stopPropagation();
                        onSetDefault(address._id);
                    }}
                    className="mt-3 text-xs font-bold text-[#F45A00] hover:underline cursor-pointer"
                >
                    Set as Default Address
                </button>
            )}
        </div>
    );
};

export default AddressCard;
