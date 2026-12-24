import { useState } from "react";
import { useNavigate } from "react-router-dom";
import OwnerSidebar from "./OwnerSidebar";
import OwnerHeader from "./OwnerHeader";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";

const OwnerLayout = ({ title, allowAllRestaurants = true, children }) => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const { showToast } = useToast();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        showToast("Signed out from Owner Dashboard.", "info");
        navigate("/owner/login", { replace: true });
    };

    return (
        <div className="flex min-h-screen bg-[#F8F8F8] text-[#171717]">
            <OwnerSidebar
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((p) => !p)}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                onLogout={handleLogout}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <OwnerHeader
                    title={title}
                    allowAllRestaurants={allowAllRestaurants}
                    onOpenMobileMenu={() => setMobileOpen(true)}
                    onLogout={handleLogout}
                />

                <main className="mx-auto w-full max-w-7xl flex-1 p-4 sm:p-6">
                    {children}
                </main>
            </div>
        </div>
    );
};

export default OwnerLayout;
