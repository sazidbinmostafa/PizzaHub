
"use client";

import { motion } from "motion/react";
import { Pizza } from "lucide-react";

export default function Loading() {
    return (
        <div className="fixed inset-0 z-9999 flex min-h-screen flex-col items-center justify-center bg-background">

            {/* Background Decoration */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute -left-32 -top-32 size-80 rounded-full bg-primary/5 blur-3xl" />
                <div className="absolute -bottom-32 -right-32 size-80 rounded-full bg-orange-500/5 blur-3xl" />
            </div>

            <div className="relative flex flex-col items-center">

                {/* Animated Logo */}
                <motion.div
                    animate={{ rotate: 360 }}
                    transition={{
                        duration: 3,
                        repeat: Infinity,
                        ease: "linear",
                    }}
                    className="flex size-20 items-center justify-center rounded-3xl bg-primary shadow-xl shadow-primary/20"
                >
                    <Pizza className="size-11 text-primary-foreground" />
                </motion.div>

                {/* Brand */}
                <motion.h1
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="mt-7 text-3xl font-black tracking-tight"
                >
                    Pizza<span className="text-primary">Hub</span>
                </motion.h1>

                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="mt-2 text-sm text-muted-foreground"
                >
                    Preparing something delicious...
                </motion.p>

                {/* Loading Indicator */}
                <div className="mt-9 flex items-center gap-2">
                    {[0, 1, 2].map((item) => (
                        <motion.span
                            key={item}
                            animate={{
                                y: [0, -8, 0],
                                opacity: [0.4, 1, 0.4],
                            }}
                            transition={{
                                duration: 0.8,
                                repeat: Infinity,
                                delay: item * 0.15,
                                ease: "easeInOut",
                            }}
                            className="size-2.5 rounded-full bg-primary"
                        />
                    ))}
                </div>

                <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/60">
                    Good food is on its way
                </p>
            </div>
        </div>
    );
}
