
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import {
    Store,
    MapPin,
    Phone,
    Mail,
    Clock,
    Camera,
    Pencil,
    Save,
    ChefHat,
    Flame,
    Globe,
    Loader2,
    CheckCircle2,
    Sparkles,
    Utensils,
    Plus,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const cuisineOptions = [
    "Pizza",
    "Italian",
    "Fast Food",
    "Burgers",
    "Pasta",
    "Chicken",
    "Seafood",
    "Desserts",
    "Beverages",
    "Bakery",
    "Asian",
    "Mexican",
];

type RestaurantProfile = {
    businessName: string;
    description: string;
    logo: string;
    coverImage: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    area: string;
    cuisineTypes: string[];
    openingHours: {
        open: string;
        close: string;
    };
};

const emptyProfile: RestaurantProfile = {
    businessName: "",
    description: "",
    logo: "",
    coverImage: "",
    phone: "",
    email: "",
    address: "",
    city: "",
    area: "",
    cuisineTypes: [],
    openingHours: {
        open: "09:00",
        close: "22:00",
    },
};

export default function RestaurantProfilePage() {
    const [profile, setProfile] = useState<RestaurantProfile | null>(null);
    const [draft, setDraft] = useState<RestaurantProfile>(emptyProfile);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);

    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [coverFile, setCoverFile] = useState<File | null>(null);

    const [logoPreview, setLogoPreview] = useState("");
    const [coverPreview, setCoverPreview] = useState("");

    // Fetch restaurant profile from MongoDB vendors collection.
    useEffect(() => {
        const fetchRestaurant = async () => {
            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/vendors/me`, {
                    credentials: "include",
                });

                if (!response.ok) {
                    throw new Error("Failed to load restaurant profile.");
                }

                const result = await response.json();

                if (result.data) {
                    const restaurant: RestaurantProfile = {
                        ...emptyProfile,
                        ...result.data,
                        openingHours: {
                            ...emptyProfile.openingHours,
                            ...result.data.openingHours,
                        },
                        cuisineTypes: result.data.cuisineTypes ?? [],
                    };

                    setProfile(restaurant);
                } else {
                    setProfile(null);
                }
            } catch (error) {
                console.error(error);
            } finally {
                setLoading(false);
            }
        };

        fetchRestaurant();
    }, []);

    const openCreateModal = () => {
        setDraft(emptyProfile);
        setLogoFile(null);
        setCoverFile(null);
        setLogoPreview("");
        setCoverPreview("");
        setModalOpen(true);
    };

    const openEditModal = () => {
        if (!profile) return;

        setDraft({
            ...profile,
            openingHours: { ...profile.openingHours },
            cuisineTypes: [...profile.cuisineTypes],
        });

        setLogoFile(null);
        setCoverFile(null);
        setLogoPreview("");
        setCoverPreview("");
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setLogoFile(null);
        setCoverFile(null);
        setLogoPreview("");
        setCoverPreview("");
    };

    const updateField = (
        field: keyof RestaurantProfile,
        value: string
    ) => {
        setDraft((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

    const toggleCuisine = (cuisine: string) => {
        setDraft((prev) => ({
            ...prev,
            cuisineTypes: prev.cuisineTypes.includes(cuisine)
                ? prev.cuisineTypes.filter((item) => item !== cuisine)
                : [...prev.cuisineTypes, cuisine],
        }));
    };

    const handleImageChange = (
        event: React.ChangeEvent<HTMLInputElement>,
        type: "logo" | "cover"
    ) => {
        const file = event.target.files?.[0];

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            toast.error("Image must be smaller than 5MB.");
            return;
        }

        const preview = URL.createObjectURL(file);

        if (type === "logo") {
            if (logoPreview) URL.revokeObjectURL(logoPreview);
            setLogoFile(file);
            setLogoPreview(preview);
        } else {
            if (coverPreview) URL.revokeObjectURL(coverPreview);
            setCoverFile(file);
            setCoverPreview(preview);
        }

        event.target.value = "";
    };

    const uploadImage = async (file: File) => {
        const formData = new FormData();
        formData.append("image", file);

        const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
        });

        if (!response.ok) {
            throw new Error("Image upload failed.");
        }

        const result = await response.json();
        return result.imageUrl as string;
    };

    const handleSave = async () => {
        if (
            !draft.businessName.trim() ||
            !draft.phone.trim() ||
            !draft.address.trim()
        ) {
            toast.error("Please complete the restaurant name, phone and address.");
            return;
        }

        if (draft.cuisineTypes.length === 0) {
            toast.error("Please select at least one cuisine type.");
            return;
        }

        setSaving(true);

        try {
            const updatedProfile = { ...draft };

            if (logoFile) {
                updatedProfile.logo = await uploadImage(logoFile);
            }

            if (coverFile) {
                updatedProfile.coverImage = await uploadImage(coverFile);
            }

            const response = await fetch(`${API_URL}/vendors/me`, {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(updatedProfile),
            });

            if (!response.ok) {
                throw new Error("Could not save restaurant profile.");
            }

            const result = await response.json();

            setProfile(result.data);
            setModalOpen(false);

            setLogoFile(null);
            setCoverFile(null);
            setLogoPreview("");
            setCoverPreview("");

            toast.success(
                profile
                    ? "Restaurant profile updated successfully!"
                    : "Restaurant profile created successfully!"
            );
        } catch (error) {
            console.error(error);
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong."
            );
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <div className="flex flex-col items-center gap-4">
                    <Loader2 className="h-9 w-9 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground">
                        Loading your restaurant...
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-6xl space-y-8 pb-12">

            {/* Page Header */}
            <motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center"
            >
                <div>
                    <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-primary">
                        <Flame className="h-4 w-4" />
                        VENDOR WORKSPACE
                    </div>

                    <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                        Restaurant Profile
                    </h1>

                    <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
                        Manage your restaurant identity, contact details,
                        location and opening hours.
                    </p>
                </div>

                {profile && (
                    <Button
                        onClick={openEditModal}
                        className="h-11 gap-2 rounded-xl px-5 shadow-lg shadow-primary/20"
                    >
                        <Pencil className="h-4 w-4" />
                        Edit Restaurant Profile
                    </Button>
                )}
            </motion.div>

            {/* No Restaurant Profile */}
            {!profile ? (
                <motion.div
                    initial={{ opacity: 0, y: 25 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5 }}
                    className="relative flex min-h-120 flex-col items-center justify-center overflow-hidden rounded-3xl border bg-card px-6 py-14 text-center shadow-sm"
                >
                    {/* Decorative Background */}
                    <div className="pointer-events-none absolute inset-0 overflow-hidden">
                        <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-primary/10 blur-3xl" />
                        <div className="absolute -bottom-28 -left-24 h-72 w-72 rounded-full bg-orange-400/10 blur-3xl" />

                        <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-linear-to-r from-transparent via-primary/40 to-transparent" />
                    </div>

                    <div className="relative">
                        <motion.div
                            animate={{ y: [0, -9, 0] }}
                            transition={{
                                duration: 3,
                                repeat: Infinity,
                                ease: "easeInOut",
                            }}
                            className="relative mx-auto mb-8 flex h-32 w-32 items-center justify-center rounded-4xl border border-primary/20 bg-primary/10 shadow-xl shadow-primary/10"
                        >
                            <div className="absolute inset-3 rounded-3xl border border-primary/20" />
                            <Store className="h-14 w-14 text-primary" />

                            <div className="absolute -right-2 -top-2 flex h-10 w-10 items-center justify-center rounded-full border-4 border-card bg-primary text-white">
                                <Plus className="h-5 w-5" />
                            </div>
                        </motion.div>

                        <Badge
                            variant="outline"
                            className="mb-5 rounded-full border-primary/30 bg-primary/5 px-4 py-1.5 text-primary"
                        >
                            <Sparkles className="mr-1.5 h-3.5 w-3.5" />
                            YOUR RESTAURANT JOURNEY STARTS HERE
                        </Badge>

                        <h2 className="text-3xl font-black tracking-tight sm:text-4xl">
                            Oops! No Restaurant
                            <span className="block text-primary">
                                Profile Created Yet.
                            </span>
                        </h2>

                        <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
                            You {"haven't"} created your restaurant profile yet.
                            Introduce your restaurant to hungry customers by
                            adding your restaurant details, logo, location
                            and cuisine.
                        </p>

                        <Button
                            onClick={openCreateModal}
                            size="lg"
                            className="mt-8 h-12 gap-2 rounded-xl px-7 text-base font-bold shadow-xl shadow-primary/25"
                        >
                            <Plus className="h-5 w-5" />
                            Create Your Restaurant Profile
                        </Button>

                        <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-xs text-muted-foreground">
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                Easy setup
                            </span>
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                Showcase your brand
                            </span>
                            <span className="flex items-center gap-1.5">
                                <CheckCircle2 className="h-4 w-4 text-primary" />
                                Reach more customers
                            </span>
                        </div>
                    </div>
                </motion.div>
            ) : (
                /* Existing Restaurant Profile */
                <AnimatePresence mode="wait">
                    <motion.div
                        key="restaurant-profile"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        className="space-y-6"
                    >
                        {/* Restaurant Cover */}
                        <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
                            <div className="relative h-56 overflow-hidden bg-linear-to-br from-orange-500 via-primary to-red-700 sm:h-72">
                                {profile.coverImage ? (
                                    <Image
                                        src={profile.coverImage}
                                        alt={`${profile.businessName} cover`}
                                        fill
                                        sizes="100vw"
                                        className="object-cover"
                                    />
                                ) : (
                                    <div className="absolute inset-0 flex items-center justify-center opacity-20">
                                        <Utensils className="h-40 w-40 text-white" />
                                    </div>
                                )}

                                <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/10 to-black/20" />

                                <div className="absolute left-6 top-6">
                                    <Badge className="border border-white/20 bg-black/30 text-white backdrop-blur-md hover:bg-black/40">
                                        <Sparkles className="mr-1 h-3 w-3" />
                                        Your Restaurant
                                    </Badge>
                                </div>

                                <div className="absolute bottom-7 left-6 right-6">
                                    <h2 className="text-3xl font-black text-white sm:text-4xl">
                                        {profile.businessName}
                                    </h2>

                                    <p className="mt-2 flex items-center gap-2 text-sm text-white/85">
                                        <MapPin className="h-4 w-4" />
                                        {profile.area && `${profile.area}, `}
                                        {profile.city || "Location not provided"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
                                <div className="flex items-center gap-4">
                                    <div className="-mt-16 relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-card bg-background shadow-xl">
                                        {profile.logo ? (
                                            <Image
                                                src={profile.logo}
                                                alt={`${profile.businessName} logo`}
                                                fill
                                                sizes="96px"
                                                className="object-cover"
                                            />
                                        ) : (
                                            <Store className="h-9 w-9 text-primary" />
                                        )}
                                    </div>

                                    <div className="pt-1">
                                        <p className="font-bold">
                                            {profile.businessName}
                                        </p>
                                        <p className="text-sm text-muted-foreground">
                                            Restaurant Profile
                                        </p>
                                    </div>
                                </div>

                                <Badge
                                    variant="outline"
                                    className="w-fit rounded-full border-primary/30 bg-primary/5 px-3 py-1.5 text-primary"
                                >
                                    <CheckCircle2 className="mr-1.5 h-3.5 w-3.5" />
                                    Profile Created
                                </Badge>
                            </div>
                        </div>

                        <div className="grid gap-6 lg:grid-cols-3">

                            {/* Main Details */}
                            <div className="space-y-6 lg:col-span-2">
                                <section className="rounded-2xl border bg-card p-6 shadow-sm">
                                    <SectionTitle
                                        icon={<Store />}
                                        title="About Restaurant"
                                        description="Your restaurant identity"
                                    />

                                    <h3 className="mb-2 text-lg font-bold">
                                        {profile.businessName}
                                    </h3>

                                    <p className="text-sm leading-7 text-muted-foreground">
                                        {profile.description || "No description added yet."}
                                    </p>
                                </section>

                                <section className="rounded-2xl border bg-card p-6 shadow-sm">
                                    <SectionTitle
                                        icon={<Phone />}
                                        title="Contact Information"
                                        description="How customers can reach you"
                                    />

                                    <div className="grid gap-4 sm:grid-cols-2">
                                        <InfoCard
                                            icon={<Phone />}
                                            label="Phone Number"
                                            value={profile.phone}
                                        />
                                        <InfoCard
                                            icon={<Mail />}
                                            label="Business Email"
                                            value={profile.email}
                                        />
                                    </div>
                                </section>

                                <section className="rounded-2xl border bg-card p-6 shadow-sm">
                                    <SectionTitle
                                        icon={<MapPin />}
                                        title="Restaurant Location"
                                        description="Your restaurant address"
                                    />

                                    <div className="space-y-4">
                                        <InfoCard
                                            icon={<MapPin />}
                                            label="Street Address"
                                            value={profile.address}
                                        />

                                        <div className="grid gap-4 sm:grid-cols-2">
                                            <InfoCard
                                                icon={<Globe />}
                                                label="City"
                                                value={profile.city}
                                            />
                                            <InfoCard
                                                icon={<MapPin />}
                                                label="Area"
                                                value={profile.area}
                                            />
                                        </div>
                                    </div>
                                </section>

                                <section className="rounded-2xl border bg-card p-6 shadow-sm">
                                    <SectionTitle
                                        icon={<ChefHat />}
                                        title="Cuisine Types"
                                        description="What your restaurant serves"
                                    />

                                    <div className="flex flex-wrap gap-2">
                                        {profile.cuisineTypes.length > 0 ? (
                                            profile.cuisineTypes.map((cuisine) => (
                                                <Badge
                                                    key={cuisine}
                                                    variant="outline"
                                                    className="rounded-full border-primary/20 bg-primary/5 px-4 py-2 text-primary"
                                                >
                                                    {cuisine}
                                                </Badge>
                                            ))
                                        ) : (
                                            <p className="text-sm text-muted-foreground">
                                                No cuisine types selected.
                                            </p>
                                        )}
                                    </div>
                                </section>
                            </div>

                            {/* Sidebar */}
                            <div className="space-y-6">
                                <section className="rounded-2xl border bg-card p-6 shadow-sm">
                                    <SectionTitle
                                        icon={<Clock />}
                                        title="Opening Hours"
                                        description="Your operating hours"
                                    />

                                    <div className="space-y-3">
                                        <div className="rounded-xl bg-muted/50 p-4">
                                            <p className="text-xs text-muted-foreground">
                                                Opens At
                                            </p>
                                            <p className="mt-1 text-xl font-bold">
                                                {profile.openingHours.open || "Not set"}
                                            </p>
                                        </div>

                                        <div className="rounded-xl bg-muted/50 p-4">
                                            <p className="text-xs text-muted-foreground">
                                                Closes At
                                            </p>
                                            <p className="mt-1 text-xl font-bold">
                                                {profile.openingHours.close || "Not set"}
                                            </p>
                                        </div>
                                    </div>
                                </section>

                                <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-primary to-orange-600 p-6 text-white shadow-xl shadow-primary/20">
                                    <div className="absolute -right-8 -top-8 opacity-15">
                                        <Flame className="h-36 w-36" />
                                    </div>

                                    <div className="relative">
                                        <Sparkles className="mb-4 h-7 w-7" />

                                        <h3 className="text-lg font-black">
                                            Your Restaurant, Your Brand!
                                        </h3>

                                        <p className="mt-2 text-sm leading-6 text-white/85">
                                            Keep your restaurant information
                                            accurate and up to date so customers
                                            can find and connect with you.
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </AnimatePresence>
            )}

            {/* Create / Edit Modal */}
            <Dialog
                open={modalOpen}
                onOpenChange={(open) => {
                    if (!open) closeModal();
                }}
            >
                <DialogContent className="max-h-[90vh] max-w-3xl overflow-y-auto rounded-2xl p-0">
                    <div className="sticky top-0 z-20 border-b bg-background/95 px-6 py-5 backdrop-blur-xl">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2 text-xl font-black">
                                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                    {profile ? (
                                        <Pencil className="h-4 w-4" />
                                    ) : (
                                        <Store className="h-4 w-4" />
                                    )}
                                </span>

                                {profile
                                    ? "Edit Restaurant Profile"
                                    : "Create Your Restaurant Profile"}
                            </DialogTitle>

                            <DialogDescription>
                                {profile
                                    ? "Update your restaurant information below."
                                    : "Tell customers about your restaurant and make your brand stand out."}
                            </DialogDescription>
                        </DialogHeader>
                    </div>

                    <div className="space-y-7 px-6 py-6">

                        {/* Cover Image Upload */}
                        <div className="space-y-2">
                            <Label>Restaurant Cover Image</Label>

                            <label className="group relative flex h-44 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/40 transition hover:border-primary">
                                {coverPreview ? (
                                    <div
                                        className="absolute inset-0 bg-cover bg-center"
                                        style={{
                                            backgroundImage: `url(${coverPreview})`,
                                        }}
                                    />
                                ) : draft.coverImage ? (
                                    <Image
                                        src={draft.coverImage}
                                        alt="Restaurant cover preview"
                                        fill
                                        sizes="(max-width: 768px) 100vw, 700px"
                                        className="object-cover"
                                    />
                                ) : null}

                                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-black/40 text-white transition group-hover:bg-black/55">
                                    <Camera className="h-7 w-7" />
                                    <span className="text-sm font-semibold">
                                        Upload Cover Image
                                    </span>
                                    <span className="text-xs text-white/80">
                                        Recommended: Wide landscape image
                                    </span>
                                </div>

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleImageChange(e, "cover")}
                                />
                            </label>
                        </div>

                        {/* Logo Upload */}
                        <div className="flex items-center gap-5">
                            <label className="relative flex h-24 w-24 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border-2 border-dashed border-border bg-muted/50 transition hover:border-primary">
                                {logoPreview ? (
                                    <div
                                        className="absolute inset-0 bg-cover bg-center"
                                        style={{
                                            backgroundImage: `url(${logoPreview})`,
                                        }}
                                    />
                                ) : draft.logo ? (
                                    <Image
                                        src={draft.logo}
                                        alt="Restaurant logo preview"
                                        fill
                                        sizes="96px"
                                        className="object-cover"
                                    />
                                ) : (
                                    <Store className="h-8 w-8 text-muted-foreground" />
                                )}

                                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-white opacity-0 transition hover:opacity-100">
                                    <Camera className="h-5 w-5" />
                                </div>

                                <input
                                    type="file"
                                    accept="image/*"
                                    className="hidden"
                                    onChange={(e) => handleImageChange(e, "logo")}
                                />
                            </label>

                            <div>
                                <p className="font-semibold">Restaurant Logo</p>
                                <p className="mt-1 text-xs leading-5 text-muted-foreground">
                                    Upload your restaurant logo.
                                    JPG, PNG or WEBP, maximum 5MB.
                                </p>
                            </div>
                        </div>

                        {/* Basic Details */}
                        <div className="space-y-4">
                            <SectionTitle
                                icon={<Store />}
                                title="Basic Information"
                                description="Introduce your restaurant"
                            />

                            <div className="space-y-2">
                                <Label>Restaurant Name *</Label>
                                <Input
                                    value={draft.businessName}
                                    onChange={(e) =>
                                        updateField("businessName", e.target.value)
                                    }
                                    placeholder="e.g. Pizza Paradise"
                                    className="h-11 rounded-xl"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea
                                    value={draft.description}
                                    onChange={(e) =>
                                        updateField("description", e.target.value)
                                    }
                                    placeholder="Tell customers what makes your restaurant special..."
                                    rows={4}
                                    className="resize-none rounded-xl"
                                />
                            </div>
                        </div>

                        {/* Contact Details */}
                        <div className="space-y-4">
                            <SectionTitle
                                icon={<Phone />}
                                title="Contact Information"
                                description="Your restaurant contact details"
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Phone Number *</Label>
                                    <Input
                                        value={draft.phone}
                                        onChange={(e) =>
                                            updateField("phone", e.target.value)
                                        }
                                        placeholder="+880 1XXXXXXXXX"
                                        className="h-11 rounded-xl"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Business Email</Label>
                                    <Input
                                        type="email"
                                        value={draft.email}
                                        onChange={(e) =>
                                            updateField("email", e.target.value)
                                        }
                                        placeholder="restaurant@example.com"
                                        className="h-11 rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Location */}
                        <div className="space-y-4">
                            <SectionTitle
                                icon={<MapPin />}
                                title="Restaurant Location"
                                description="Where customers can find you"
                            />

                            <div className="space-y-2">
                                <Label>Street Address *</Label>
                                <Textarea
                                    value={draft.address}
                                    onChange={(e) =>
                                        updateField("address", e.target.value)
                                    }
                                    placeholder="Enter your complete restaurant address"
                                    rows={2}
                                    className="resize-none rounded-xl"
                                />
                            </div>

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>City</Label>
                                    <Input
                                        value={draft.city}
                                        onChange={(e) =>
                                            updateField("city", e.target.value)
                                        }
                                        placeholder="e.g. Dhaka"
                                        className="h-11 rounded-xl"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Area</Label>
                                    <Input
                                        value={draft.area}
                                        onChange={(e) =>
                                            updateField("area", e.target.value)
                                        }
                                        placeholder="e.g. Dhanmondi"
                                        className="h-11 rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Cuisine */}
                        <div className="space-y-4">
                            <SectionTitle
                                icon={<ChefHat />}
                                title="Cuisine Types"
                                description="Select all that apply"
                            />

                            <div className="flex flex-wrap gap-2">
                                {cuisineOptions.map((cuisine) => {
                                    const selected = draft.cuisineTypes.includes(cuisine);

                                    return (
                                        <button
                                            key={cuisine}
                                            type="button"
                                            onClick={() => toggleCuisine(cuisine)}
                                            className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
                                                selected
                                                    ? "border-primary bg-primary text-primary-foreground shadow-sm"
                                                    : "border-border bg-background text-muted-foreground hover:border-primary/50"
                                            }`}
                                        >
                                            {selected && (
                                                <CheckCircle2 className="mr-1.5 inline h-3.5 w-3.5" />
                                            )}
                                            {cuisine}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        {/* Opening Hours */}
                        <div className="space-y-4">
                            <SectionTitle
                                icon={<Clock />}
                                title="Opening Hours"
                                description="Set your restaurant's daily operating hours"
                            />

                            <div className="grid gap-4 sm:grid-cols-2">
                                <div className="space-y-2">
                                    <Label>Opening Time</Label>
                                    <Input
                                        type="time"
                                        value={draft.openingHours.open}
                                        onChange={(e) =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                openingHours: {
                                                    ...prev.openingHours,
                                                    open: e.target.value,
                                                },
                                            }))
                                        }
                                        className="h-11 rounded-xl"
                                    />
                                </div>

                                <div className="space-y-2">
                                    <Label>Closing Time</Label>
                                    <Input
                                        type="time"
                                        value={draft.openingHours.close}
                                        onChange={(e) =>
                                            setDraft((prev) => ({
                                                ...prev,
                                                openingHours: {
                                                    ...prev.openingHours,
                                                    close: e.target.value,
                                                },
                                            }))
                                        }
                                        className="h-11 rounded-xl"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Modal Footer */}
                    <div className="sticky bottom-0 flex flex-col-reverse gap-3 border-t bg-background/95 px-6 py-4 backdrop-blur-xl sm:flex-row sm:justify-end">
                        <Button
                            variant="outline"
                            onClick={closeModal}
                            disabled={saving}
                            className="rounded-xl"
                        >
                            Cancel
                        </Button>

                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="rounded-xl shadow-lg shadow-primary/20"
                        >
                            {saving ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <Save className="mr-2 h-4 w-4" />
                            )}

                            {saving
                                ? "Saving..."
                                : profile
                                    ? "Save Changes"
                                    : "Create Restaurant Profile"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}

function SectionTitle({
    icon,
    title,
    description,
}: {
    icon: React.ReactNode;
    title: string;
    description: string;
}) {
    return (
        <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&>svg]:h-5 [&>svg]:w-5">
                {icon}
            </div>

            <div>
                <h3 className="font-bold">{title}</h3>
                <p className="text-xs text-muted-foreground">
                    {description}
                </p>
            </div>
        </div>
    );
}

function InfoCard({
    icon,
    label,
    value,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary [&>svg]:h-4 [&>svg]:w-4">
                {icon}
            </div>

            <div className="min-w-0">
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="mt-1 text-sm font-semibold">
                    {value || "Not provided"}
                </p>
            </div>
        </div>
    );
}
