import Modal from "../common/Modal";
import Button from "../common/Button";

const ConfirmModal = ({
    open,
    onClose,
    onConfirm,
    title,
    message,
    confirmLabel = "Confirm",
    confirmVariant = "danger",
    loading = false,
}) => (
    <Modal open={open} onClose={onClose} title={title} maxWidth="max-w-md">
        <p className="text-sm leading-relaxed text-[#737373]">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-3">
            <Button variant="outline" onClick={onClose} disabled={loading}>
                Cancel
            </Button>
            <Button
                variant={confirmVariant}
                onClick={onConfirm}
                loading={loading}
            >
                {confirmLabel}
            </Button>
        </div>
    </Modal>
);

export default ConfirmModal;
