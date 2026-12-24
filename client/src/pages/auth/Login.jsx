import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff } from "lucide-react";
import DeliveryIllustration from "../../components/common/DeliveryIllustration";
import BrandLogo from "../../components/common/BrandLogo";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import { extractApiError } from "../../services/api";
import { validateEmail } from "../../utils/formatters";

const Login = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { login, logout } = useAuth();
    const { showToast } = useToast();

    const [form, setForm] = useState({ email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const redirectPath = location.state?.from?.pathname || "/";

    const handleChange = (field) => (e) => {
        setForm((prev) => ({ ...prev, [field]: e.target.value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
        if (apiError) setApiError("");
    };

    const validate = () => {
        const next = {};
        if (!validateEmail(form.email)) {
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
            const data = await login({
                email: form.email.trim().toLowerCase(),
                password: form.password,
            });

            if (data?.user?.role !== "customer") {
                logout();
                setApiError(
                    "This portal is for QuickBite customers only. Owner/Admin accounts cannot sign in here."
                );
                return;
            }

            showToast(`Welcome back, ${data.user.name.split(" ")[0]}!`);
            navigate(redirectPath, { replace: true });
        } catch (err) {
            setApiError(extractApiError(err, "Invalid email or password."));
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF4EA] px-4 py-8">
            <div className="mb-5 md:hidden">
                <BrandLogo size="sm" />
            </div>

            <div className="qb-card qb-animate-fade-up grid w-full max-w-4xl overflow-hidden rounded-[2rem] md:grid-cols-2">
                {/* Left / Top Brand Illustration Panel */}
                <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF4EA] to-[#FFE2C8] px-6 py-8 text-center">
                    <div className="hidden md:block mb-4">
                        <BrandLogo size="md" stacked />
                    </div>
                    <DeliveryIllustration className="h-36 w-56 sm:h-44 sm:w-64" />
                    <p
                        className="mt-4 hidden text-2xl text-[#171717] md:block"
                        style={{ fontFamily: "var(--font-script)" }}
                    >
                        Delicious Food, Delivered Happiness
                    </p>
                </div>

                {/* Right / Bottom Form Panel */}
                <div className="flex flex-col justify-center bg-white p-6 sm:p-9">
                    <div className="mb-6">
                        <h1 className="text-2xl font-extrabold text-[#171717]">
                            Welcome Back! 👋
                        </h1>
                        <p className="mt-1 text-sm text-[#737373]">
                            Sign in to continue ordering your favorites
                        </p>
                    </div>

                    {apiError && (
                        <div
                            role="alert"
                            className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-[#DC3545]"
                        >
                            {apiError}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                        <Input
                            label="Email Address"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@example.com"
                            icon={Mail}
                            value={form.email}
                            onChange={handleChange("email")}
                            error={errors.email}
                            required
                        />

                        <Input
                            label="Password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Enter your password"
                            icon={Lock}
                            value={form.password}
                            onChange={handleChange("password")}
                            error={errors.password}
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
                            Sign In
                        </Button>
                    </form>

                    <div className="mt-6 border-t border-[#F0E5DC] pt-5 text-center text-sm text-[#737373]">
                        Don&apos;t have an account?{" "}
                        <Link
                            to="/register"
                            className="font-bold text-[#F45A00] hover:underline"
                        >
                            Sign Up
                        </Link>
                    </div>

                    <div className="mt-2 flex flex-col gap-1.5 text-center">
                        <Link
                            to="/"
                            className="text-xs font-semibold text-[#737373] hover:text-[#F45A00]"
                        >
                            Browse restaurants as guest →
                        </Link>
                        <Link
                            to="/owner/login"
                            className="text-xs font-bold text-[#171717] hover:text-[#F45A00]"
                        >
                            Restaurant Partner? Sign In to Dashboard →
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
