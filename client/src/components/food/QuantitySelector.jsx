import { Minus, Plus } from "lucide-react";

const QuantitySelector = ({
    quantity,
    onDecrease,
    onIncrease,
    disabled = false,
    min = 1,
    max = 99,
    size = "md",
}) => {
    const btnSize = size === "sm" ? "h-7 w-7" : "h-9 w-9";
    const textSize = size === "sm" ? "text-xs w-6" : "text-sm w-8";

    return (
        <div className="inline-flex items-center rounded-full border border-[#F0E5DC] bg-[#FFF4EA] p-0.5">
            <button
                type="button"
                onClick={onDecrease}
                disabled={disabled || quantity <= min}
                aria-label="Decrease quantity"
                className={`${btnSize} flex items-center justify-center rounded-full bg-white text-[#171717] shadow-xs transition hover:bg-[#FFE9D6] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer`}
            >
                <Minus className="h-3.5 w-3.5" />
            </button>
            <span
                className={`${textSize} text-center font-extrabold text-[#171717] select-none`}
            >
                {quantity}
            </span>
            <button
                type="button"
                onClick={onIncrease}
                disabled={disabled || quantity >= max}
                aria-label="Increase quantity"
                className={`${btnSize} flex items-center justify-center rounded-full bg-[#F45A00] text-white shadow-xs transition hover:bg-[#FF7A1A] disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer`}
            >
                <Plus className="h-3.5 w-3.5" />
            </button>
        </div>
    );
};

export default QuantitySelector;
