import { useNavigate } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import Button from "../../components/common/Button";
import BrandLogo from "../../components/common/BrandLogo";
import useAuth from "../../hooks/useAuth";

const AccessDenied = () => {
    const navigate = useNavigate();
    const { user, isCustomer, isOwner, isAdmin, logout } = useAuth();

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF4EA] px-4 py-10">
            <div className="mb-6">
                <BrandLogo size="sm" />
            </div>
            <div className="qb-card max-w-md rounded-3xl p-8 text-center">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-rose-50 text-[#DC3545]">
                    <ShieldAlert className="h-8 w-8" />
                </div>
                <h1 className="text-2xl font-extrabold text-[#171717]">
                    Access Restricted
                </h1>
                <p className="mt-2 text-sm text-[#737373]">
                    {user
                        ? `Your account role (${user.role}) does not have permission to access this portal.`
                        : "You do not have permission to access this page."}
                </p>
                <div className="mt-6 flex flex-col gap-3">
                    {isCustomer && (
                        <Button onClick={() => navigate("/", { replace: true })}>
                            Go to Customer Home
                        </Button>
                    )}
                    {isOwner && (
                        <Button onClick={() => navigate("/owner", { replace: true })}>
                            Go to Owner Dashboard
                        </Button>
                    )}
                    {isAdmin && (
                        <Button onClick={() => navigate("/admin", { replace: true })}>
                            Go to Admin Panel
                        </Button>
                    )}
                    {user && (
                        <Button
                            variant="danger"
                            onClick={() => {
                                logout();
                                navigate(
                                    isAdmin
                                        ? "/admin/login"
                                        : isOwner
                                        ? "/owner/login"
                                        : "/login",
                                    { replace: true }
                                );
                            }}
                        >
                            Sign Out & Switch Account
                        </Button>
                    )}
                    <Button variant="outline" onClick={() => navigate("/restaurants")}>
                        Browse Public Restaurants
                    </Button>
                </div>
            </div>
        </div>
    );
};

export default AccessDenied;
