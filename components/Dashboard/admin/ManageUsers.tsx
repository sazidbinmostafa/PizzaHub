
"use client";

import { useEffect, useMemo, useState } from "react";
import {
    Search,
    Users,
    Store,
    UserRound,
    ShieldCheck,
    ShieldBan,
    RefreshCw,
    LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";
import Image from "next/image";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

type User = {
    _id: string;
    name?: string;
    email: string;
    image?: string;
    role: "customer" | "vendor" | "admin";
    isBlocked?: boolean;
    businessName?: string;
    createdAt?: string;
};

export default function ManageUsers() {
    const [users, setUsers] = useState<User[]>([]);
    const [search, setSearch] = useState("");
    const [role, setRole] = useState("all");
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const fetchUsers = async () => {
        try {
            setLoading(true);

            const customerResponse = await fetch(
                `${API_URL}/admin/users?role=customer`
            );

            const customerData = await customerResponse.json();

            if (!customerResponse.ok) {
                throw new Error(customerData.message || "Failed to load customers.");
            }

            const vendorResponse = await fetch(
                `${API_URL}/admin/users?role=vendor`
            );

            const vendorData = await vendorResponse.json();

            if (!vendorResponse.ok) {
                throw new Error(vendorData.message || "Failed to load vendors.");
            }

            const customerList = Array.isArray(customerData)
                ? customerData
                : customerData.users || [];

            const vendorList = Array.isArray(vendorData)
                ? vendorData
                : vendorData.users || [];

            setUsers([...customerList, ...vendorList]);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Failed to load users."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        const loadUsers = async () => {
            try {
                const customerResponse = await fetch(
                    `${API_URL}/admin/users?role=customer`
                );

                const customerData = await customerResponse.json();

                if (!customerResponse.ok) {
                    throw new Error(customerData.message || "Failed to load customers.");
                }

                const vendorResponse = await fetch(
                    `${API_URL}/admin/users?role=vendor`
                );

                const vendorData = await vendorResponse.json();

                if (!vendorResponse.ok) {
                    throw new Error(vendorData.message || "Failed to load vendors.");
                }

                const customerList = Array.isArray(customerData)
                    ? customerData
                    : customerData.users || [];

                const vendorList = Array.isArray(vendorData)
                    ? vendorData
                    : vendorData.users || [];

                setUsers([...customerList, ...vendorList]);
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : "Failed to load users."
                );
            } finally {
                setLoading(false);
            }
        };

        loadUsers();
    }, []);
    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const matchesRole = role === "all" || user.role === role;

            const searchValue = search.toLowerCase();

            const matchesSearch =
                (user.name || "").toLowerCase().includes(searchValue) ||
                (user.email || "").toLowerCase().includes(searchValue) ||
                (user.businessName || "").toLowerCase().includes(searchValue);

            return matchesRole && matchesSearch;
        });
    }, [users, role, search]);

    const handleBlockToggle = async (user: User) => {
        try {
            setUpdatingId(user._id);

            const response = await fetch(
                `${API_URL}/admin/users/${user._id}/block`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        isBlocked: !user.isBlocked,
                    }),
                }
            );
                console.log(user._id)

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Failed to update user.");
            }

            setUsers((previousUsers) =>
                previousUsers.map((item) =>
                    item._id === user._id
                        ? { ...item, isBlocked: !user.isBlocked }
                        : item
                )
            );

            toast.success(data.message || "User updated successfully.");
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Something went wrong."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const totalVendors = users.filter((user) => user.role === "vendor").length;
    const totalCustomers = users.filter((user) => user.role === "customer").length;
    const blockedUsers = users.filter((user) => user.isBlocked).length;

    return (
        <div className="space-y-8 my-8 max-w-7xl mx-auto">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                    <p className="mb-2 text-sm font-semibold uppercase tracking-[0.2em] text-orange-500">
                        Administration
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                        Manage Users
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        View and manage all customer and vendor accounts.
                    </p>
                </div>

                <button
                    onClick={fetchUsers}
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-semibold transition hover:bg-muted disabled:opacity-50"
                >
                    <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
                    Refresh
                </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                    title="Total Users"
                    value={users.length}
                    icon={<Users size={21} />}
                />
                <StatCard
                    title="Customers"
                    value={totalCustomers}
                    icon={<UserRound size={21} />}
                />
                <StatCard
                    title="Vendors"
                    value={totalVendors}
                    icon={<Store size={21} />}
                />
                <StatCard
                    title="Blocked Accounts"
                    value={blockedUsers}
                    icon={<ShieldBan size={21} />}
                />
            </div>

            <div className="rounded-2xl border border-border bg-card p-4 sm:p-6">
                <div className="flex flex-col gap-3 lg:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={18}
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted-foreground"
                        />
                        <input
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                            placeholder="Search by name, email, or business..."
                            className="h-12 w-full rounded-xl border border-border bg-background pl-11 pr-4 text-sm outline-none transition focus:border-orange-500"
                        />
                    </div>

                    <select
                        value={role}
                        onChange={(event) => setRole(event.target.value)}
                        className="h-12 rounded-xl border border-border bg-background px-4 text-sm outline-none focus:border-orange-500"
                    >
                        <option value="all">All Roles</option>
                        <option value="customer">Customers</option>
                        <option value="vendor">Vendors</option>
                    </select>
                </div>

                <div className="mt-6 flex items-center justify-between">
                    <h2 className="font-semibold">User Directory</h2>
                    <span className="text-sm text-muted-foreground">
                        {filteredUsers.length} users
                    </span>
                </div>

                <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-190 text-left text-sm">
                        <thead>
                            <tr className="border-b border-border text-xs uppercase tracking-wider text-muted-foreground">
                                <th className="px-4 py-4 font-semibold">User</th>
                                <th className="px-4 py-4 font-semibold">Role</th>
                                <th className="px-4 py-4 font-semibold">Joined</th>
                                <th className="px-4 py-4 font-semibold">Status</th>
                                <th className="px-4 py-4 text-right font-semibold">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-border">
                            {loading ? (
                                <tr>
                                    <td colSpan={5} className="py-14 text-center">
                                        <LoaderCircle className="mx-auto animate-spin text-orange-500" />
                                        <p className="mt-3 text-muted-foreground">Loading users...</p>
                                    </td>
                                </tr>
                            ) : filteredUsers.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-14 text-center text-muted-foreground">
                                        No users found.
                                    </td>
                                </tr>
                            ) : (
                                filteredUsers.map((user) => (
                                    <tr key={user._id} className="transition hover:bg-muted/40">
                                        <td className="px-4 py-4">
                                            <div className="flex items-center gap-3">
                                                {user.image ? (
                                                    <Image
                                                        src={user.image}
                                                        alt={user.name || "User"}
                                                        width={40}
                                                        height={40}
                                                        className="h-10 w-10 rounded-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500/10 font-bold text-orange-500">
                                                        {(user.name || user.email).charAt(0).toUpperCase()}
                                                    </div>
                                                )}

                                                <div>
                                                    <p className="font-semibold">
                                                        {user.name || "Unnamed User"}
                                                    </p>
                                                    <p className="mt-0.5 text-xs text-muted-foreground">
                                                        {user.email}
                                                    </p>
                                                    {user.businessName && (
                                                        <p className="mt-0.5 text-xs text-orange-500">
                                                            {user.businessName}
                                                        </p>
                                                    )}
                                                </div>
                                            </div>
                                        </td>

                                        <td className="px-4 py-4">
                                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-semibold capitalize">
                                                {user.role === "vendor" ? (
                                                    <Store size={13} />
                                                ) : (
                                                    <UserRound size={13} />
                                                )}
                                                {user.role}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-muted-foreground">
                                            {user.createdAt
                                                ? new Date(user.createdAt).toLocaleDateString()
                                                : "—"}
                                        </td>

                                        <td className="px-4 py-4">
                                            <span
                                                className={`rounded-full px-3 py-1 text-xs font-semibold ${user.isBlocked
                                                        ? "bg-red-500/10 text-red-500"
                                                        : "bg-emerald-500/10 text-emerald-500"
                                                    }`}
                                            >
                                                {user.isBlocked ? "Blocked" : "Active"}
                                            </span>
                                        </td>

                                        <td className="px-4 py-4 text-right">
                                            <button
                                                onClick={() => handleBlockToggle(user)}
                                                disabled={updatingId === user._id}
                                                className={`inline-flex items-center justify-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition disabled:opacity-50 ${user.isBlocked
                                                        ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20"
                                                        : "bg-red-500/10 text-red-500 hover:bg-red-500/20"
                                                    }`}
                                            >
                                                {updatingId === user._id ? (
                                                    <LoaderCircle size={14} className="animate-spin" />
                                                ) : user.isBlocked ? (
                                                    <ShieldCheck size={14} />
                                                ) : (
                                                    <ShieldBan size={14} />
                                                )}
                                                {user.isBlocked ? "Unblock" : "Block"}
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}

function StatCard({
    title,
    value,
    icon,
}: {
    title: string;
    value: number;
    icon: React.ReactNode;
}) {
    return (
        <div className="rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between">
                <p className="text-sm text-muted-foreground">{title}</p>
                <span className="rounded-xl bg-orange-500/10 p-2.5 text-orange-500">
                    {icon}
                </span>
            </div>
            <p className="mt-4 text-3xl font-bold">{value.toLocaleString()}</p>
        </div>
    );
}
