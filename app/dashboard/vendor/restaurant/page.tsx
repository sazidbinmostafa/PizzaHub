"use client";

import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import Image from "next/image";
import { authClient } from "@/lib/auth-client";
import { toast } from "sonner";
import {
    Store,
    Pencil,
    Save,
    X,
    Loader2,
    ImagePlus,
    Clock3,
    MapPin,
    Phone,
    Mail,
    Camera,
    Plus,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { useRouter } from "next/navigation";
import { authClientFetch, protectedMutation, requireClientRole } from "@/lib/core/client";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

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
    openingHours: { open: string; close: string };
};

const initialProfile: RestaurantProfile = {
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
    openingHours: { open: "09:00", close: "22:00" },
};

type ImageField = "logo" | "coverImage";

export default function RestaurantProfilePage() {
    const { data: session, isPending } = authClient.useSession();
    const vendorId = session?.user?.id;

    const [profile, setProfile] = useState<RestaurantProfile>(initialProfile);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState<ImageField | null>(null);
    const [hasProfile, setHasProfile] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [createDialogOpen, setCreateDialogOpen] = useState(false);

    const router = useRouter()

    useEffect(() => {
        if (isPending || !vendorId || !API_URL) return;

        let cancelled = false;

        const loadProfile = async () => {
            try {
                const response = await authClientFetch(session, 
                    `${API_URL}/vendors/me?vendorId=${encodeURIComponent(vendorId)}`
                );
                const result = await response.json();

                if (!response.ok) {
                    throw new Error(result.message || "Failed to load restaurant profile.");
                }

                if (cancelled) return;

                if (result) {
                    const data = result;
                    setProfile({
                        ...initialProfile,
                        ...data,
                        openingHours: {
                            ...initialProfile.openingHours,
                            ...(data.openingHours ?? {}),
                        },
                        cuisineTypes: Array.isArray(data.cuisineTypes) ? data.cuisineTypes : [],
                    });
                    setHasProfile(true);
                } else {
                    setProfile(initialProfile);
                    setHasProfile(false);
                    setCreateDialogOpen(true);
                }
            } catch (error) {
                if (!cancelled) {
                    toast.error(error instanceof Error ? error.message : "Could not load restaurant profile.");
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };

        void loadProfile();

        return () => {
            cancelled = true;
        };
    }, [vendorId, isPending, session]);

    const updateField = (field: keyof RestaurantProfile, value: string) => {
        setProfile((current) => ({ ...current, [field]: value }));
    };

    const updateOpeningHours = (field: "open" | "close", value: string) => {
        setProfile((current) => ({
            ...current,
            openingHours: { ...current.openingHours, [field]: value },
        }));
    };

    const handleImageUpload = async (
        field: ImageField,
        event: ChangeEvent<HTMLInputElement>
    ) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (!file.type.startsWith("image/")) {
            toast.error("Please select a valid image.");
            return;
        }

        if (file.size > MAX_IMAGE_SIZE) {
            toast.error("Image size must be 5MB or less.");
            return;
        }

        try {
            setUploading(field);

            const body = new FormData();
            body.append("image", file);

            const response = await fetch("/api/imgBB", {
                method: "POST",
                body,
            });
            const result = await response.json();

            if (!response.ok || !result.imageUrl) {
                throw new Error(result.message || "Image upload failed.");
            }

            setProfile((current) => ({ ...current, [field]: result.imageUrl }));
            toast.success(field === "logo" ? "Restaurant logo uploaded." : "Cover image uploaded.");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not upload image.");
        } finally {
            setUploading(null);
        }
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!vendorId) {
            toast.error("Please sign in first.");
            return;
        }

        if (!profile.businessName.trim() || !profile.email.trim() || !profile.phone.trim() || !profile.description.trim()) {
            toast.error("Please complete the required restaurant details.");
            return;
        }

        try {
            setSaving(true);

            const updatedProfile = {
                    ...profile,
                    businessName: profile.businessName.trim(),
                    description: profile.description.trim(),
                    email: profile.email.trim(),
                    phone: profile.phone.trim(),
                    isPremium: false,
                    vendorId,
                }

            const response = await protectedMutation(session, `${API_URL}/vendors/me`, "PATCH", updatedProfile);

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Failed to save restaurant profile.");
            }

            const saved = result?.data ?? profile;
            setProfile({
                ...initialProfile,
                ...saved,
                openingHours: {
                    ...initialProfile.openingHours,
                    ...(saved.openingHours ?? {}),
                },
                cuisineTypes: Array.isArray(saved.cuisineTypes) ? saved.cuisineTypes : [],
            });

            setHasProfile(true);
            setEditMode(false);
            setCreateDialogOpen(false);
            toast.success("Restaurant profile saved successfully!");
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Could not save restaurant profile.");
        } finally {
            setSaving(false);
        }
    };

    const cancelEditing = () => {
        setEditMode(false);
        // Reload the saved version so unsaved changes are discarded.
        if (!vendorId || !API_URL) return;

        authClientFetch(session, `${API_URL}/vendors/me?vendorId=${encodeURIComponent(vendorId)}`)
            .then((response) => response.json())
            .then((result) => {
                if (result?.data) {
                    const data = result.data;
                    setProfile({
                        ...initialProfile,
                        ...data,
                        openingHours: {
                            ...initialProfile.openingHours,
                            ...(data.openingHours ?? {}),
                        },
                        cuisineTypes: Array.isArray(data.cuisineTypes) ? data.cuisineTypes : [],
                    });
                }
            })
            .catch(() => toast.error("Could not reload your saved profile."));
    };

    if (isPending || (vendorId && loading && API_URL)) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="size-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!vendorId) {
        router.push("/sign-in")
    }


    const canEdit = editMode;

    if(!isPending){
        requireClientRole(session, "vendor")
    }

    return (
        <div className="mx-auto max-w-5xl space-y-8 pb-10">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                    <div className="mb-2 flex items-center gap-2 text-primary">
                        <Store className="size-5" />
                        <span className="text-sm font-semibold">Restaurant Management</span>
                    </div>
                    <h1 className="text-3xl font-bold tracking-tight">Restaurant Profile</h1>
                    <p className="mt-2 text-sm text-muted-foreground">
                        Manage your restaurant information, photos, contact details, and opening hours.
                    </p>
                </div>

                {hasProfile && !editMode && (
                    <Button onClick={() => setEditMode(true)}>
                        <Pencil className="mr-1 size-4" />
                        Edit
                    </Button>
                )}
            </div>

            {hasProfile && (
                <div className="relative h-52 overflow-hidden rounded-2xl border bg-muted sm:h-64">
                    {
                        profile.coverImage ?
                            <Image
                                src={profile.coverImage}
                                alt={`${profile.businessName} cover`}
                                fill
                                sizes="(max-width: 768px) 100vw, 960px"
                                className="object-cover"
                            /> :
                            <div className="bg-primary/10 backdrop-blur-3xl max-w-3xl"></div>
                    }
                    <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />
                    <div className="absolute bottom-5 left-5 flex items-end gap-4">
                        {profile.logo && (
                            <div className="relative size-20 overflow-hidden rounded-2xl border-2 border-white bg-white shadow-lg">
                                <Image
                                    src={profile.logo}
                                    alt={`${profile.businessName} logo`}
                                    fill
                                    sizes="80px"
                                    className="object-cover"
                                />
                            </div>
                        )}
                        <div className="pb-1 text-white">
                            <h2 className="text-2xl font-bold">{profile.businessName}</h2>
                            <p className="text-sm text-white/80">{[profile.area, profile.city].filter(Boolean).join(", ")}</p>
                        </div>
                    </div>
                </div>
            )}

            {!hasProfile && (
                <div className="rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-8 text-center">
                    <Store className="mx-auto mb-4 size-12 text-primary" />
                    <h2 className="text-xl font-bold">Create Your Restaurant Profile</h2>
                    <p className="mx-auto mt-2 max-w-lg text-sm text-muted-foreground">
                        Add your restaurant details and photos to start managing your menu and receiving orders.
                    </p>
                </div>
            )}

            {canEdit && (
                <form onSubmit={handleSubmit} className="space-y-6">

                    {/* Basic details */}
                    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold">Basic Information</h2>
                            <p className="text-sm text-muted-foreground">Introduce your restaurant to customers.</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="businessName">Restaurant Name *</Label>
                            <Input id="businessName" value={profile.businessName} onChange={(e) => updateField("businessName", e.target.value)} required disabled={!canEdit} placeholder="Enter restaurant name" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="description">Description *</Label>
                            <Textarea id="description" required rows={4} value={profile.description} onChange={(e) => updateField("description", e.target.value)} disabled={!canEdit} placeholder="Tell customers about your restaurant..." />
                        </div>
                    </section>
                    {/* Restaurant photos */}
                    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold">Restaurant Images</h2>
                            <p className="text-sm text-muted-foreground">Upload a logo and a cover photo for your restaurant. Maximum 5MB each.</p>
                        </div>

                        <div className="grid gap-6 md:grid-cols-2">
                            {([
                                { field: "logo", title: "Restaurant Logo", hint: "Square image recommended" },
                                { field: "coverImage", title: "Cover Image", hint: "Wide landscape image recommended" },
                            ] as const).map(({ field, title, hint }) => (
                                <div key={field} className="space-y-3">
                                    <Label>{title}</Label>
                                    <div className={`relative overflow-hidden rounded-xl border bg-muted ${field === "logo" ? "aspect-square max-w-xs" : "aspect-video"}`}>
                                        {profile[field] ? (
                                            <Image
                                                src={profile[field]}
                                                alt={title}
                                                fill
                                                sizes={field === "logo" ? "320px" : "(max-width: 768px) 100vw, 480px"}
                                                className="object-cover"
                                            />
                                        ) : (
                                            <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
                                                <ImagePlus className="size-9" />
                                                <span className="text-sm">No image uploaded</span>
                                            </div>
                                        )}
                                        {uploading === field && (
                                            <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-white">
                                                <Loader2 className="size-7 animate-spin" />
                                            </div>
                                        )}
                                    </div>
                                    <p className="text-xs text-muted-foreground">{hint}</p>
                                    <div className="flex flex-wrap gap-2">
                                        <label
                                            htmlFor={`${field}-upload`}
                                            className={`inline-flex h-10 cursor-pointer items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground ${uploading !== null ? "pointer-events-none opacity-50" : ""}`}
                                        >
                                            <Camera className="mr-2 size-4" />
                                            {profile[field] ? "Change Image" : "Upload Image"}
                                        </label>
                                        {profile[field] && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                disabled={uploading !== null}
                                                onClick={() => setProfile((current) => ({ ...current, [field]: "" }))}
                                            >
                                                <X className="mr-2 size-4" />
                                                Remove
                                            </Button>
                                        )}
                                        <input
                                            id={`${field}-upload`}
                                            type="file"
                                            accept="image/png,image/jpeg,image/webp"
                                            className="hidden"
                                            disabled={uploading !== null}
                                            onChange={(event) => handleImageUpload(field, event)}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>

                    {/* Contact */}
                    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold">Contact Information</h2>
                            <p className="text-sm text-muted-foreground">How customers can reach your restaurant.</p>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address *</Label>
                                <Input id="email" type="email" value={profile.email} onChange={(e) => updateField("email", e.target.value)} required disabled={!canEdit} placeholder="restaurant@example.com" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="phone">Phone Number *</Label>
                                <Input id="phone" type="tel" value={profile.phone} onChange={(e) => updateField("phone", e.target.value)} required disabled={!canEdit} placeholder="+1" />
                            </div>
                        </div>
                    </section>

                    {/* Location */}
                    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold">Restaurant Location</h2>
                            <p className="text-sm text-muted-foreground">Where customers can find your restaurant.</p>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="address">Street Address *</Label>
                            <Textarea id="address" rows={2} value={profile.address} onChange={(e) => updateField("address", e.target.value)} disabled={!canEdit} placeholder="Enter restaurant address" required />
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="city">City *</Label>
                                <Input id="city" value={profile.city} onChange={(e) => updateField("city", e.target.value)} required disabled={!canEdit} placeholder="Enter city" />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="area">Area</Label>
                                <Input id="area" value={profile.area} onChange={(e) => updateField("area", e.target.value)} disabled={!canEdit} placeholder="Enter area" />
                            </div>
                        </div>
                    </section>

                    {/* Cuisine and hours */}
                    {/* Cuisine Types */}
                    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold">Cuisine Types</h2>
                            <p className="text-sm text-muted-foreground">
                                Select the pizza styles and cuisines your restaurant offers.
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {[
                                "Italian Pizza",
                                "New York Style Pizza",
                                "Vegetarian Pizza",
                                "Italian Cuisine",
                                "Mexican Cuisine",
                                "Fast Food",
                                "Pasta",
                                "Sides & Appetizers",
                                "Desserts",
                            ].map((cuisine) => {
                                const isSelected = profile.cuisineTypes.includes(cuisine);

                                return (
                                    <button
                                        key={cuisine}
                                        type="button"
                                        disabled={!canEdit}
                                        onClick={() =>
                                            setProfile((current) => ({
                                                ...current,
                                                cuisineTypes: isSelected
                                                    ? current.cuisineTypes.filter(
                                                        (item) => item !== cuisine
                                                    )
                                                    : [...current.cuisineTypes, cuisine],
                                            }))
                                        }
                                        className={`rounded-full border px-4 py-2 text-sm font-medium transition-all ${isSelected
                                                ? "border-primary bg-primary text-primary-foreground"
                                                : "border-border bg-background hover:border-primary hover:text-primary"
                                            } ${!canEdit ? "cursor-default" : "cursor-pointer"}`}
                                    >
                                        {cuisine}
                                    </button>
                                );
                            })}
                        </div>

                        <p className="text-xs text-muted-foreground">
                            {profile.cuisineTypes.length} cuisine(s) selected
                        </p>
                    </section>

                    <section className="space-y-5 rounded-2xl border bg-card p-5 sm:p-6">
                        <div>
                            <h2 className="text-lg font-semibold">Opening Hours</h2>
                            <p className="text-sm text-muted-foreground">Set your daily operating hours.</p>
                        </div>
                        <div className="grid gap-5 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="open">Opening Time</Label>
                                <Input id="open" type="time" value={profile.openingHours.open} onChange={(e) => updateOpeningHours("open", e.target.value)} disabled={!canEdit} required />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="close">Closing Time</Label>
                                <Input id="close" type="time" value={profile.openingHours.close} onChange={(e) => updateOpeningHours("close", e.target.value)} disabled={!canEdit} required />
                            </div>
                        </div>
                    </section>

                    {canEdit && (
                        <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
                            {hasProfile && (
                                <Button className="p-5 text-base" type="button" variant="outline" onClick={cancelEditing} disabled={saving || uploading !== null}>
                                    <X className="mr-2 size-4" />
                                    Cancel
                                </Button>
                            )}
                            <Button className="p-5 text-base" type="submit" disabled={saving || uploading !== null}>
                                {saving ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Save className="mr-2 size-4" />}
                                {saving ? "Saving..." : hasProfile ? "Save Changes" : "Create Restaurant Profile"}
                            </Button>
                        </div>
                    )}
                </form>
            )}

            {/* Read-only details when viewing a saved profile */}
            {hasProfile && !editMode && (
                <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                        <MapPin className="mt-0.5 size-5 text-primary" />
                        <div>
                            <p className="text-sm font-semibold">Location</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {[profile.address, profile.area, profile.city].filter(Boolean).join(", ") || "Not provided"}
                            </p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                        <Phone className="mt-0.5 size-5 text-primary" />
                        <div>
                            <p className="text-sm font-semibold">Phone</p>
                            <p className="mt-1 text-sm text-muted-foreground">{profile.phone || "Not provided"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                        <Mail className="mt-0.5 size-5 text-primary" />
                        <div>
                            <p className="text-sm font-semibold">Email</p>
                            <p className="mt-1 text-sm text-muted-foreground">{profile.email || "Not provided"}</p>
                        </div>
                    </div>
                    <div className="flex items-start gap-3 rounded-xl border bg-card p-4">
                        <Clock3 className="mt-0.5 size-5 text-primary" />
                        <div>
                            <p className="text-sm font-semibold">Opening Hours</p>
                            <p className="mt-1 text-sm text-muted-foreground">
                                {profile.openingHours.open} – {profile.openingHours.close}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <div className="mb-2 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                            <Store className="size-6" />
                        </div>
                        <DialogTitle>Create Your Restaurant Profile</DialogTitle>
                        <DialogDescription>
                            You {"haven't"} created a restaurant profile yet. Set up your restaurant details and upload its logo and cover image to get started.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button className="w-full" onClick={() => {
                            setCreateDialogOpen(false);
                            setEditMode(true);
                        }}>
                            <Plus className="mr-2 size-4" />
                            Create Restaurant Profile
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

