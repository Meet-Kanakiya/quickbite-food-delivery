import { useState } from "react";
import { useNavigate } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";

const AdminLayout = ({ title, children }) => {
    const navigate = useNavigate();
    const { logout } = useAuth();
    const { showToast } = useToast();
    const [collapsed, setCollapsed] = useState(false);
    const [mobileOpen, setMobileOpen] = useState(false);

    const handleLogout = () => {
        logout();
        showToast("Signed out from QuickBite Admin Panel.", "info");
        navigate("/admin/login", { replace: true });
    };

    return (
        <div className="flex min-h-screen bg-[#F8F8F8] text-[#171717]">
            <AdminSidebar
                collapsed={collapsed}
                onToggleCollapse={() => setCollapsed((p) => !p)}
                mobileOpen={mobileOpen}
                onCloseMobile={() => setMobileOpen(false)}
                onLogout={handleLogout}
            />

            <div className="flex min-w-0 flex-1 flex-col">
                <AdminHeader
                    title={title}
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

export default AdminLayout;
