import { NavLink } from "react-router-dom";
import { Home, ClipboardList, ShoppingBag, User } from "lucide-react";
import useCart from "../../hooks/useCart";

const BottomNavigation = () => {
    const { totalItems } = useCart();

    const itemClass = ({ isActive }) =>
        `relative flex flex-1 flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition ${
            isActive ? "text-[#F45A00]" : "text-[#737373] hover:text-[#171717]"
        }`;

    return (
        <nav
            aria-label="Mobile navigation"
            className="fixed inset-x-0 bottom-0 z-40 border-t border-[#F0E5DC] bg-white/95 backdrop-blur-md md:hidden"
        >
            <div className="mx-auto flex max-w-md items-center justify-around px-2 pb-[env(safe-area-inset-bottom)]">
                <NavLink to="/" end className={itemClass}>
                    <Home className="h-5 w-5" />
                    <span>Home</span>
                </NavLink>
                <NavLink to="/orders" className={itemClass}>
                    <ClipboardList className="h-5 w-5" />
                    <span>Orders</span>
                </NavLink>
                <NavLink to="/cart" className={itemClass}>
                    <div className="relative">
                        <ShoppingBag className="h-5 w-5" />
                        {totalItems > 0 && (
                            <span className="absolute -top-1.5 -right-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#F45A00] px-1 text-[10px] font-extrabold text-white">
                                {totalItems}
                            </span>
                        )}
                    </div>
                    <span>Cart</span>
                </NavLink>
                <NavLink to="/profile" className={itemClass}>
                    <User className="h-5 w-5" />
                    <span>Profile</span>
                </NavLink>
            </div>
        </nav>
    );
};

export default BottomNavigation;
