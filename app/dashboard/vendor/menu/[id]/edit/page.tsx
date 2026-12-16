"use client";

import {
    ChangeEvent,
    FormEvent,
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "motion/react";
import {
    ArrowLeft,
    ImagePlus,
    Loader2,
    Save,
    Store,
    Upload,
    X,
} from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

const API_URL = process.env.NEXT_PUBLIC_API_URL;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const CATEGORIES = [
    "Pizza",
    "Burger",
    "Pasta",
    "Chicken",
    "Sandwich",
    "Appetizer",
    "Sides",
    "Dessert",
    "Beverages",
    "Other",
] as const;

type MenuItemStatus = "pending" | "approved" | "rejected" | "inactive";

interface MenuItem {
    _id: string;
    vendorId: string;
    itemName: string;
    category: string;
    description: string;
    price: number;
    location: string;
    images: string[];
    status: MenuItemStatus;
    createdAt?: string;
}

interface MenuItemForm {
    itemName: string;
    category: string;
    description: string;
    price: string;
    location: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function getMenuItems(value: unknown): MenuItem[] {
    let rows: unknown[] = [];

    if (Array.isArray(value)) {
        rows = value;
    } else if (isRecord(value)) {
        if (Array.isArray(value.data)) {
            rows = value.data;
        } else if (Array.isArray(value.menuItems)) {
            rows = value.menuItems;
        } else if (isRecord(value.data) && Array.isArray(value.data.menuItems)) {
            rows = value.data.menuItems;
        }
    }

    return rows.filter(isRecord).map((row) => ({
        _id: String(row._id ?? ""),
        vendorId: String(row.vendorId ?? ""),
        itemName: String(row.itemName ?? ""),
        category: String(row.category ?? "Other"),
        description: String(row.description ?? ""),
        price: Number(row.price ?? 0),
        location: String(row.location ?? ""),
        images: Array.isArray(row.images)
            ? row.images.filter((image): image is string => typeof image === "string")
            : typeof row.images === "string" && row.images
                ? [row.images]
                : [],
        status: (
            ["pending", "approved", "rejected", "inactive"].includes(
                String(row.status),
            )
                ? String(row.status)
                : "pending"
        ) as MenuItemStatus,
        createdAt: typeof row.createdAt === "string" ? row.createdAt : undefined,
    }));
}


function getErrorMessage(value: unknown, fallback: string): string {
    if (isRecord(value) && typeof value.message === "string") {
        return value.message;
    }
    return fallback;
}

export default function EditMenuItemPage() {
    const params = useParams<{ id: string }>();
    const itemId = params.id;
    const router = useRouter();
    const { data: session, isPending } = authClient.useSession();
    const vendorId = session?.user?.id;

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [item, setItem] = useState<MenuItem | null>(null);
    const [form, setForm] = useState<MenuItemForm>({
        itemName: "",
        category: "",
        description: "",
        price: "",
        location: "",
    });
    const [existingImage, setExistingImage] = useState<string | null>(null);
    const [selectedImage, setSelectedImage] = useState<File | null>(null);
    const [previewImage, setPreviewImage] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const imageToShow = previewImage ?? existingImage;

    const updateField = useCallback(
        (field: keyof MenuItemForm, value: string) => {
            setForm((current) => ({ ...current, [field]: value }));
        },
        [],
    );

    // Load this vendor's menu items and select the item being edited.
    // State updates happen after the network response, not synchronously in the effect.
    useEffect(() => {
        if (isPending || !vendorId || !API_URL || !itemId) return;

        let active = true;

        fetch(`${API_URL}/menu-items?vendorId=${encodeURIComponent(vendorId)}`,
            { headers: { Accept: "application/json" } },)
            .then(res => res.json())
            .then((result) => {
                if (!active) return;

                const found = getMenuItems(result).find(
                    (menuItem) => menuItem._id === itemId,
                );

                if (!found) {
                    setItem(null);
                    toast.error("Menu item not found.");
                    return;
                }

                if (found.vendorId && found.vendorId !== vendorId) {
                    setItem(null);
                    toast.error("You are not allowed to edit this menu item.");
                    return;
                }

                setItem(found);
                setForm({
                    itemName: found.itemName,
                    category: found.category,
                    description: found.description,
                    price: String(found.price),
                    location: found.location,
                });
                setExistingImage(found.images[0] ?? null);
            })
            .catch((error: unknown) => {
                if (active) {
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Failed to load menu item.",
                    );
                }
            })
            .finally(() => {
                if (active) setLoading(false);
            });

        return () => {
            active = false;
        };
    }, [isPending, vendorId, itemId]);

    useEffect(() => {
        return () => {
            if (previewImage) URL.revokeObjectURL(previewImage);
        };
    }, [previewImage]);

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = "";

        if (!file) return;

        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            toast.error("Please select a PNG, JPG, or WEBP image.");
            return;
        }

        if (file.size > MAX_FILE_SIZE) {
            toast.error("Image size must be 5MB or less.");
            return;
        }

        if (previewImage) URL.revokeObjectURL(previewImage);
        setSelectedImage(file);
        setPreviewImage(URL.createObjectURL(file));
    };

    const removeImage = () => {
        if (previewImage) URL.revokeObjectURL(previewImage);
        setSelectedImage(null);
        setPreviewImage(null);
        setExistingImage(null);
    };

    const uploadImage = async (): Promise<string> => {
        if (!selectedImage) {
            if (existingImage) return existingImage;
            throw new Error("Please add a menu item image.");
        }

        const imageFormData = new FormData();
        imageFormData.append("image", selectedImage);

        setUploading(true);

        try {
            const response = await fetch("/api/imgBB", {
                method: "POST",
                body: imageFormData,
            });
            const result = await response.json();

            if (!response.ok || !isRecord(result) || typeof result.imageUrl !== "string") {
                throw new Error(getErrorMessage(result, "Image upload failed."));
            }

            return result.imageUrl;
        } finally {
            setUploading(false);
        }
    };

    const validateForm = (): boolean => {
        if (!form.itemName.trim()) {
            toast.error("Please enter the menu item name.");
            return false;
        }
        if (!form.description.trim()) {
            toast.error("Please enter a description.");
            return false;
        }
        if (!form.price || !Number.isFinite(Number(form.price)) || Number(form.price) <= 0) {
            toast.error("Please enter a valid price.");
            return false;
        }
        if (!form.location.trim()) {
            toast.error("Please enter the item location.");
            return false;
        }
        if (!selectedImage && !existingImage) {
            toast.error("Please add a menu item image.");
            return false;
        }
        return true;
    };

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        if (!vendorId || !API_URL || !itemId || !validateForm()) return;

        setSaving(true);

        try {
            const imageUrl = await uploadImage();

            const updatedBody = {
                vendorId,
                itemName: form.itemName.trim(),
                category: form.category,
                description: form.description.trim(),
                price: Number(form.price),
                location: form.location.trim(),
                images: [imageUrl],
            };

            const response = await fetch(
                `${API_URL}/menu-items/${encodeURIComponent(itemId)}`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(updatedBody),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(getErrorMessage(result, "Failed to update menu item."));
            }

            toast.success("Menu item updated successfully!");
            router.push("/dashboard/vendor/menu");
            router.refresh();
        } catch (error: unknown) {
            toast.error(
                error instanceof Error ? error.message : "Something went wrong.",
            );
        } finally {
            setSaving(false);
        }
    };

    const pageTitle = useMemo(
        () => (item ? `Edit ${item.itemName}` : "Edit Menu Item"),
        [item],
    );

    if (isPending) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center">
                <Loader2 className="size-8 animate-spin text-primary" />
            </div>
        );
    }

    if (!vendorId) {
        return (
            <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
                <Store className="mb-4 size-12 text-primary" />
                <h1 className="text-2xl font-bold">Sign in required</h1>
                <p className="mt-2 text-muted-foreground">
                    Please sign in with your vendor account to edit menu items.
                </p>
                <Link
                    href="/sign-in"
                    className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                    Sign In
                </Link>
            </div>
        );
    }

    if (loading) {
        return (
            <div className="flex min-h-[60vh] items-center justify-center gap-3 text-muted-foreground">
                <Loader2 className="size-6 animate-spin text-primary" />
                Loading menu item...
            </div>
        );
    }

    if (!item) {
        return (
            <div className="mx-auto max-w-xl rounded-2xl border bg-card p-8 text-center">
                <Store className="mx-auto mb-4 size-10 text-muted-foreground" />
                <h1 className="text-xl font-bold">Menu item not found</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    This item may have been deleted or may not belong to your restaurant.
                </p>
                <Link
                    href="/dashboard/vendor/menu"
                    className="mt-6 inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
                >
                    Back to Menu
                </Link>
            </div>
        );
    }

    return (
        <div className="mx-auto w-full max-w-5xl space-y-7 pb-12">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <Link
                        href="/dashboard/vendor/menu"
                        className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
                    >
                        <ArrowLeft className="size-4" />
                        Back to Menu
                    </Link>
                    <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
                        {pageTitle}
                    </h1>
                    <p className="mt-2 text-muted-foreground">
                        Update the details, price, and image of your menu item.
                    </p>
                </div>

                <div className="flex items-center gap-2 self-start rounded-full border bg-card px-3 py-1.5 text-xs font-semibold capitalize text-muted-foreground">
                    <span
                        className={`size-2 rounded-full ${item.status === "approved"
                            ? "bg-emerald-500"
                            : item.status === "rejected"
                                ? "bg-destructive"
                                : item.status === "inactive"
                                    ? "bg-muted-foreground"
                                    : "bg-amber-500"
                            }`}
                    />
                    {item.status}
                </div>
            </div>

            <motion.form
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                onSubmit={handleSubmit}
                className="flex justify-between flex-col-reverse md:flex-row gap-5"
            >
                <div className="space-y-6 rounded-3xl border bg-card p-5 shadow-sm sm:p-7 w-full md:max-w-xl lg:max-w-2xl">
                    <div>
                        <h2 className="text-lg font-bold">Item Information</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Keep your menu details accurate and appealing.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="itemName">Item Name</Label>
                        <Input
                            id="itemName"
                            value={form.itemName}
                            onChange={(event) => updateField("itemName", event.target.value)}
                            placeholder="e.g. Spicy Chicken Pizza"
                            maxLength={80}
                            required
                        />
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="category">Category</Label>
                            <select
                                id="category"
                                value={form.category}
                                onChange={(event) => updateField("category", event.target.value)}
                                className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none transition focus-visible:ring-2 focus-visible:ring-ring"
                                required
                            >
                                {CATEGORIES.map((category) => (
                                    <option key={category} value={category}>
                                        {category}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="price">Price (USD)</Label>
                            <Input
                                id="price"
                                type="number"
                                min="1"
                                step="0.01"
                                value={form.price}
                                onChange={(event) => updateField("price", event.target.value)}
                                placeholder="e.g. 450"
                                required
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="location">Availability Location</Label>
                        <Input
                            id="location"
                            value={form.location}
                            onChange={(event) => updateField("location", event.target.value)}
                            placeholder="e.g. Dhanmondi branch"
                            required
                        />
                        <p className="text-xs text-muted-foreground">
                            Mention the branch or area where customers can order this item.
                        </p>
                    </div>

                    <div className="space-y-2">
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                            id="description"
                            value={form.description}
                            onChange={(event) =>
                                updateField("description", event.target.value)
                            }
                            placeholder="Describe the ingredients, taste, and what makes this item special..."
                            rows={6}
                            maxLength={1000}
                            required
                        />
                        <p className="text-right text-xs text-muted-foreground">
                            {form.description.length}/1000
                        </p>
                    </div>

                    <div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:justify-end">
                        <Button
                            type="button"
                            variant="outline"
                            disabled={saving}
                            onClick={() => router.push("/dashboard/vendor/menu")}
                        >
                            Cancel
                        </Button>
                        <Button type="submit" disabled={saving || uploading}>
                            {saving || uploading ? (
                                <Loader2 className="mr-2 size-4 animate-spin" />
                            ) : (
                                <Save className="mr-2 size-4" />
                            )}
                            {saving || uploading
                                    ? "Saving Changes..."
                                    : "Save Changes"}
                        </Button>
                    </div>
                </div>

                <aside className="h-fit space-y-5 rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
                    <div>
                        <h2 className="font-bold">Menu Item Image</h2>
                        <p className="mt-1 text-sm text-muted-foreground">
                            Upload one clear image of this item.
                        </p>
                    </div>

                    <div className="relative aspect-square overflow-hidden rounded-2xl border bg-muted">
                        {imageToShow ? (
                            <>
                                <Image
                                    src={imageToShow}
                                    alt={form.itemName || "Menu item preview"}
                                    fill
                                    sizes="(max-width: 1024px) 100vw, 340px"
                                    className="object-cover"
                                />
                                <button
                                    type="button"
                                    onClick={removeImage}
                                    aria-label="Remove menu item image"
                                    className="absolute right-3 top-3 flex size-9 items-center justify-center rounded-full bg-black/70 text-white transition hover:bg-destructive"
                                >
                                    <X className="size-4" />
                                </button>
                            </>
                        ) : (
                            <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center text-muted-foreground">
                                <ImagePlus className="size-12" />
                                <p className="text-sm font-medium">No image selected</p>
                            </div>
                        )}
                    </div>

                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleImageChange}
                        className="hidden"
                    />

                    <Button
                        type="button"
                        variant="outline"
                        className="w-full"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload className="mr-2 size-4" />
                        {imageToShow ? "Change Image" : "Upload Image"}
                    </Button>

                    <p className="text-center text-xs text-muted-foreground">
                        PNG, JPG or WEBP. Maximum file size: 5MB.
                    </p>
                </aside>
            </motion.form>
        </div>
    );
}
