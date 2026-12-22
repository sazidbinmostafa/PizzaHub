
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    AlertCircle,
    CheckCircle2,
    Clock3,
    CreditCard,
    DollarSign,
    RefreshCw,
    Search,
    XCircle,
    type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";
import { authClientFetch } from "@/lib/core/client";
import { redirect } from "next/navigation";

type TransactionStatus = "paid" | "pending" | "failed" | "other";

interface Vendor {
    _id: string;
    name?: string;
    email?: string;
}

interface Transaction {
    _id: string;
    vendorId?: string;
    plan?: string;
    amount?: number;
    currency?: string;
    sessionId?: string;
    status?: string;
    payment_status?: string;
    customer_email?: string;
    paymentDate?: string;
    createdAt?: string;
    trxId?: string;
    vendor?: Vendor;
}

const API_URL = process.env.NEXT_PUBLIC_API_URL;

function getStatus(transaction: Transaction): TransactionStatus {
    const status = (
        transaction.payment_status ||
        transaction.status ||
        ""
    ).toLowerCase();

    if (["paid", "succeeded", "complete", "completed"].includes(status)) {
        return "paid";
    }

    if (["unpaid", "pending", "processing"].includes(status)) {
        return "pending";
    }

    if (["failed", "canceled", "cancelled", "expired"].includes(status)) {
        return "failed";
    }

    return "other";
}

function formatAmount(amount = 0, currency = "USD") {
    try {
        return new Intl.NumberFormat("en-US", {
            style: "currency",
            currency: currency.toUpperCase(),
        }).format(amount);
    } catch {
        return `${amount} ${currency.toUpperCase()}`;
    }
}

function formatDate(date?: string) {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
}

function StatusBadge({ status }: { status: TransactionStatus }) {
    if (status === "paid") {
        return (
            <Badge className="gap-1 border border-emerald-500/20 bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10">
                <CheckCircle2 className="size-3" />
                Paid
            </Badge>
        );
    }

    if (status === "pending") {
        return (
            <Badge className="gap-1 border border-amber-500/20 bg-amber-500/10 text-amber-600 hover:bg-amber-500/10">
                <Clock3 className="size-3" />
                Pending
            </Badge>
        );
    }

    if (status === "failed") {
        return (
            <Badge className="gap-1 border border-red-500/20 bg-red-500/10 text-red-600 hover:bg-red-500/10">
                <XCircle className="size-3" />
                Failed
            </Badge>
        );
    }

    return <Badge variant="secondary">Unknown</Badge>;
}

export default function Transactions() {
    const [transactions, setTransactions] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [search, setSearch] = useState("");

    const { data: session, isPending } = authClient.useSession();

    // Initial data fetch
    useEffect(() => {
        const loadTransactions = async () => {
            try {
                if (isPending) return;

                if (!session || session.user.role !== "admin") {
                    return redirect("/");
                }

                const [transactionResponse, vendorResponse] = await Promise.all([
                    authClientFetch(session, `${API_URL}/admin/transactions`),
                    authClientFetch(session, `${API_URL}/admin/users?role=vendor`),
                ]);

                if (!transactionResponse.ok) {
                    throw new Error("Failed to fetch transactions.");
                }

                const transactionResult = await transactionResponse.json();

                const vendorResult = vendorResponse.ok
                    ? await vendorResponse.json()
                    : [];

                const transactionData: Transaction[] = Array.isArray(transactionResult)
                    ? transactionResult
                    : Array.isArray(transactionResult.data)
                        ? transactionResult.data
                        : [];

                const vendorData: Vendor[] = Array.isArray(vendorResult)
                    ? vendorResult
                    : [];

                // Match each transaction with its vendor user account.
                const vendorMap = new Map(
                    vendorData.map((vendor) => [String(vendor._id), vendor])
                );

                const enrichedTransactions = transactionData.map((transaction) => ({
                    ...transaction,
                    vendor: transaction.vendorId
                        ? vendorMap.get(String(transaction.vendorId))
                        : undefined,
                }));

                setTransactions(enrichedTransactions);

            } catch (error) {
                console.error("Transaction fetch error:", error);
                toast.error("Could not load transactions.");
            } finally {
                setLoading(false);
            }
        };

        loadTransactions();
    }, [isPending, session]);

    // Refresh transactions and vendor information
    const handleRefresh = async () => {
        if (!session || session.user.role !== "admin") return;

        setRefreshing(true);

        try {
            const [transactionResponse, vendorResponse] = await Promise.all([
                authClientFetch(session, `${API_URL}/admin/transactions`),
                authClientFetch(session, `${API_URL}/admin/users?role=vendor`),
            ]);

            if (!transactionResponse.ok) {
                throw new Error("Failed to fetch transactions.");
            }

            const transactionResult = await transactionResponse.json();

            const vendorResult = vendorResponse.ok
                ? await vendorResponse.json()
                : [];

            const transactionData: Transaction[] = Array.isArray(transactionResult)
                ? transactionResult
                : Array.isArray(transactionResult.data)
                    ? transactionResult.data
                    : [];

            const vendorData: Vendor[] = Array.isArray(vendorResult)
                ? vendorResult
                : [];

            const vendorMap = new Map(
                vendorData.map((vendor) => [String(vendor._id), vendor])
            );

            const enrichedTransactions = transactionData.map((transaction) => ({
                ...transaction,
                vendor: transaction.vendorId
                    ? vendorMap.get(String(transaction.vendorId))
                    : undefined,
            }));

            setTransactions(enrichedTransactions);
            toast.success("Transactions updated.");

        } catch (error) {
            console.error("Transaction refresh error:", error);
            toast.error("Could not refresh transactions.");
        } finally {
            setRefreshing(false);
        }
    };

    const filteredTransactions = useMemo(() => {
        const searchValue = search.toLowerCase();

        return transactions.filter((transaction) => {
            const transactionId = transaction.trxId;

            const vendorName = transaction.vendor?.name || "";
            const vendorEmail = transaction.vendor?.email || "";

            return (
                vendorName.toLowerCase().includes(searchValue) ||
                vendorEmail.toLowerCase().includes(searchValue) ||
                transaction.customer_email?.toLowerCase().includes(searchValue) ||
                transactionId?.toLowerCase().includes(searchValue)
            );
        });
    }, [transactions, search]);

    const stats = useMemo(() => {
        const paid = transactions.filter(
            (transaction) => getStatus(transaction) === "paid"
        );

        const pending = transactions.filter(
            (transaction) => getStatus(transaction) === "pending"
        );

        const failed = transactions.filter(
            (transaction) => getStatus(transaction) === "failed"
        );

        const revenue = paid.reduce(
            (total, transaction) =>
                total + Number(transaction.amount || 0),
            0
        );

        return {
            total: transactions.length,
            paid: paid.length,
            pending: pending.length,
            failed: failed.length,
            revenue,
        };
    }, [transactions]);

    return (
        <div className="space-y-8 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                        <CreditCard className="size-4" />
                        Admin Dashboard
                    </div>

                    <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
                        Transactions
                    </h1>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Monitor vendor subscription payments and transaction
                        records.
                    </p>
                </div>

                <Button
                    variant="outline"
                    onClick={handleRefresh}
                    disabled={loading || refreshing}
                    className="gap-2 self-start"
                >
                    <RefreshCw
                        className={`size-4 ${refreshing ? "animate-spin" : ""}`}
                    />
                    Refresh
                </Button>
            </div>

            {/* Statistics */}
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Transactions"
                    value={stats.total.toLocaleString()}
                    description="All recorded payments"
                    icon={CreditCard}
                    loading={loading}
                />

                <StatCard
                    title="Successful Payments"
                    value={stats.paid.toLocaleString()}
                    description="Completed transactions"
                    icon={CheckCircle2}
                    loading={loading}
                    iconClass="text-emerald-500"
                />

                <StatCard
                    title="Pending Payments"
                    value={stats.pending.toLocaleString()}
                    description="Awaiting payment confirmation"
                    icon={Clock3}
                    loading={loading}
                    iconClass="text-amber-500"
                />

                <StatCard
                    title="Paid Revenue"
                    value={formatAmount(stats.revenue)}
                    description="Successful payments only"
                    icon={DollarSign}
                    loading={loading}
                    iconClass="text-primary"
                />
            </div>

            {/* Transactions */}
            <Card className="overflow-hidden border-border/60 shadow-sm">
                <div className="flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h2 className="font-semibold">All Transactions</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            View vendor subscription payment history.
                        </p>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            placeholder="Search transactions..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            className="w-full pl-9 sm:w-57.5"
                        />
                    </div>
                </div>

                <CardContent className="p-0">
                    {loading ? (
                        <div className="space-y-4 p-6">
                            {Array.from({ length: 5 }).map((_, index) => (
                                <div
                                    key={index}
                                    className="h-14 animate-pulse rounded-lg bg-muted"
                                />
                            ))}
                        </div>
                    ) : filteredTransactions.length === 0 ? (
                        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
                            <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-muted">
                                {transactions.length === 0 ? (
                                    <CreditCard className="size-6 text-muted-foreground" />
                                ) : (
                                    <Search className="size-6 text-muted-foreground" />
                                )}
                            </div>

                            <h3 className="font-semibold">
                                {transactions.length === 0
                                    ? "No transactions yet"
                                    : "No matching transactions"}
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                                {transactions.length === 0
                                    ? "Vendor subscription payments will appear here once transactions are recorded."
                                    : "Try searching with a different vendor name, email, or transaction ID."}
                            </p>

                            {search && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="mt-4"
                                    onClick={() => setSearch("")}
                                >
                                    Clear search
                                </Button>
                            )}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-225 text-sm">
                                <thead>
                                    <tr className="border-b bg-muted/40 text-left text-muted-foreground">
                                        <th className="px-5 py-4 font-medium">
                                            Vendor
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Transaction ID
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Plan
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Amount
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Payment Status
                                        </th>
                                        <th className="px-5 py-4 font-medium">
                                            Date
                                        </th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredTransactions.map((transaction) => {
                                        const status = getStatus(transaction);
                                        const transactionId = transaction.trxId;

                                        return (
                                            <tr
                                                key={transaction._id}
                                                className="border-b last:border-0 transition-colors hover:bg-muted/30"
                                            >
                                                <td className="px-5 py-4">
                                                    <div className="font-medium">
                                                        {transaction.vendor?.name ||
                                                            "Unknown Vendor"}
                                                    </div>

                                                    <div className="mt-1 text-xs text-muted-foreground">
                                                        {transaction.vendor?.email ||
                                                            transaction.customer_email ||
                                                            "No email available"}
                                                    </div>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <span
                                                        className="font-mono text-xs text-muted-foreground"
                                                        title={transactionId}
                                                    >
                                                        {transactionId || "—"}
                                                    </span>
                                                </td>

                                                <td className="px-5 py-4">
                                                    <Badge
                                                        variant="outline"
                                                        className="capitalize"
                                                    >
                                                        {transaction.plan || "Premium"}
                                                    </Badge>
                                                </td>

                                                <td className="px-5 py-4 font-semibold tabular-nums">
                                                    {formatAmount(
                                                        Number(transaction.amount || 0),
                                                        transaction.currency
                                                    )}
                                                </td>

                                                <td className="px-5 py-4">
                                                    <StatusBadge status={status} />
                                                </td>

                                                <td className="whitespace-nowrap px-5 py-4 text-muted-foreground">
                                                    {formatDate(
                                                        transaction.paymentDate ||
                                                        transaction.createdAt
                                                    )}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>

                {!loading && filteredTransactions.length > 0 && (
                    <div className="border-t px-5 py-4 text-xs text-muted-foreground">
                        Showing {filteredTransactions.length} of{" "}
                        {transactions.length} transactions
                    </div>
                )}
            </Card>

            {/* Read-only notice */}
            <div className="flex items-start gap-3 rounded-xl border border-border/60 bg-muted/30 p-4">
                <AlertCircle className="mt-0.5 size-5 shrink-0 text-muted-foreground" />

                <div>
                    <p className="text-sm font-medium">
                        Payment records are read-only
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        Admins can monitor payment records but cannot modify
                        transaction amounts or payment statuses.
                    </p>
                </div>
            </div>
        </div>
    );
}

function StatCard({
    title,
    value,
    description,
    icon: Icon,
    loading,
    iconClass,
}: {
    title: string;
    value: string;
    description: string;
    icon: LucideIcon;
    loading: boolean;
    iconClass?: string;
}) {
    return (
        <Card className="border-border/60 shadow-sm">
            <CardContent className="p-5">
                <div className="flex items-center justify-between">
                    <p className="text-sm font-medium text-muted-foreground">
                        {title}
                    </p>

                    <Icon
                        className={`size-5 ${
                            iconClass || "text-muted-foreground"
                        }`}
                    />
                </div>

                <div className="mt-3">
                    {loading ? (
                        <div className="h-8 w-28 animate-pulse rounded bg-muted" />
                    ) : (
                        <p className="text-2xl font-bold tracking-tight">
                            {value}
                        </p>
                    )}

                    <p className="mt-1 text-xs text-muted-foreground">
                        {description}
                    </p>
                </div>
            </CardContent>
        </Card>
    );
}
