
"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import {
    UserRound,
    Mail,
    LayoutDashboard,
    ArrowUpRight,
    Pencil,
    Loader2,
    Upload,
    ShieldCheck,
    Camera,
    UtensilsCrossed,
    Store,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

export default function Profile() {
    const { data: session, isPending } = authClient.useSession();
    const user = session?.user;

    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);

    const [name, setName] = useState("");
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);

    const handleImageChange = (
        event: React.ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5 MB.");
            event.target.value = "";
            return;
        }

        setSelectedImage(file);
        setPreviewImage(URL.createObjectURL(file));
    };

    useEffect(() => {
        if (!previewImage?.startsWith("blob:")) return;

        return () => URL.revokeObjectURL(previewImage);
    }, [previewImage]);

    const additionalUser = user as
        | (typeof user & {
            role?: "customer" | "vendor" | "admin";
        })
        | undefined;

    const role = additionalUser?.role || "customer";

    const profileImage = previewImage || user?.image || "";

    const handleEdit = () => {
        setName(user?.name || "");
        setPreviewImage(user?.image || "");
        setSelectedImage(null);
        setIsEditing(true);
    };

    const handleCancel = () => {
        setIsEditing(false);
        setName(user?.name || "");
        setPreviewImage(user?.image || "");
        setSelectedImage(null);
    };

    const handleUpdateProfile = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!name.trim()) {
            toast.error("Name is required.");
            return;
        }

        try {
            setLoading(true);

            let imageUrl = user?.image || "";

            if (selectedImage) {
                const formData = new FormData();
                formData.append("image", selectedImage);

                const uploadResponse = await fetch("/api/imgBB", {
                    method: "POST",
                    body: formData,
                });

                const uploadResult = await uploadResponse.json();

                if (!uploadResponse.ok || !uploadResult.imageUrl) {
                    toast.error(
                        uploadResult.message || "Image upload failed."
                    );
                    return;
                }

                imageUrl = uploadResult.imageUrl;
            }

            const { error } = await authClient.updateUser({
                name: name.trim(),
                ...(selectedImage ? { image: imageUrl } : {}),
            });

            if (error) {
                toast.error(error.message || "Failed to update profile.");
                return;
            }

            toast.success("Profile updated successfully!");

            setSelectedImage(null);
            setPreviewImage(imageUrl);
            setIsEditing(false);
        } catch (error) {
            console.error("Profile update error:", error);
            toast.error("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    if (isPending) {
        return (
            <div className="mx-auto max-w-5xl px-5 py-24">
                <div className="h-80 animate-pulse rounded-3xl bg-muted" />
            </div>
        );
    }

    if (!user) {
        return (
            <div className="flex min-h-[70vh] flex-col items-center justify-center px-5 text-center">
                <div className="flex size-20 items-center justify-center rounded-3xl bg-primary/10 text-primary">
                    <UserRound size={36} />
                </div>

                <h1 className="mt-6 text-2xl font-bold">
                    Your profile is waiting
                </h1>

                <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
                    Sign in to manage your personal information and PizzaHub
                    account.
                </p>

                <Link
                    href="/sign-in"
                    className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                    Sign In
                </Link>
            </div>
        );
    }

    return (
        <main className="min-h-screen bg-background">
            <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:py-16">
                {/* Heading */}
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.45 }}
                    className="mb-8"
                >
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
                        <UserRound size={13} />
                        Account Center
                    </div>

                    <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
                        {
                            user.role === "vendor" ?
                                <span>Restaurant Profile</span> :
                                <span>Your Profile</span>

                        }
                        <span className="text-primary">.</span>
                    </h1>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base">
                        Everything about your PizzaHub account, all in one
                        place. Keep your information fresh and up to date.
                    </p>
                </motion.div>

                {/* Main Profile Card */}
                <motion.div
                    initial={{ opacity: 0, y: 24 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
                >
                    {/* Decorative Banner */}
                    <div className="relative h-44 overflow-hidden bg-linear-to-br from-primary via-orange-600 to-amber-500 sm:h-56">
                        <div className="absolute -right-16 -top-32 size-96 rounded-full border-45 border-white/10" />
                        <div className="absolute -bottom-48 left-1/4 size-96 rounded-full border-45 border-white/10" />

                        <div className="absolute top-18 md:top-26 left-6 text-white/90 sm:bottom-8 sm:left-9">
                            {
                                user.role === "vendor" ?
                                    <span className="text-xs font-bold uppercase tracking-[0.25em] flex items-center gap-2">
                                        <Store size={17} />
                                        PizzaHub Vendor
                                    </span> :
                                    <span className="text-xs font-bold uppercase tracking-[0.25em] flex items-center gap-2">
                                        <UtensilsCrossed size={17} />
                                        PizzaHub Member
                                    </span>
                            }
                        </div>

                        <div className="absolute right-6 top-6 rounded-full border border-white/20 bg-white/15 px-4 py-2 text-xs font-semibold text-white backdrop-blur-md sm:right-9 sm:top-8">
                            {role.charAt(0).toUpperCase() + role.slice(1)} Account
                        </div>
                    </div>

                    <div className="px-5 pb-8 sm:px-9 sm:pb-10">
                        {/* Profile Header */}
                        <div className="-mt-16 flex flex-col gap-5 sm:-mt-18 sm:flex-row sm:items-end">
                            <div className="relative flex size-32 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-[5px] border-card bg-primary/10 backdrop-blur-3xl text-3xl font-black text-primary shadow-lg sm:size-36">
                                {profileImage ? (
                                    <Image
                                        src={profileImage}
                                        alt={user.name || "Profile"}
                                        fill
                                        sizes="144px"
                                        className="object-cover"
                                    />
                                ) : (
                                    user.role === "vendor" ? 
                                    <Store size={"144px"} />:
                                    <UserRound size={"144px"} />
                                )}
                            </div>

                            <div className="flex flex-1 flex-col justify-between gap-2 pb-1 sm:flex-row sm:items-end">
                                <div className="z-50">
                                    <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl text-secondary-foreground">
                                        {user.name}
                                    </h2>

                                    <Badge className="text-sm text-muted-foreground bg-accent/20">
                                        {user.email}
                                    </Badge>
                                </div>

                                <div className="flex flex-wrap gap-3">
                                    <Link
                                        href="/dashboard"
                                        className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-md shadow-primary/20 transition hover:-translate-y-0.5 hover:bg-primary/90 hover:shadow-lg"
                                    >
                                        <LayoutDashboard size={16} />
                                        Dashboard
                                        <ArrowUpRight size={15} />
                                    </Link>

                                    {!isEditing && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleEdit}
                                            className="h-10 gap-2 rounded-xl border-border"
                                        >
                                            <Pencil size={15} />
                                            Edit Profile
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Divider */}
                        <div className="my-9 h-px bg-border" />

                        {/* Profile Information */}
                        <div>
                            <div className="mb-6">
                                <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                                    Account Details
                                </p>

                                {
                                    user.role === "vendor" ?
                                        <h3 className="mt-2 text-xl font-bold">
                                            Restaurant Information
                                        </h3> :
                                        <h3 className="mt-2 text-xl font-bold">
                                            Personal Information
                                        </h3>
                                }

                                <p className="mt-1 text-sm text-muted-foreground">
                                    Your profile details associated with this
                                    account.
                                </p>
                            </div>

                            {isEditing ? (
                                <form
                                    onSubmit={handleUpdateProfile}
                                    className="space-y-6"
                                >
                                    <div className="grid gap-5 sm:grid-cols-2">
                                        {/* Full Name */}
                                        <div className="space-y-2">
                                            {
                                                user.role === "vendor" ?
                                                    <Label htmlFor="name">
                                                        Resaurant Name
                                                    </Label> :
                                                    <Label htmlFor="name">
                                                        Full Name
                                                    </Label>
                                            }

                                            <Input
                                                id="name"
                                                value={name}
                                                onChange={(event) =>
                                                    setName(event.target.value)
                                                }
                                                placeholder="Enter your full name"
                                                required
                                                className="h-12 rounded-xl"
                                            />
                                        </div>

                                        {/* Email */}
                                        <div className="space-y-2">
                                            <Label htmlFor="email">
                                                Email Address
                                            </Label>

                                            <Input
                                                id="email"
                                                type="email"
                                                value={user.email}
                                                disabled
                                                className="h-12 rounded-xl bg-muted/50"
                                            />

                                            <p className="text-xs text-muted-foreground">
                                                Email cannot be changed here.
                                            </p>
                                        </div>

                                        {/* Profile Photo */}
                                        <div className="space-y-2 sm:col-span-2">
                                            <Label htmlFor="image">Profile Photo</Label>

                                            <label
                                                htmlFor="image"
                                                className="group relative flex cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/20 px-5 py-8 text-center transition hover:border-primary hover:bg-primary/5"
                                            >
                                                {selectedImage ? (
                                                    <>
                                                        {/* Selected Image Preview */}
                                                        <div className="relative mb-4 size-28 overflow-hidden rounded-2xl border border-border shadow-md">
                                                            <Image
                                                                src={previewImage!}
                                                                alt="Selected profile photo"
                                                                fill
                                                                className="object-cover"
                                                            />
                                                        </div>

                                                        <p className="max-w-full truncate text-sm font-semibold">
                                                            {selectedImage.name}
                                                        </p>

                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            Image selected successfully
                                                        </p>

                                                        <span className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold transition group-hover:border-primary/40 group-hover:text-primary">
                                                            <Camera size={14} />
                                                            Change Image
                                                        </span>
                                                    </>
                                                ) : (
                                                    <>
                                                        <div className="mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary transition group-hover:scale-105">
                                                            <Camera size={22} />
                                                        </div>

                                                        <p className="text-sm font-semibold">
                                                            Upload a new profile photo
                                                        </p>

                                                        <p className="mt-1 text-xs text-muted-foreground">
                                                            PNG, JPG or WEBP · Maximum 5 MB
                                                        </p>

                                                        <span className="mt-4 inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2 text-xs font-semibold transition group-hover:border-primary/40 group-hover:text-primary">
                                                            <Upload size={14} />
                                                            Choose Image
                                                        </span>
                                                    </>
                                                )}

                                                <Input
                                                    id="image"
                                                    type="file"
                                                    accept="image/png,image/jpeg,image/webp"
                                                    className="hidden"
                                                    onChange={handleImageChange}
                                                />
                                            </label>
                                        </div>

                                    </div>

                                    <div className="flex flex-wrap gap-3 border-t border-border pt-6">
                                        <Button
                                            type="submit"
                                            disabled={loading}
                                            className="h-11 min-w-36 gap-2 rounded-xl"
                                        >
                                            {loading ? (
                                                <>
                                                    <Loader2 className="size-4 animate-spin" />
                                                    Saving...
                                                </>
                                            ) : (
                                                "Save Changes"
                                            )}
                                        </Button>

                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={handleCancel}
                                            disabled={loading}
                                            className="h-11 rounded-xl"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </form>
                            ) : (
                                <div className="grid gap-4 sm:grid-cols-2">
                                    <div className="rounded-2xl border border-border bg-muted/20 p-5 transition hover:border-primary/30">
                                        <div className="flex items-center gap-2 text-primary">
                                            {
                                                user.role === "vendor" ?
                                                    <>
                                                        <Store size={14} />
                                                        <span className="text-sm font-semibold">
                                                            Restaurant Name
                                                        </span>
                                                    </> :
                                                    <>
                                                        <UserRound size={14} />
                                                        <span className="text-sm font-semibold">
                                                            Full Name
                                                        </span>
                                                    </>
                                            }
                                        </div>

                                        <p className="mt-4 font-bold">
                                            {user.name}
                                        </p>
                                    </div>

                                    <div className="rounded-2xl border border-border bg-muted/20 p-5 transition hover:border-primary/30">
                                        <div className="flex items-center gap-2 text-primary">
                                            <Mail size={14} />
                                            <span className="text-sm font-semibold">
                                                Email Address
                                            </span>
                                        </div>

                                        <p className="mt-4 font-bold">
                                            {user.email}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* Bottom Note */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, delay: 0.25 }}
                    className="mt-6 flex flex-col gap-3 rounded-2xl border border-primary/15 bg-primary/5 p-5 sm:flex-row sm:items-center"
                >
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <ShieldCheck size={20} />
                    </div>

                    <div>
                        <p className="text-sm font-semibold">
                            Your account, your information.
                        </p>

                        <p className="mt-1 text-xs leading-5 text-muted-foreground">
                            Keep your profile information accurate so you can
                            enjoy a smoother PizzaHub experience.
                        </p>
                    </div>
                </motion.div>
            </section>
        </main>
    );
}
