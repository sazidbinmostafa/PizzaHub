
"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
    Pizza,
    Sparkles,
    Star,
    Flame,
    ChefHat,
} from "lucide-react";

interface AuthHeroProps {
    title: string;
    highlight: string;
    description: string;
    features?: string[];
}

export default function AuthHero({
    title,
    highlight,
    description,
    features = [
        "Freshly Made",
        "Local Pizzerias",
        "Made With Love",
    ],
}: AuthHeroProps) {
    return (
        <section className="relative hidden min-h-screen overflow-hidden bg-[#A9271D] lg:flex lg:items-center lg:justify-center">

            {/* Background gradients */}

            <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-primary/20 blur-[100px]" />

            <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-accent/20 blur-[100px]" />

            {/* Decorative circles */}

            <motion.div
                animate={{
                    scale: [1, 1.15, 1],
                    opacity: [0.12, 0.23, 0.12],
                }}
                transition={{
                    duration: 7,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute -left-40 top-10 size-[500px] rounded-full border border-white/20"
            />

            <motion.div
                animate={{
                    scale: [1, 1.2, 1],
                    rotate: [0, 45, 90],
                }}
                transition={{
                    duration: 18,
                    repeat: Infinity,
                    ease: "linear",
                }}
                className="absolute -right-40 -bottom-40 size-[600px] rounded-full border border-white/15"
            />

            <div className="absolute left-10 top-10 size-32 rounded-full bg-orange-300/20 blur-3xl" />

            <div className="absolute bottom-10 right-10 size-48 rounded-full bg-yellow-300/20 blur-3xl" />

            {/* Floating decorations */}

            <motion.div
                animate={{
                    y: [0, -18, 0],
                    rotate: [0, 12, 0],
                }}
                transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute left-[12%] top-[17%] text-white/70"
            >
                <Sparkles size={35} />
            </motion.div>

            <motion.div
                animate={{
                    y: [0, 20, 0],
                    rotate: [0, -15, 0],
                }}
                transition={{
                    duration: 6,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute right-[13%] top-[24%] text-yellow-200/80"
            >
                <Star size={30} />
            </motion.div>

            <motion.div
                animate={{
                    y: [0, -14, 0],
                    rotate: [0, 20, 0],
                }}
                transition={{
                    duration: 4.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
                className="absolute bottom-[18%] left-[15%] text-orange-200/70"
            >
                <Flame size={36} />
            </motion.div>

            {/* Hero content */}

            <motion.div
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                    duration: 0.9,
                    ease: "easeOut",
                }}
                className="relative z-10 mx-auto max-w-xl px-12 text-center text-white"
            >

                {/* Brand */}

                <Link
                    href="/"
                    className="mb-12 inline-flex items-center gap-2"
                >
                    <div className="flex size-11 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md">
                        <Pizza className="size-7" />
                    </div>

                    <span className="text-2xl font-black tracking-tight">
                        Pizza<span className="text-yellow-300">Hub</span>
                    </span>
                </Link>

                {/* Floating pizza */}

                <motion.div
                    animate={{
                        y: [0, -17, 0],
                        rotate: [-3, 3, -3],
                    }}
                    transition={{
                        duration: 5,
                        repeat: Infinity,
                        ease: "easeInOut",
                    }}
                    className="relative mx-auto mb-10 flex size-64 items-center justify-center sm:size-72"
                >
                    <div className="absolute inset-0 rounded-full bg-yellow-300/20 blur-3xl" />

                    <div className="relative flex size-56 items-center justify-center rounded-full border border-white/20 bg-white/10 text-[130px] shadow-2xl shadow-black/20 backdrop-blur-sm sm:size-64 sm:text-[150px]">
                        🍕
                    </div>

                    <motion.div
                        animate={{ rotate: 360 }}
                        transition={{
                            duration: 18,
                            repeat: Infinity,
                            ease: "linear",
                        }}
                        className="absolute -right-2 top-5 flex size-14 items-center justify-center rounded-2xl bg-yellow-300 text-[#A9271D] shadow-xl"
                    >
                        <Flame size={28} />
                    </motion.div>

                    <motion.div
                        animate={{ rotate: [0, 12, 0] }}
                        transition={{
                            duration: 3,
                            repeat: Infinity,
                        }}
                        className="absolute -bottom-2 -left-4 flex size-14 items-center justify-center rounded-2xl bg-white text-[#C33425] shadow-xl"
                    >
                        <ChefHat size={28} />
                    </motion.div>
                </motion.div>

                {/* Dynamic heading */}

                <h2 className="font-serif text-5xl font-black leading-[1.15] tracking-tight xl:text-6xl">
                    {title}
                    <br />
                    <span className="text-yellow-300">
                        {highlight}
                    </span>
                </h2>

                {/* Dynamic description */}

                <p className="mx-auto mt-6 max-w-md text-base leading-8 text-white/75">
                    {description}
                </p>

                {/* Dynamic features */}

                <div className="mt-10 flex flex-wrap justify-center gap-3">
                    {features.map((feature, index) => (
                        <motion.span
                            key={feature}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                delay: 0.8 + index * 0.15,
                            }}
                            className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold backdrop-blur-md"
                        >
                            {feature}
                        </motion.span>
                    ))}
                </div>

                <p className="mt-16 text-xs font-medium tracking-widest text-white/50">
                    GOOD FOOD BRINGS PEOPLE TOGETHER.
                </p>

            </motion.div>

            {/* Bottom decoration */}

            <div className="absolute -bottom-20 -right-20 size-72 rounded-full bg-yellow-300/10 blur-2xl" />

        </section>
    );
}
