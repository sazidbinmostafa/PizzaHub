import Link from "next/link";
import {
    Home,
    Pizza,
    Search,
} from "lucide-react";

export default function NotFound() {
    return (
        <main className="relative flex min-h-[75vh] items-center justify-center overflow-hidden bg-[#fffaf5] px-6 py-20 dark:bg-[#171311]">
            {/* Background Decorations */}
            <div className="pointer-events-none absolute -left-24 top-20 h-72 w-72 rounded-full bg-orange-200/30 blur-3xl dark:bg-orange-500/10" />
            <div className="pointer-events-none absolute -right-24 bottom-10 h-72 w-72 rounded-full bg-red-200/30 blur-3xl dark:bg-red-500/10" />

            <div className="relative mx-auto w-full max-w-2xl text-center">

                {/* Illustration */}
                <div className="relative mx-auto mb-8 flex h-52 w-52 items-center justify-center sm:h-64 sm:w-64">
                    <div className="absolute inset-0 rounded-full border-2 border-dashed border-orange-300/60 dark:border-orange-500/30" />

                    <div className="relative flex h-40 w-40 items-center justify-center rounded-full bg-orange-100 shadow-inner dark:bg-orange-950/40 sm:h-48 sm:w-48">
                        <Pizza
                            className="h-24 w-24 -rotate-12 text-[#e64b24] sm:h-28 sm:w-28"
                            strokeWidth={1.2}
                        />
                    </div>

                    <div className="absolute -right-1 top-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#e64b24] text-xl font-black text-white shadow-lg sm:-right-3 sm:h-20 sm:w-20 sm:text-2xl">
                        404
                    </div>

                    <div className="absolute bottom-3 left-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-orange-600 shadow-md dark:bg-neutral-800 dark:text-orange-400">
                        Oops!
                    </div>
                </div>

                {/* Content */}
                <div className="space-y-4">
                    <p className="text-sm font-bold uppercase tracking-[0.3em] text-[#e64b24]">
                        Lost in the kitchen?
                    </p>

                    <h1 className="text-4xl font-black tracking-tight text-[#291b16] dark:text-white sm:text-6xl">
                        This Page Is
                        <span className="block text-[#e64b24]">
                            Off the Menu!
                        </span>
                    </h1>

                    <p className="mx-auto max-w-md text-sm leading-7 text-neutral-600 dark:text-neutral-400 sm:text-base">
                        Looks like this page went missing! It may have
                        been moved, deleted, or never existed.
                        {"Don't"} worry, {"there's"} plenty of delicious pizza
                        waiting for you.
                    </p>
                </div>

                {/* Actions */}
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                    <Link
                        href="/"
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#e64b24] px-7 text-sm font-bold text-white shadow-lg shadow-orange-600/20 transition-all hover:-translate-y-0.5 hover:bg-[#ca3518] sm:w-auto"
                    >
                        <Home className="h-4 w-4" />
                        Back to Home
                    </Link>

                    <Link
                        href="/menu"
                        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-orange-200 bg-white px-7 text-sm font-bold text-[#291b16] transition-all hover:-translate-y-0.5 hover:border-orange-400 hover:bg-orange-50 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:hover:bg-neutral-800 sm:w-auto"
                    >
                        <Search className="h-4 w-4" />
                        Explore Menu
                    </Link>
                </div>

                {/* Footer */}
                <div className="mt-12 flex items-center justify-center gap-2 text-xs font-medium text-neutral-400">
                    <Pizza className="h-4 w-4 text-[#e64b24]" />
                    <span>PizzaHub — Good Pizza, Good Times.</span>
                </div>
            </div>
        </main>
    );
}