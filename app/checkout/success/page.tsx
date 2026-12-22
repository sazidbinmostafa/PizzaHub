import Link from "next/link";
import { redirect } from 'next/navigation'
import { connection } from "next/server";
import {
    CheckCircle2,
    Crown,
    ArrowRight,
    Sparkles,
    ShieldCheck,
    PartyPopper,
} from "lucide-react";


import { Card, CardContent } from "@/components/ui/card";
import { stripe } from '@/lib/stripe'
import { checkOutVerify, updateVendorMembership } from "@/lib/actions/payment";
import { authClient } from "@/lib/auth-client";
import Loading from "@/app/loading";
export const instant = false;

export default async function Success({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
    await connection()
    const { session_id } = await searchParams
    const { data: session, isPending } = authClient.useSession();

    if (!session_id){
        return redirect("/checkout")
    }

    const {status, metadata} = await stripe.checkout.sessions.retrieve(session_id, {
        expand: ['line_items', 'payment_intent']
    })
    
    if (status === 'open') {
        return redirect('/')
    }

    if (status === 'complete') {
        const result = await checkOutVerify(session, session_id)
        if(result.success){
            const vendorId = metadata?.userId;
            const updatedResult = await updateVendorMembership(session, vendorId as string)
            console.log(updatedResult)
        }
        if(isPending){
            return <Loading/>
        }
        return (
            <main className="relative min-h-screen overflow-hidden bg-background px-4 py-16">
                {/* Background Effects */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute left-1/2 -top-45 h-100 w-100 -translate-x-1/2 rounded-full bg-orange-500/10 blur-[120px]" />
                    <div className="absolute -bottom-37.5 -right-25 h-87.5 w-87.5 rounded-full bg-red-500/10 blur-[120px]" />
                </div>

                <div className="relative mx-auto flex min-h-[75vh] max-w-3xl items-center justify-center">
                    <div className="w-full animate-in fade-in slide-in-from-bottom-6 duration-700">
                        <Card className="overflow-hidden border-orange-500/20 bg-card/90 shadow-2xl shadow-orange-500/10 backdrop-blur-xl">
                            <CardContent className="px-6 py-12 text-center sm:px-12 sm:py-16">

                                {/* Success Icon */}
                                <div className="relative mx-auto mb-8 flex h-28 w-28 items-center justify-center">
                                    <div className="absolute inset-0 rounded-full bg-green-500/10 blur-xl" />
                                    <div className="relative flex h-24 w-24 items-center justify-center rounded-full border border-green-500/30 bg-green-500/10">
                                        <CheckCircle2 className="h-14 w-14 text-green-500" />
                                    </div>
                                    <Sparkles className="absolute -right-1 -top-1 h-7 w-7 animate-pulse text-orange-500" />
                                </div>

                                {/* Heading */}
                                <div>
                                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-green-500/20 bg-green-500/10 px-4 py-2 text-sm font-semibold text-green-600 dark:text-green-400">
                                        <PartyPopper className="h-4 w-4" />
                                        Payment Successful
                                    </div>

                                    <h1 className="text-3xl font-extrabold tracking-tight sm:text-5xl">
                                        Welcome to{" "}
                                        <span className="bg-linear-to-r from-orange-500 via-red-500 to-orange-600 bg-clip-text text-transparent">
                                            Premium!
                                        </span>
                                    </h1>

                                    <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                                        Your PizzaHub Premium subscription is now active.
                                        Get ready to grow your restaurant and take your
                                        pizza business to the next level!
                                    </p>
                                </div>

                                {/* Subscription Details */}
                                <div className="mx-auto mt-10 max-w-lg">
                                    <div className="rounded-2xl border border-orange-500/20 bg-linear-to-br from-orange-500/10 via-red-500/5 to-transparent p-6 text-left">
                                        <div className="mb-6 flex items-center gap-3">
                                            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-linear-to-br from-orange-500 to-red-600 text-white shadow-lg shadow-orange-500/20">
                                                <Crown className="h-6 w-6" />
                                            </div>

                                            <div>
                                                <h2 className="text-lg font-bold">
                                                    Premium Plan
                                                </h2>
                                                <p className="text-sm text-muted-foreground">
                                                    Your subscription
                                                </p>
                                            </div>

                                            <div className="ml-auto">
                                                <span className="rounded-full bg-green-500/10 px-3 py-1 text-xs font-semibold text-green-600 dark:text-green-400">
                                                    Active
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex items-end justify-between border-b border-border/60 pb-5">
                                            <div>
                                                <p className="text-sm text-muted-foreground">
                                                    Subscription price
                                                </p>
                                                <p className="mt-1 text-3xl font-extrabold">
                                                    $99
                                                </p>
                                            </div>

                                            <ShieldCheck className="mb-1 h-7 w-7 text-orange-500" />
                                        </div>

                                        <div className="mt-5 space-y-3">
                                            {[
                                                "Publish Unlimited active Menu Items",
                                                "Unlock Premium vendor features",
                                                "Grow your restaurant on PizzaHub",
                                            ].map((feature) => (
                                                <div
                                                    key={feature}
                                                    className="flex items-center gap-3 text-sm"
                                                >
                                                    <CheckCircle2 className="h-4 w-4 shrink-0 text-green-500" />
                                                    {feature}
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row max-w-lg mx-auto">
                                        <Link href="/dashboard/vendor" className="bg-linear-to-r from-orange-500 to-red-600 font-semibold text-white shadow-lg shadow-orange-500/20 hover:from-orange-600 hover:to-red-700 w-full md:w-1/2 px-5 py-3 rounded-lg flex items-center justify-center">
                                            Go to Dashboard
                                            <ArrowRight className="ml-2 h-4 w-4" />
                                        </Link>
                                        <Link href="/dashboard/vendor/menu" className="border border-orange-500/30 hover:bg-orange-500/10 w-full md:w-1/2 px-5 py-3 rounded-lg">
                                            Manage Menu
                                        </Link>
                                </div>

                                <p className="mt-8 text-xs text-muted-foreground">
                                    Thank you for choosing PizzaHub. Happy selling!
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        )
    }
}
