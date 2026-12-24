import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, Mail, Phone, Lock, Eye, EyeOff } from "lucide-react";
import DeliveryIllustration from "../../components/common/DeliveryIllustration";
import BrandLogo from "../../components/common/BrandLogo";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import useAuth from "../../hooks/useAuth";
import useToast from "../../hooks/useToast";
import {
    validateEmail,
    validatePhone,
    validateStrongPassword,
} from "../../utils/formatters";

const Register = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const { showToast } = useToast();

    const [form, setForm] = useState({
        name: "",
        email: "",
        phoneNumber: "",
        password: "",
        confirmPassword: "",
        termsAccepted: true,
    });
    const [showPassword, setShowPassword] = useState(false);
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleChange = (field) => (e) => {
        const value =
            e.target.type === "checkbox" ? e.target.checked : e.target.value;
        setForm((prev) => ({ ...prev, [field]: value }));
        if (errors[field]) setErrors((prev) => ({ ...prev, [field]: "" }));
        if (apiError) setApiError("");
    };

    const validate = () => {
        const next = {};
        const trimmedName = form.name.trim();
        if (trimmedName.length < 2 || trimmedName.length > 80) {
            next.name = "Full name must be 2 to 80 characters.";
        }
        if (!validateEmail(form.email)) {
            next.email = "Please provide a valid email address.";
        }
        if (!validatePhone(form.phoneNumber)) {
            next.phoneNumber =
                "Enter a valid 10-digit Indian mobile number (e.g. 9876543210) or E.164 number.";
        }
        if (!validateStrongPassword(form.password)) {
            next.password =
                "8–72 chars with no spaces, including uppercase, lowercase, number, and special character.";
        }
        if (form.confirmPassword !== form.password) {
            next.confirmPassword = "Passwords do not match.";
        }
        if (!form.termsAccepted) {
            next.termsAccepted = "Please accept the terms to continue.";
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
            await register({
                name: form.name.trim(),
                email: form.email.trim().toLowerCase(),
                phoneNumber: form.phoneNumber.trim(),
                password: form.password,
            });
            showToast("Account created! Please sign in to continue.");
            navigate("/login", { replace: true });
        } catch (err) {
            setApiError(err.message || "Registration failed.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col items-center justify-center bg-[#FFF4EA] px-4 py-8">
            <div className="mb-4 md:hidden">
                <BrandLogo size="sm" />
            </div>

            <div className="qb-card qb-animate-fade-up grid w-full max-w-4xl overflow-hidden rounded-[2rem] md:grid-cols-5">
                <div className="flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF4EA] to-[#FFE2C8] px-6 py-8 text-center md:col-span-2">
                    <div className="hidden md:block mb-4">
                        <BrandLogo size="md" stacked />
                    </div>
                    <DeliveryIllustration className="h-32 w-52 sm:h-40 sm:w-60" />
                    <p className="mt-4 hidden text-xs font-medium text-[#737373] md:block">
                        Join QuickBite to discover approved local kitchens and order fresh meals fast.
                    </p>
                </div>

                <div className="bg-white p-6 sm:p-8 md:col-span-3">
                    <div className="mb-5">
                        <h1 className="text-2xl font-extrabold text-[#171717]">
                            Create Account
                        </h1>
                        <p className="mt-1 text-sm text-[#737373]">
                            Sign up as a QuickBite customer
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

                    <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
                        <Input
                            label="Full Name"
                            name="name"
                            placeholder="Aarav Sharma"
                            icon={User}
                            value={form.name}
                            onChange={handleChange("name")}
                            error={errors.name}
                            required
                        />

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <Input
                                label="Email Address"
                                name="email"
                                type="email"
                                placeholder="you@example.com"
                                icon={Mail}
                                value={form.email}
                                onChange={handleChange("email")}
                                error={errors.email}
                                required
                            />
                            <Input
                                label="Phone Number"
                                name="phoneNumber"
                                placeholder="9876543210"
                                icon={Phone}
                                value={form.phoneNumber}
                                onChange={handleChange("phoneNumber")}
                                error={errors.phoneNumber}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                            <Input
                                label="Password"
                                name="password"
                                type={showPassword ? "text" : "password"}
                                placeholder="Strong password"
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
                            <Input
                                label="Confirm Password"
                                name="confirmPassword"
                                type={showPassword ? "text" : "password"}
                                placeholder="Repeat password"
                                icon={Lock}
                                value={form.confirmPassword}
                                onChange={handleChange("confirmPassword")}
                                error={errors.confirmPassword}
                                required
                            />
                        </div>

                        <div>
                            <label className="flex items-center gap-2 text-xs text-[#737373] cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={form.termsAccepted}
                                    onChange={handleChange("termsAccepted")}
                                    className="h-4 w-4 accent-[#F45A00] rounded"
                                />
                                I agree to QuickBite&apos;s customer terms and privacy policy.
                            </label>
                            {errors.termsAccepted && (
                                <p className="mt-1 text-xs font-medium text-[#DC3545]">
                                    {errors.termsAccepted}
                                </p>
                            )}
                        </div>

                        <Button
                            type="submit"
                            fullWidth
                            size="lg"
                            loading={submitting}
                            className="mt-1"
                        >
                            Create Customer Account
                        </Button>
                    </form>

                    <div className="mt-5 border-t border-[#F0E5DC] pt-4 text-center text-sm text-[#737373]">
                        Already have an account?{" "}
                        <Link
                            to="/login"
                            className="font-bold text-[#F45A00] hover:underline"
                        >
                            Sign In
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Register;
