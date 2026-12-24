import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChefHat, Eye, EyeOff, Lock, Mail, ShieldCheck, Store } from "lucide-react";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import { extractApiError } from "../../services/api";
import { validateEmail } from "../../utils/formatters";
import BrandLogo from "../../components/common/BrandLogo";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";

const OwnerLogin = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login } = useAuth();
    const { showToast } = useToast();

    const [form, setForm] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
        if (apiError) setApiError("");
    };

    const validate = () => {
        const next = {};
        if (!form.email.trim()) {
            next.email = "Email is required.";
        } else if (!validateEmail(form.email)) {
            next.email = "Please enter a valid email address.";
        }
        if (!form.password) {
            next.password = "Password is required.";
        }
        setErrors(next);
        return Object.keys(next).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validate()) return;

        setSubmitting(true);
        setApiError("");
        try {
            await login(
                {
                    email: form.email.trim().toLowerCase(),
                    password: form.password,
                },
                { allowedRoles: ["restaurantOwner"] }
            );
            showToast("Welcome back to QuickBite Partner Dashboard!", "success");
            const redirectTo = location.state?.from || "/owner";
            navigate(redirectTo, { replace: true });
        } catch (err) {
            const msg = extractApiError(
                err,
                "Unable to sign in. Please verify your partner credentials."
            );
            setApiError(msg);
            showToast(msg, "error");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8F8F8] flex flex-col justify-center px-4 py-10">
            <div className="mx-auto grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[#EEEEEE] bg-white shadow-xl lg:grid-cols-2">
                {/* Left Brand Panel */}
                <div className="flex flex-col justify-between bg-[#171717] p-8 text-white sm:p-10">
                    <div>
                        <BrandLogo size="md" dark showTagline />
                        <div className="mt-8 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold text-[#FF7A1A]">
                            <Store className="h-3.5 w-3.5" />
                            Restaurant Partner Portal
                        </div>
                        <h1 className="mt-4 text-2xl font-extrabold leading-tight sm:text-3xl">
                            Manage your kitchen, menu & live orders in one place.
                        </h1>
                        <p className="mt-3 text-sm leading-relaxed text-white/70">
                            Built for restaurant owners on QuickBite to confirm incoming orders,
                            update menu availability, and track real order revenue.
                        </p>
                    </div>

                    <div className="mt-8 space-y-3 border-t border-white/10 pt-6 text-xs text-white/75">
                        <div className="flex items-center gap-2.5">
                            <ChefHat className="h-4 w-4 shrink-0 text-[#FF7A1A]" />
                            <span>Real-time menu & category management per restaurant</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                            <ShieldCheck className="h-4 w-4 shrink-0 text-[#FF7A1A]" />
                            <span>Protected role-based access for restaurant owners</span>
                        </div>
                    </div>
                </div>

                {/* Right Sign-In Form */}
                <div className="p-8 sm:p-10">
                    <h2 className="text-2xl font-extrabold text-[#171717]">
                        Partner Sign In
                    </h2>
                    <p className="mt-1 text-sm text-[#737373]">
                        Sign in with your Restaurant Owner account credentials.
                    </p>

                    {apiError && (
                        <div
                            role="alert"
                            className="mt-5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-[#DC3545]"
                        >
                            {apiError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                        <Input
                            label="Email Address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="owner@restaurant.com"
                            value={form.email}
                            onChange={handleChange("email")}
                            error={errors.email}
                            icon={Mail}
                            required
                        />

                        <Input
                            label="Password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            value={form.password}
                            onChange={handleChange("password")}
                            error={errors.password}
                            icon={Lock}
                            required
                            rightElement={
                                <button
                                    type="button"
                                    onClick={() => setShowPassword((p) => !p)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                    className="text-[#737373] hover:text-[#171717] cursor-pointer"
                                >
                                    {showPassword ? (
                                        <EyeOff className="h-4 w-4" />
                                    ) : (
                                        <Eye className="h-4 w-4" />
                                    )}
                                </button>
                            }
                        />

                        <Button
                            type="submit"
                            fullWidth
                            size="lg"
                            loading={submitting}
                            className="mt-2"
                        >
                            Sign In to Dashboard
                        </Button>
                    </form>

                    <div className="mt-6 rounded-2xl border border-[#EEEEEE] bg-[#F8F8F8] p-3.5 text-xs text-[#737373]">
                        Restaurant partner accounts are provisioned by QuickBite administrators.
                        Looking to order food?{" "}
                        <Link
                            to="/login"
                            className="font-bold text-[#F45A00] hover:underline"
                        >
                            Customer Sign In →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OwnerLogin;
