import { useEffect, useState } from "react";
import Modal from "../common/Modal";
import Button from "../common/Button";

const ApprovalModal = ({
    open,
    mode = "Approved",
    restaurant,
    onClose,
    onConfirm,
    submitting = false,
}) => {
    const [reason, setReason] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        if (open) {
            setReason("");
            setError("");
        }
    }, [open, restaurant?._id, mode]);

    if (!restaurant) return null;

    const isReject = mode === "Rejected";

    const handleSubmit = (e) => {
        e.preventDefault();
        const trimmed = reason.trim();
        if (isReject && trimmed.length < 3) {
            setError("Please provide a short reason (at least 3 characters) for rejecting this restaurant.");
            return;
        }
        if (trimmed.length > 300) {
            setError("Rejection reason must be at most 300 characters.");
            return;
        }
        onConfirm({
            status: mode,
            ...(isReject ? { rejectionReason: trimmed } : {}),
        });
    };

    return (
        <Modal
            open={open}
            onClose={() => !submitting && onClose()}
            title={isReject ? "Reject Restaurant Application" : "Approve Restaurant"}
            maxWidth="max-w-md"
        >
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <p className="text-sm leading-relaxed text-[#737373]">
                    {isReject ? (
                        <>
                            Reject{" "}
                            <strong className="text-[#171717]">
                                {restaurant.restaurantName}
                            </strong>
                            ? The restaurant will remain hidden from customers and closed for orders.
                        </>
                    ) : (
                        <>
                            Approve{" "}
                            <strong className="text-[#171717]">
                                {restaurant.restaurantName}
                            </strong>
                            ? Once approved and active, customers can discover its menu and place orders.
                        </>
                    )}
                </p>

                {isReject && (
                    <div className="space-y-1.5">
                        <label
                            htmlFor="rejection-reason"
                            className="block text-xs font-semibold tracking-wide text-[#171717]"
                        >
                            Rejection Reason
                        </label>
                        <textarea
                            id="rejection-reason"
                            name="rejectionReason"
                            rows={3}
                            value={reason}
                            onChange={(e) => {
                                setReason(e.target.value);
                                if (error) setError("");
                            }}
                            placeholder="Explain what needs correction before re-review..."
                            className="w-full rounded-2xl border border-[#F0E5DC] bg-white px-4 py-2.5 text-sm text-[#171717] focus:border-[#F45A00] focus:outline-none focus:ring-2 focus:ring-[#F45A00]/20"
                        />
                        {error && (
                            <p className="text-xs font-medium text-[#DC3545]">{error}</p>
                        )}
                    </div>
                )}

                <div className="flex justify-end gap-3 pt-2">
                    <Button variant="outline" onClick={onClose} disabled={submitting}>
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant={isReject ? "danger" : "primary"}
                        loading={submitting}
                    >
                        {isReject ? "Confirm Reject" : "Confirm Approve"}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default ApprovalModal;
