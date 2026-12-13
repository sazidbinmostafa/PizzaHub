"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, Pizza } from "lucide-react";

export default function CTASection() {
    return (
        <section className="px-5 py-20 md:px-8">
            <div className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#241914] px-6 py-16 text-center text-white md:px-12">
                <Pizza className="mx-auto mb-5 size-12 text-[#F4A340]" />

                <h2 className="text-3xl font-bold md:text-4xl">
                    Ready for Your Next Slice?
                </h2>

                <p className="mx-auto mt-4 max-w-xl leading-7 text-white/70">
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
                    className="mx-auto max-w-7xl overflow-hidden rounded-3xl bg-[#241914] px-6 py-6 text-center text-white md:px-12"
                >

                    <Link
                        href="/menu"
                        className="mt-8 inline-flex h-11 items-center justify-center gap-2 rounded-md bg-[#B93825] px-8 text-sm font-medium text-white transition-colors hover:bg-[#982e1e]"
                    >
                        Order Your Pizza
                        <ArrowRight className="size-4" />
                    </Link>
                </motion.div>
            </div>
        </section>
    );
}
