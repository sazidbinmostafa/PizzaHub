
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

import {
    ArrowRight,
    Eye,
    EyeOff,
    Pizza,
    Store,
    Check,
    X,
    Sparkles,
    ShieldCheck,
} from "lucide-react";

import AuthHero from "@/components/shared/AuthHero";
import { SiGoogle } from "@icons-pack/react-simple-icons";
import { GoogleIcon } from "@/lib/icons";

type AccountRole = "customer" | "vendor";

const containerVariants = {
    hidden: {},
    visible: {
        transition: {
            staggerChildren: 0.09,
        },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 22 },
    visible: {
        opacity: 1,
        y: 0,
        transition: {
            duration: 0.55,
            ease: [0.22, 1, 0.36, 1] as const,
        },
    },
};

export default function RegisterPage() {
    const [role, setRole] = useState<AccountRole>("customer");

    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    // Password validation rules
    const passwordRules = [
        {
            label: "One uppercase letter",
            valid: /[A-Z]/.test(password),
        },
        {
            label: "One lowercase letter",
            valid: /[a-z]/.test(password),
        },
        {
            label: "One number",
            valid: /[0-9]/.test(password),
        },
        {
            label: "At least 8 characters",
            valid: password.length >= 8,
        },
    ];

    const isPasswordValid = passwordRules.every(
        (rule) => rule.valid
    );

    const passwordsMatch =
        confirmPassword.length > 0 &&
        password === confirmPassword;

    // Registration handler
    const handleRegister = async (
        event: FormEvent<HTMLFormElement>
    ) => {
        event.preventDefault();
        setError("");

        const formData = new FormData(event.currentTarget);

        const name = formData.get("name") as string;
        const email = formData.get("email") as string;

        if (!name.trim() || !email.trim()) {
            setError("Please fill in all required fields.");
            return;
        }

        if (!isPasswordValid) {
            setError("Please meet all password requirements.");
            return;
        }

        if (!passwordsMatch) {
            setError("Passwords do not match. Please try again.");
            return;
        }

        setLoading(true);

        try {
            // Connect Better Auth registration here.
            console.log({
                name,
                email,
                password,
                role,
            });

            setError("Registration API is not connected yet.");
        } finally {
            setLoading(false);
        }
    };

    // Google registration handler
    const handleGoogleRegister = () => {
        // Connect Better Auth Google OAuth here.
        console.log("Google registration will be connected.");
    };

    const inputClasses =
        "h-12 w-full rounded-xl border border-input bg-background px-4 text-sm text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/10";

    const roleButtonClasses =
        "relative flex min-h-28 flex-col items-center justify-center gap-2 rounded-2xl border p-4 text-center transition-all duration-300 hover:-translate-y-1";

    return (
        <main className="min-h-screen overflow-hidden bg-background text-foreground">

            <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">

                {/* LEFT: DRAMATIC HERO SECTION */}

                <AuthHero
                    title="Good Food. Great Mood."
                    highlight="One Pizza Away."
                    description="Discover extraordinary pizzerias, satisfy your cravings, and make every slice an unforgettable experience."
                    features={[
                        "Freshly Made",
                        "Local Pizzerias",
                        "Made With Love",
                    ]}
                />

                {/* RIGHT: REGISTRATION FORM */}

                <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-5 py-12 sm:px-10 lg:px-12">

                    {/* Background decorations */}

                    <div className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-primary/15 blur-3xl" />

                    <div className="pointer-events-none absolute -bottom-32 -left-32 size-80 rounded-full bg-accent/15 blur-3xl" />

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="relative z-10 w-full max-w-xl"
                    >

                        {/* Registration Card */}

                        <div className="relative overflow-hidden rounded-3xl border border-border bg-card/90 p-6 shadow-2xl shadow-primary/10 backdrop-blur-xl sm:p-8">

                            {/* Decorative top border */}

                            <div className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-primary via-accent to-primary" />

                            {/* Mobile logo */}

                            <motion.div variants={itemVariants}>
                                <Link
                                    href="/"
                                    className="mb-8 inline-flex items-center gap-2 lg:hidden"
                                >
                                    <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                                        <Pizza size={24} />
                                    </div>

                                    <span className="text-2xl font-black tracking-tight text-foreground">
                                        Pizza<span className="text-primary">Hub</span>
                                    </span>
                                </Link>
                            </motion.div>

                            {/* Heading */}

                            <motion.div
                                variants={itemVariants}
                                className="mb-8"
                            >
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold tracking-wide text-primary">
                                    <Sparkles size={14} />
                                    YOUR FOOD JOURNEY STARTS HERE
                                </div>

                                <h1 className="font-serif text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
                                    Create Your{" "}
                                    <span className="text-primary">
                                        Account.
                                    </span>
                                </h1>

                                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                    Join the PizzaHub family and get ready
                                    for something delicious.
                                </p>
                            </motion.div>

                            {/* Registration Form */}

                            <form
                                onSubmit={handleRegister}
                                className="space-y-5"
                            >

                                {/* Full Name */}

                                <motion.div
                                    variants={itemVariants}
                                    className="space-y-2"
                                >
                                    <label
                                        htmlFor="name"
                                        className="text-sm font-bold text-foreground"
                                    >
                                        Full Name
                                    </label>

                                    <input
                                        id="name"
                                        name="name"
                                        type="text"
                                        placeholder="Your full name"
                                        required
                                        autoComplete="name"
                                        className={inputClasses}
                                    />
                                </motion.div>

                                {/* Email */}

                                <motion.div
                                    variants={itemVariants}
                                    className="space-y-2"
                                >
                                    <label
                                        htmlFor="email"
                                        className="text-sm font-bold text-foreground"
                                    >
                                        Email Address
                                    </label>

                                    <input
                                        id="email"
                                        name="email"
                                        type="email"
                                        placeholder="Your Email Address"
                                        required
                                        autoComplete="email"
                                        className={inputClasses}
                                    />
                                </motion.div>

                                {/* Password */}

                                <motion.div
                                    variants={itemVariants}
                                    className="space-y-2"
                                >
                                    <label
                                        htmlFor="password"
                                        className="text-sm font-bold text-foreground"
                                    >
                                        Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Create a strong password"
                                            value={password}
                                            onChange={(e) => {
                                                setPassword(e.target.value);
                                                setError("");
                                            }}
                                            required
                                            autoComplete="new-password"
                                            className={`${inputClasses} pr-12`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary"
                                            aria-label={showPassword ? "Hide password" : "Show password"}
                                        >
                                            {showPassword ? (
                                                <EyeOff size={19} />
                                            ) : (
                                                <Eye size={19} />
                                            )}
                                        </button>
                                    </div>

                                    {/* Password Requirements */}

                                    <div className="rounded-xl border border-border bg-secondary/50 p-3.5 shadow-sm">
                                        <p className="mb-3 text-xs font-bold tracking-wide text-muted-foreground">
                                            PASSWORD REQUIREMENTS
                                        </p>

                                        <div className="grid grid-cols-2 gap-x-3 gap-y-3">
                                            {passwordRules.map((rule) => (
                                                <motion.div
                                                    key={rule.label}
                                                    layout
                                                    className={`flex items-center gap-2 text-xs font-medium transition-colors ${
                                                        rule.valid
                                                            ? "text-green-600 dark:text-green-400"
                                                            : "text-muted-foreground"
                                                    }`}
                                                >
                                                    <AnimatePresence mode="wait">
                                                        <motion.span
                                                            key={String(rule.valid)}
                                                            initial={{
                                                                scale: 0,
                                                                rotate: -45,
                                                            }}
                                                            animate={{
                                                                scale: 1,
                                                                rotate: 0,
                                                            }}
                                                            exit={{
                                                                scale: 0,
                                                            }}
                                                            transition={{
                                                                duration: 0.2,
                                                            }}
                                                        >
                                                            {rule.valid ? (
                                                                <Check size={14} />
                                                            ) : (
                                                                <X size={14} />
                                                            )}
                                                        </motion.span>
                                                    </AnimatePresence>

                                                    {rule.label}
                                                </motion.div>
                                            ))}
                                        </div>
                                    </div>
                                </motion.div>

                                {/* Confirm Password */}

                                <motion.div
                                    variants={itemVariants}
                                    className="space-y-2"
                                >
                                    <label
                                        htmlFor="confirmPassword"
                                        className="text-sm font-bold text-foreground"
                                    >
                                        Confirm Password
                                    </label>

                                    <div className="relative">
                                        <input
                                            id="confirmPassword"
                                            name="confirmPassword"
                                            type={showConfirmPassword ? "text" : "password"}
                                            placeholder="Enter your password again"
                                            value={confirmPassword}
                                            onChange={(e) => {
                                                setConfirmPassword(e.target.value);
                                                setError("");
                                            }}
                                            required
                                            autoComplete="new-password"
                                            className={`${inputClasses} pr-12 ${
                                                confirmPassword.length === 0
                                                    ? ""
                                                    : passwordsMatch
                                                        ? "border-green-500 focus:border-green-500 focus:ring-green-500/10"
                                                        : "border-destructive/60 focus:border-destructive focus:ring-destructive/10"
                                            }`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() =>
                                                setShowConfirmPassword(!showConfirmPassword)
                                            }
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary"
                                            aria-label={
                                                showConfirmPassword
                                                    ? "Hide confirm password"
                                                    : "Show confirm password"
                                            }
                                        >
                                            {showConfirmPassword ? (
                                                <EyeOff size={19} />
                                            ) : (
                                                <Eye size={19} />
                                            )}
                                        </button>
                                    </div>

                                    {/* Password matching feedback */}

                                    <AnimatePresence mode="wait">
                                        {confirmPassword.length > 0 && (
                                            <motion.div
                                                key={passwordsMatch ? "match" : "mismatch"}
                                                initial={{
                                                    opacity: 0,
                                                    y: -5,
                                                }}
                                                animate={{
                                                    opacity: 1,
                                                    y: 0,
                                                }}
                                                exit={{
                                                    opacity: 0,
                                                    y: -5,
                                                }}
                                                className={`flex items-center gap-2 text-xs font-medium ${
                                                    passwordsMatch
                                                        ? "text-green-600 dark:text-green-400"
                                                        : "text-destructive"
                                                }`}
                                            >
                                                {passwordsMatch ? (
                                                    <>
                                                        <Check size={14} />
                                                        Passwords match!
                                                    </>
                                                ) : (
                                                    <>
                                                        <X size={14} />
                                                        Passwords do not match.
                                                    </>
                                                )}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>

                                {/* Account Role */}

                                <motion.div
                                    variants={itemVariants}
                                    className="space-y-3"
                                >
                                    <label className="text-sm font-bold text-foreground">
                                        What brings you to PizzaHub?
                                    </label>

                                    <div className="mt-2 grid grid-cols-2 gap-3">

                                        {/* Customer */}

                                        <button
                                            type="button"
                                            onClick={() => setRole("customer")}
                                            aria-pressed={role === "customer"}
                                            className={`${roleButtonClasses} ${
                                                role === "customer"
                                                    ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                                                    : "border-border bg-secondary/50 text-secondary-foreground hover:border-primary/50"
                                            }`}
                                        >
                                            {role === "customer" && (
                                                <motion.div
                                                    layoutId="role-indicator"
                                                    className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                                >
                                                    <Check size={12} />
                                                </motion.div>
                                            )}

                                            <Pizza size={27} />

                                            <span className="text-sm font-bold">
                                                Pizza Lover
                                            </span>

                                            <span className="text-xs opacity-70">
                                                Customer
                                            </span>
                                        </button>

                                        {/* Vendor */}

                                        <button
                                            type="button"
                                            onClick={() => setRole("vendor")}
                                            aria-pressed={role === "vendor"}
                                            className={`${roleButtonClasses} ${
                                                role === "vendor"
                                                    ? "border-primary bg-primary/10 text-primary ring-2 ring-primary/20"
                                                    : "border-border bg-secondary/50 text-secondary-foreground hover:border-primary/50"
                                            }`}
                                        >
                                            {role === "vendor" && (
                                                <motion.div
                                                    layoutId="role-indicator"
                                                    className="absolute right-3 top-3 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground"
                                                >
                                                    <Check size={12} />
                                                </motion.div>
                                            )}

                                            <Store size={27} />

                                            <span className="text-sm font-bold">
                                                Pizzeria Owner
                                            </span>

                                            <span className="text-xs opacity-70">
                                                Vendor
                                            </span>
                                        </button>
                                    </div>
                                </motion.div>

                                {/* Error Message */}

                                <AnimatePresence>
                                    {error && (
                                        <motion.p
                                            initial={{
                                                opacity: 0,
                                                height: 0,
                                                y: -8,
                                            }}
                                            animate={{
                                                opacity: 1,
                                                height: "auto",
                                                y: 0,
                                            }}
                                            exit={{
                                                opacity: 0,
                                                height: 0,
                                                y: -8,
                                            }}
                                            role="alert"
                                            className="overflow-hidden rounded-xl border border-destructive/20 bg-destructive/10 p-3 text-sm font-medium text-destructive"
                                        >
                                            {error}
                                        </motion.p>
                                    )}
                                </AnimatePresence>

                                {/* Submit */}

                                <motion.div variants={itemVariants}>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                                    >
                                        {loading
                                            ? "Creating Account..."
                                            : "Create My Account"}

                                        {!loading && (
                                            <ArrowRight
                                                size={18}
                                                className="transition-transform duration-300 group-hover:translate-x-1"
                                            />
                                        )}
                                    </button>
                                </motion.div>

                                {/* Divider */}

                                <motion.div
                                    variants={itemVariants}
                                    className="flex items-center gap-4"
                                >
                                    <div className="h-px flex-1 bg-border" />

                                    <span className="text-xs font-bold tracking-widest text-muted-foreground">
                                        OR
                                    </span>

                                    <div className="h-px flex-1 bg-border" />
                                </motion.div>

                                {/* Google */}

                                <motion.div variants={itemVariants}>
                                    <button
                                        type="button"
                                        onClick={handleGoogleRegister}
                                        className="flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background text-sm font-bold text-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary hover:shadow-md"
                                    >
                                        <GoogleIcon className="size-5"/>
                                        Continue with Google
                                    </button>
                                </motion.div>

                                {/* Login Link */}

                                <motion.p
                                    variants={itemVariants}
                                    className="pt-2 text-center text-sm text-muted-foreground"
                                >
                                    Already have an account?{" "}

                                    <Link
                                        href="/login"
                                        className="font-bold text-primary transition-colors hover:text-primary/80 hover:underline"
                                    >
                                        Sign in
                                    </Link>
                                </motion.p>

                                {/* Security */}

                                <motion.div
                                    variants={itemVariants}
                                    className="flex items-center justify-center gap-2 border-t border-border pt-5 text-xs font-medium text-muted-foreground"
                                >
                                    <ShieldCheck size={15} />
                                    Your information is safe with us.
                                </motion.div>

                            </form>
                        </div>
                    </motion.div>
                </section>
            </div>
        </main>
    );
}
