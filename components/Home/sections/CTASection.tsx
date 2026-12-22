"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Pizza } from "lucide-react";

export default function CTASection() {
    return (
        <section className="px-5 py-20 md:px-8">
            <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-primary px-6 py-16 text-center text-white md:px-12">
                <Pizza className="mx-auto mb-5 size-12 text-accent" />

                <h2 className="text-3xl font-bold md:text-4xl cursor-default">
                    Ready for Your Next Slice?
                </h2>

                <p className="mx-auto mt-4 max-w-xl leading-7 text-white/70 cursor-default">
                    Find your favorite flavors, customize your toppings and enjoy every bite.
                </p>
                <motion.div
                    initial={{
                        opacity: 0,
                        scale: 0.85,
                        y: 60,
                        filter: "blur(12px)",
                    }}
                    whileInView={{
                        opacity: 1,
                        scale: 1,
                        y: 0,
                        filter: "blur(0px)",
                    }}
                    whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}
                    viewport={{ once: true, amount: 0.3 }}
                    transition={{
                        duration: 0.8,
                        ease: [0.22, 1, 0.36, 1],
                    }}
                    className="w-fit mx-auto my-5"
                >

                    <Link
                        href="/menu"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-8 text-sm font-semibold text-[#38251D] transition-colors hover:bg-accent"
                    >
                        Order Your Pizza
                        <ArrowRight className="size-4" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}
