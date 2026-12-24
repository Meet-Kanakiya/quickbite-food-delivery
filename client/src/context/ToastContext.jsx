import { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
    const [toasts, setToasts] = useState([]);

    const removeToast = useCallback((id) => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
    }, []);

    const showToast = useCallback(
        (message, type = "success", duration = 3500) => {
            const id = `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
            setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
            if (duration > 0) {
                setTimeout(() => removeToast(id), duration);
            }
        },
        [removeToast]
    );

    return (
        <ToastContext.Provider value={{ showToast, removeToast }}>
            {children}
            <div
                aria-live="polite"
                className="pointer-events-none fixed top-4 right-4 z-[90] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2"
            >
                {toasts.map((toast) => {
                    const styles =
                        toast.type === "error"
                            ? "border-rose-200 bg-white text-[#DC3545]"
                            : toast.type === "info"
                              ? "border-orange-200 bg-white text-[#F45A00]"
                              : "border-emerald-200 bg-white text-[#168A45]";
                    const Icon =
                        toast.type === "error"
                            ? AlertCircle
                            : toast.type === "info"
                              ? Info
                              : CheckCircle2;

                    return (
                        <div
                            key={toast.id}
                            className={`qb-animate-fade-up pointer-events-auto flex items-start gap-3 rounded-2xl border px-4 py-3 shadow-lg ${styles}`}
                        >
                            <Icon className="mt-0.5 h-5 w-5 shrink-0" />
                            <p className="flex-1 text-sm font-medium text-[#171717]">
                                {toast.message}
                            </p>
                            <button
                                type="button"
                                onClick={() => removeToast(toast.id)}
                                aria-label="Dismiss notification"
                                className="text-[#737373] transition hover:text-[#171717]"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        </div>
                    );
                })}
            </div>
        </ToastContext.Provider>
    );
};

export const useToastContext = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error("useToastContext must be used inside ToastProvider");
    return ctx;
};
