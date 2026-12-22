
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";

import {
    ArrowRight,
    Eye,
    EyeOff,
    Sparkles,
    ShieldCheck,
    LockKeyhole,
    Mail,
} from "lucide-react";

import AuthHero from "@/components/shared/AuthHero";
import { GoogleIcon } from "@/public/icons/icons";
import { authClient, signIn } from "@/lib/auth-client";
import { toast } from "sonner";
import { redirect, useRouter } from "next/navigation";
import Loading from "@/app/loading";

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

export default function LoginPage() {
    const { data: session, isPending: sessionLoading } = authClient.useSession();

    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const router = useRouter();

    // Check Session Exists\\
    if (sessionLoading) {
        return <Loading />
    }
    if(session?.user){
        return redirect("/")
    }

    const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError("");

        const form = event.currentTarget;
        const formData = new FormData(form);

        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        if (!email.trim() || !password.trim()) {
            setError("Please enter your email and password.");
            return;
        }

        setLoading(true);

        try {
            const { error } = await signIn.email({
                email: email,
                password: password,
                rememberMe: rememberMe,
            })
            if (error) {
                toast.error(error.message || "Login Failed!")
                return
            }
            toast.success("Login Successful!")
            form.reset()
            router.push("/")
            router.refresh()
        }
        catch (error) {
            console.log(error)
            toast.error("Something went wrong. Please try again.")
        }
        finally {
            setLoading(false);
        }
    };

    const handleGoogleLogin = async () => {
        try {
            await signIn.social({
                provider: "google",
                callbackURL: "/",
            });
        } catch {
            toast.error("Google login failed. Please try again.");
        }
    };

    const inputClasses =
        "h-12 w-full rounded-xl border border-input bg-background pl-11 pr-4 text-sm text-foreground outline-none transition-all duration-300 placeholder:text-muted-foreground/70 hover:border-primary/40 focus:border-primary focus:ring-4 focus:ring-primary/10";

    return (
        <main className="min-h-screen overflow-hidden bg-background text-foreground">

            <div className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">

                {/* LEFT: DRAMATIC HERO SECTION */}

                <AuthHero
                    title="Welcome Back."
                    highlight="Your Pizza Awaits."
                    description="Your favorite flavors are just a few clicks away. Sign in and let the delicious moments continue."
                    features={[
                        "Your Favorite Pizzas",
                        "Quick & Easy Ordering",
                        "Delicious Moments",
                    ]}
                />

                {/* RIGHT: SIGN IN FORM */}

                <section className="relative flex min-h-[130vh] items-center justify-center overflow-hidden bg-background px-5 py-12 sm:px-10 lg:px-12">

                    {/* Background decorations */}

                    <div className="pointer-events-none absolute -right-32 -top-32 size-80 rounded-full bg-primary/15 blur-3xl" />

                    <div className="pointer-events-none absolute -bottom-32 -left-32 size-80 rounded-full bg-accent/15 blur-3xl" />

                    <motion.div
                        variants={containerVariants}
                        initial="hidden"
                        animate="visible"
                        className="relative z-10 w-full max-w-xl"
                    >

                        {/* Sign In Card */}

                        <div className="relative overflow-hidden rounded-3xl border border-border bg-card/90 p-6 shadow-2xl shadow-primary/10 backdrop-blur-xl sm:p-8">

                            {/* Decorative top border */}

                            <div className="absolute inset-x-0 top-0 h-1.5 bg-linear-to-r from-primary via-accent to-primary" />

                            {/* Heading */}

                            <motion.div
                                variants={itemVariants}
                                className="mb-5"
                            >
                                <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold tracking-wide text-primary">
                                    <Sparkles size={14} />
                                    YOUR NEXT SLICE IS WAITING
                                </div>

                                <h1 className="font-serif text-3xl font-black leading-tight tracking-tight text-foreground sm:text-4xl">
                                    Welcome{" "}
                                    <span className="text-primary">
                                        Back!
                                    </span>
                                </h1>

                                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                                    Sign in to your PizzaHub account and
                                    pick up where the deliciousness left off.
                                </p>
                            </motion.div>

                            {/* Login Form */}

                            <form
                                onSubmit={handleLogin}
                                className="space-y-5"
                            >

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

                                    <div className="relative">
                                        <Mail
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                                        />

                                        <input
                                            id="email"
                                            name="email"
                                            type="email"
                                            placeholder="Your Email Address"
                                            required
                                            autoComplete="email"
                                            className={inputClasses}
                                        />
                                    </div>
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
                                        <LockKeyhole
                                            size={18}
                                            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
                                        />

                                        <input
                                            id="password"
                                            name="password"
                                            type={showPassword ? "text" : "password"}
                                            placeholder="Enter your password"
                                            required
                                            autoComplete="current-password"
                                            className={`${inputClasses} pr-12`}
                                        />

                                        <button
                                            type="button"
                                            onClick={() => setShowPassword(!showPassword)}
                                            className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-primary"
                                            aria-label={
                                                showPassword
                                                    ? "Hide password"
                                                    : "Show password"
                                            }
                                        >
                                            {showPassword ? (
                                                <EyeOff size={19} />
                                            ) : (
                                                <Eye size={19} />
                                            )}
                                        </button>
                                    </div>
                                </motion.div>

                                {/* Remember Me & Forgot Password */}

                                <motion.div
                                    variants={itemVariants}
                                    className="flex flex-wrap items-center justify-between gap-3"
                                >
                                    <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
                                        <input
                                            type="checkbox"
                                            checked={rememberMe}
                                            onChange={(e) =>
                                                setRememberMe(e.target.checked)
                                            }
                                            className="size-4 cursor-pointer rounded border-input accent-primary"
                                        />

                                        Remember me
                                    </label>

                                    <button className="text-sm font-bold text-primary transition-colors hover:text-primary/80 hover:underline">
                                        Forgot password?
                                    </button>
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

                                {/* Submit Button */}

                                <motion.div variants={itemVariants}>
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="group flex h-13 w-full items-center justify-center gap-3 rounded-xl bg-primary px-6 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/25 transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-xl hover:shadow-primary/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                                    >
                                        {loading
                                            ? "Signing In..."
                                            : "Sign In to PizzaHub"}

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
                                        OR CONTINUE WITH
                                    </span>

                                    <div className="h-px flex-1 bg-border" />
                                </motion.div>

                                {/* Google Sign In */}

                                <motion.div variants={itemVariants}>
                                    <button
                                        type="button"
                                        onClick={handleGoogleLogin}
                                        className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-border bg-background text-sm font-bold text-foreground shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-secondary hover:shadow-md"
                                    >
                                        <GoogleIcon className="size-5" />
                                        Continue with Google
                                    </button>
                                </motion.div>

                                {/* Register Link */}

                                <motion.p
                                    variants={itemVariants}
                                    className="pt-3 text-center text-sm text-muted-foreground"
                                >
                                    {"Don't"} have an account?{" "}

                                    <Link
                                        href="/register"
                                        className="font-bold text-primary transition-colors hover:text-primary/80 hover:underline"
                                    >
                                        Create an account
                                    </Link>
                                </motion.p>

                                {/* Security */}

                                <motion.div
                                    variants={itemVariants}
                                    className="flex items-center justify-center gap-2 border-t border-border pt-5 text-xs font-medium text-muted-foreground"
                                >
                                    <ShieldCheck size={15} />
                                    Your account is protected with us.
                                </motion.div>

                            </form>
                        </div>
                    </motion.div>
                </section>
            </div>
        </main>
    );
}
