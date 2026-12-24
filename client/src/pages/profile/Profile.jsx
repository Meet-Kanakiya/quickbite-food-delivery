import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
    Mail,
    Phone,
    MapPin,
    ClipboardList,
    LogOut,
    ChevronRight,
    ShieldCheck,
} from "lucide-react";
import CustomerLayout from "../../components/layout/CustomerLayout";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import useCart from "../../hooks/useCart";
import useToast from "../../hooks/useToast";
import { fetchAddresses } from "../../services/address.service";

const Profile = () => {
    const navigate = useNavigate();
    const { user, logout } = useAuth();
    const { resetLocalCart } = useCart();
    const { showToast } = useToast();
    const [addressCount, setAddressCount] = useState(0);

    useEffect(() => {
        let active = true;
        fetchAddresses()
            .then((res) => {
                if (active) setAddressCount(res?.count ?? (res?.addresses || []).length);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, []);

    const handleLogout = () => {
        logout();
        resetLocalCart();
        showToast("You have been logged out.", "info");
        navigate("/login", { replace: true });
    };

    return (
        <CustomerLayout>
            <div className="mx-auto max-w-2xl space-y-5">
                <h1 className="text-2xl font-extrabold text-[#171717] sm:text-3xl">
                    My Profile
                </h1>

                {/* Profile Info Card */}
                <section className="qb-card rounded-[2rem] p-6">
                    <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
                        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-[#F45A00] to-[#FF7A1A] text-2xl font-extrabold text-white shadow-md">
                            {(user?.name || "Q").charAt(0).toUpperCase()}
                        </div>
                        <div className="flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <h2 className="text-xl font-extrabold text-[#171717]">
                                    {user?.name}
                                </h2>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF4EA] px-2.5 py-0.5 text-[11px] font-bold uppercase text-[#F45A00]">
                                    <ShieldCheck className="h-3.5 w-3.5" />
                                    {user?.role}
                                </span>
                            </div>

                            <div className="mt-2 space-y-1 text-sm text-[#737373]">
                                <p className="flex items-center gap-2">
                                    <Mail className="h-4 w-4 text-[#F45A00]" />
                                    {user?.email}
                                </p>
                                {user?.phoneNumber && (
                                    <p className="flex items-center gap-2">
                                        <Phone className="h-4 w-4 text-[#F45A00]" />
                                        {user.phoneNumber}
                                    </p>
                                )}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Quick Navigation Links */}
                <section className="qb-card divide-y divide-[#F0E5DC] overflow-hidden rounded-3xl">
                    <Link
                        to="/profile/addresses"
                        className="flex items-center justify-between p-4 transition hover:bg-[#FFF4EA]/60"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF4EA] text-[#F45A00]">
                                <MapPin className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#171717]">
                                    Saved Delivery Addresses
                                </p>
                                <p className="text-xs text-[#737373]">
                                    {addressCount} saved address{addressCount === 1 ? "" : "es"}
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-[#737373]" />
                    </Link>

                    <Link
                        to="/orders"
                        className="flex items-center justify-between p-4 transition hover:bg-[#FFF4EA]/60"
                    >
                        <div className="flex items-center gap-3">
                            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FFF4EA] text-[#F45A00]">
                                <ClipboardList className="h-5 w-5" />
                            </span>
                            <div>
                                <p className="text-sm font-bold text-[#171717]">
                                    Order History & Tracking
                                </p>
                                <p className="text-xs text-[#737373]">
                                    View past and active orders
                                </p>
                            </div>
                        </div>
                        <ChevronRight className="h-5 w-5 text-[#737373]" />
                    </Link>
                </section>

                <Button
                    variant="danger"
                    fullWidth
                    size="lg"
                    onClick={handleLogout}
                >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                </Button>
            </div>
        </CustomerLayout>
    );
};

export default Profile;
