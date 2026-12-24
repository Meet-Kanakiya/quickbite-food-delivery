import { Link, useNavigate } from "react-router-dom";
import { Info, LogOut, Mail, Phone, ShieldCheck, User } from "lucide-react";
import AdminLayout from "../../components/admin/AdminLayout";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";

const AdminSettings = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { showToast } = useToast();

    const handleLogout = () => {
        logout();
        showToast("Signed out from QuickBite Admin Panel.", "info");
        navigate("/admin/login", { replace: true });
    };

    return (
        <AdminLayout title="Settings">
            <div className="mx-auto max-w-4xl space-y-6">
                <section className="rounded-2xl border border-[#EEEEEE] bg-white p-6 shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] text-xl font-extrabold text-white">
                                {(user?.name || "A").charAt(0).toUpperCase()}
                            </span>
                            <div>
                                <h2 className="text-lg font-extrabold text-[#171717]">
                                    {user?.name || "Administrator"}
                                </h2>
                                <span className="mt-1 inline-flex items-center gap-1 rounded-full border border-neutral-800 bg-[#171717] px-2.5 py-0.5 text-[11px] font-bold text-white">
                                    <ShieldCheck className="h-3 w-3 text-[#FF7A1A]" />
                                    {user?.role || "admin"}
                                </span>
                            </div>
                        </div>

                        <Button variant="danger" size="md" onClick={handleLogout}>
                            <LogOut className="h-4 w-4" />
                            Sign Out
                        </Button>
                    </div>

                    <div className="mt-6 grid grid-cols-1 gap-4 border-t border-[#EEEEEE] pt-5 sm:grid-cols-2">
                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <User className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Full Name
                                </p>
                                <p className="truncate text-sm font-bold text-[#171717]">
                                    {user?.name || "—"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <Mail className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Email Address
                                </p>
                                <p className="truncate text-sm font-bold text-[#171717]">
                                    {user?.email || "—"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <Phone className="h-4 w-4 shrink-0 text-[#F45A00]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Phone Number
                                </p>
                                <p className="truncate text-sm font-bold text-[#171717]">
                                    {user?.phoneNumber || "Not provided"}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5">
                            <ShieldCheck className="h-4 w-4 shrink-0 text-[#168A45]" />
                            <div className="min-w-0">
                                <p className="text-[11px] font-bold uppercase text-[#737373]">
                                    Account Status
                                </p>
                                <p className="text-sm font-bold text-[#168A45]">
                                    {user?.isActive === false ? "Inactive" : "Active"}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="mt-5 flex items-start gap-2.5 rounded-2xl border border-[#EEEEEE] bg-[#FFF4EA]/60 p-3.5 text-xs text-[#737373]">
                        <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#F45A00]" />
                        <p>
                            Self-service password updates and platform commission configurations are not
                            exposed here because dedicated backend endpoints are not yet configured.
                            Additional administrator accounts are provisioned exclusively via CLI
                            (<code className="font-mono text-[#171717]">server/scripts/createAdmin.js</code>).
                        </p>
                    </div>
                </section>

                <section className="rounded-2xl border border-[#EEEEEE] bg-white p-6 shadow-xs">
                    <h3 className="text-base font-extrabold text-[#171717]">
                        Quick Navigation
                    </h3>
                    <p className="mt-0.5 text-xs text-[#737373]">
                        Jump directly to core administrative workflows.
                    </p>
                    <div className="mt-4 flex flex-wrap gap-3">
                        <Link
                            to="/admin/restaurants?status=Pending"
                            className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-4 py-2 text-xs font-bold text-[#171717] hover:border-[#F45A00] hover:text-[#F45A00]"
                        >
                            Pending Restaurant Approvals →
                        </Link>
                        <Link
                            to="/admin/users"
                            className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-4 py-2 text-xs font-bold text-[#171717] hover:border-[#F45A00] hover:text-[#F45A00]"
                        >
                            User Accounts →
                        </Link>
                        <Link
                            to="/admin/analytics"
                            className="rounded-xl border border-[#EEEEEE] bg-[#F8F8F8] px-4 py-2 text-xs font-bold text-[#171717] hover:border-[#F45A00] hover:text-[#F45A00]"
                        >
                            Platform Analytics →
                        </Link>
                    </div>
                </section>
            </div>
        </AdminLayout>
    );
};

export default AdminSettings;
