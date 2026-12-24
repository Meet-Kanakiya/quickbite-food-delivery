import { Check, XCircle } from "lucide-react";
import { ORDER_TIMELINE_STEPS } from "../../utils/formatters";

const OrderTimeline = ({ orderStatus }) => {
    if (orderStatus === "CANCELLED") {
        return (
            <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
                <XCircle className="h-6 w-6 shrink-0 text-[#DC3545]" />
                <div>
                    <p className="text-sm font-extrabold text-[#DC3545]">
                        Order Cancelled
                    </p>
                    <p className="text-xs text-[#737373]">
                        This order has been cancelled and will not be processed further.
                    </p>
                </div>
            </div>
        );
    }

    const activeIdx = ORDER_TIMELINE_STEPS.findIndex(
        (step) => step.key === orderStatus
    );

    return (
        <ol className="space-y-4">
            {ORDER_TIMELINE_STEPS.map((step, index) => {
                const completed = activeIdx >= index;
                const current = activeIdx === index;

                return (
                    <li key={step.key} className="relative flex items-start gap-3.5">
                        {index < ORDER_TIMELINE_STEPS.length - 1 && (
                            <span
                                aria-hidden="true"
                                className={`absolute top-8 left-4 h-7 w-0.5 ${
                                    activeIdx > index ? "bg-[#168A45]" : "bg-[#F0E5DC]"
                                }`}
                            />
                        )}

                        <span
                            className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition ${
                                completed
                                    ? "border-[#168A45] bg-[#168A45] text-white"
                                    : "border-[#F0E5DC] bg-white text-[#737373]"
                            } ${current ? "ring-4 ring-emerald-100" : ""}`}
                        >
                            {completed ? <Check className="h-4 w-4" /> : index + 1}
                        </span>

                        <div className="pt-0.5">
                            <p
                                className={`text-sm font-bold ${
                                    completed ? "text-[#171717]" : "text-[#737373]"
                                }`}
                            >
                                {step.label}
                            </p>
                            <p className="text-xs text-[#737373]">{step.description}</p>
                        </div>
                    </li>
                );
            })}
        </ol>
    );
};

export default OrderTimeline;
