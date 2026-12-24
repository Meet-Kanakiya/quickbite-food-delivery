import { AlertTriangle } from "lucide-react";
import Button from "./Button";

const ErrorState = ({
    title = "Something went wrong",
    message = "We couldn't load this right now. Please try again.",
    onRetry,
}) => (
    <div className="qb-card mx-auto flex max-w-md flex-col items-center rounded-3xl border-rose-200 px-6 py-10 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-[#DC3545]">
            <AlertTriangle className="h-7 w-7" />
        </div>
        <h3 className="text-lg font-bold text-[#171717]">{title}</h3>
        <p className="mt-1.5 text-sm text-[#737373]">{message}</p>
        {onRetry && (
            <div className="mt-5">
                <Button onClick={onRetry} variant="secondary" size="md">
                    Try Again
                </Button>
            </div>
        )}
    </div>
);

export default ErrorState;
