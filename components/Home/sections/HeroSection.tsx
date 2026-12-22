
"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Pizza, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const headingWords = ["Discover", "Your"];

export default function HeroSection() {
  return (
    <section className="relative isolate overflow-hidden bg-primary text-white">
      {/* Background decoration - Flame Theme */}

      {/* Main orange glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
        className="pointer-events-none absolute -right-32 -top-32 size-125 rounded-full bg-primary/20 blur-[120px]"
      />

      {/* Golden ambient glow */}
      <motion.div
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 0.7, scale: 1 }}
        transition={{ duration: 2, delay: 0.3 }}
        className="pointer-events-none absolute -bottom-40 -left-32 size-125 rounded-full bg-accent/15 blur-[130px]"
      />

      {/* Rotating pizza watermark */}
      <motion.div
        animate={{ rotate: 360 }}
        transition={{
          duration: 45,
          repeat: Infinity,
          ease: "linear",
        }}
        className="pointer-events-none absolute -bottom-20 -left-20 text-primary/6"
      >
        <Pizza size={350} strokeWidth={1} />
      </motion.div>

      {/* Subtle center glow */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 2, delay: 0.5 }}
        className="pointer-events-none absolute left-1/2 top-1/2 size-100 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/6 blur-[110px]"
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 py-20 md:grid-cols-2 md:px-8 md:py-28">
        {/* Hero Content */}
        <div className="relative z-10 cursor-default">
          <motion.div
            initial={{ opacity: 0, y: 30, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
            transition={{ duration: 0.8 }}
          >
            <Badge className="mb-7 border border-orange-400/30 bg-orange-400/10 px-4 py-2 text-orange-300 hover:bg-orange-400/10">
              <Sparkles className="mr-2 size-4" />
              Your favorite pizza, delivered
            </Badge>
          </motion.div>

          <h1 className="max-w-xl text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl lg:text-7xl">
            {headingWords.map((word, index) => (
              <motion.span
                key={word}
                initial={{ opacity: 0, y: 80, rotateX: -70 }}
                animate={{ opacity: 1, y: 0, rotateX: 0 }}
                transition={{
                  duration: 0.8,
                  delay: 0.2 + index * 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="mr-3 inline-block"
              >
                {word}
              </motion.span>
            ))}

            <motion.span
              initial={{ opacity: 0, y: 80, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{
                duration: 0.9,
                delay: 0.65,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="block text-accent"
            >
              Perfect Slice.
            </motion.span>
          </h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.9 }}
            className="mt-7 max-w-lg text-base leading-8 text-white/70 md:text-lg"
          >
            Explore delicious pizzas from local restaurants.
            Find your favorite flavors, place your order, and
            enjoy every bite.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.1 }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/menu"
                className="inline-flex h-12 items-center justify-center rounded-lg px-8 font-semibold text-secondary shadow-lg shadow-red-950/30 transition-colors bg-accent backdrop-blur-xl"
              >
                Explore Menu
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/register"
                className="inline-flex h-12 items-center justify-center rounded-lg border border-white/30 px-8 font-semibold text-white transition-colors hover:bg-white/10"
              >
                Join PizzaHub
              </Link>
            </motion.div>
          </motion.div>
        </div>

        {/* Hero Image */}
        <div className="relative mx-auto w-full max-w-xl">
          <motion.div
            initial={{ opacity: 0, scale: 0.65, rotate: -15, x: 80 }}
            animate={{ opacity: 1, scale: 1, rotate: 0, x: 0 }}
            transition={{
              duration: 1.2,
              delay: 0.3,
              ease: [0.16, 1, 0.3, 1],
            }}
            className="relative z-10"
          >
            <motion.div
              animate={{ y: [0, -14, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              <Image
                src="/pizza.jpeg"
                alt="Freshly baked pizza"
                width={600}
                height={500}
                priority
                className="h-80 w-full rounded-3xl object-cover shadow-2xl shadow-black/40 md:h-114"
              />
            </motion.div>
          </motion.div>

          {/* Floating decorative element */}
          <motion.div
            initial={{ opacity: 0, scale: 0 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 1.2, duration: 0.6, type: "spring" }}
            className="absolute -right-5 -top-7 z-20 rounded-2xl border border-white/10 bg-white/10 p-4 shadow-xl backdrop-blur-xl md:-right-8"
          >
            <motion.div
              animate={{ rotate: [0, 12, -12, 0] }}
              transition={{ duration: 4, repeat: Infinity }}
            >
              <Pizza className="size-9 text-[#F4A340]" />
            </motion.div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 1.4, duration: 0.7 }}
            className="absolute -bottom-5 -left-5 z-20 rounded-2xl border border-white/10 bg-white/10 px-5 py-4 shadow-xl backdrop-blur-xl md:-left-8"
          >
            <p className="text-sm text-white/60">Made with love</p>
            <p className="mt-1 font-bold text-[#F4A340]">
              Fresh. Hot. Delicious.
            </p>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
