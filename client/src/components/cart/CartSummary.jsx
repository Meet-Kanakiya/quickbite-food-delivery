import { ArrowRight } from "lucide-react";
import Button from "../common/Button";
import { formatCurrency } from "../../utils/formatters";

const CartSummary = ({
    subtotal = 0,
    totalAmount = 0,
    totalItems = 0,
    actionLabel = "Proceed to Checkout",
    onAction,
    disabled = false,
    loading = false,
}) => (
    <div className="qb-card rounded-3xl p-5">
        <h2 className="text-base font-extrabold text-[#171717]">Bill Details</h2>

        <div className="mt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between text-[#737373]">
                <span>Item Total ({totalItems} items)</span>
                <span className="font-semibold text-[#171717]">
                    {formatCurrency(subtotal)}
                </span>
            </div>
            <div className="flex items-center justify-between text-[#737373]">
                <span>Delivery Fee</span>
                <span className="font-semibold text-[#168A45]">Free</span>
            </div>
            <div className="my-2 border-t border-dashed border-[#F0E5DC]" />
            <div className="flex items-center justify-between text-base font-extrabold text-[#171717]">
                <span>Total Amount</span>
                <span className="text-[#F45A00]">{formatCurrency(totalAmount)}</span>
            </div>
        </div>

        {onAction && (
            <Button
                fullWidth
                size="lg"
                className="mt-5"
                onClick={onAction}
                disabled={disabled}
                loading={loading}
            >
                {actionLabel}
                <ArrowRight className="h-4 w-4" />
            </Button>
        )}
    </div>
);

export default CartSummary;
