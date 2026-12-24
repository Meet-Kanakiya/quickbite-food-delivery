import Header from "./Header";
import Footer from "./Footer";
import BottomNavigation from "./BottomNavigation";
import Modal from "../common/Modal";
import Button from "../common/Button";
import useCart from "../../hooks/useCart";

const CustomerLayout = ({ children, hideHeader = false }) => {
    const {
        conflictPending,
        setConflictPending,
        resolveConflictAndAdd,
        restaurant,
        mutating,
    } = useCart();

    return (
        <div className="flex min-h-screen flex-col bg-[#FFF4EA]">
            {!hideHeader && <Header />}

            <main className="mx-auto w-full max-w-7xl flex-1 px-4 pt-4 pb-24 sm:px-6 md:pb-10">
                {children}
            </main>

            <Footer />
            <BottomNavigation />

            {/* Single-Restaurant Cart Conflict Modal */}
            <Modal
                open={Boolean(conflictPending)}
                onClose={() => setConflictPending(null)}
                title="Replace items in cart?"
                maxWidth="max-w-md"
            >
                <p className="text-sm leading-relaxed text-[#737373]">
                    Your cart currently contains items from{" "}
                    <span className="font-bold text-[#171717]">
                        {restaurant?.restaurantName || "another restaurant"}
                    </span>
                    . Clear your existing cart to add{" "}
                    <span className="font-bold text-[#171717]">
                        {conflictPending?.foodLabel}
                    </span>
                    ?
                </p>
                <div className="mt-6 flex items-center justify-end gap-3">
                    <Button
                        variant="outline"
                        onClick={() => setConflictPending(null)}
                        disabled={mutating}
                    >
                        Keep Existing Cart
                    </Button>
                    <Button
                        onClick={resolveConflictAndAdd}
                        loading={mutating}
                    >
                        Clear & Add Item
                    </Button>
                </div>
            </Modal>
        </div>
    );
};

export default CustomerLayout;
