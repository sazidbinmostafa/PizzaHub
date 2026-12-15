
"use client";

import { useEffect, useState, type FormEvent, type ChangeEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ImagePlus,
  X,
  Pizza,
  Flame,
  Loader2,
  Info,
  MapPin,
  UtensilsCrossed,
  Plus,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "cn";

const categories = [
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
];

const MAX_IMAGES = 5;
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const API_URL = process.env.NEXT_PUBLIC_API_URL;

interface MenuFormData {
  itemName: string;
  category: string;
  description: string;
  price: string;
  location: string;
}

export default function AddMenuItemPage() {
  const router = useRouter();

  const [formData, setFormData] = useState<MenuFormData>({
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  const [selectedImages, setSelectedImages] = useState<File[]>([]);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Clean up image previews when they are replaced or the page unmounts.
  useEffect(() => {
    return () => {
      previewImages.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [previewImages]);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);

    if (!files.length) return;

    const validFiles = files.filter((file) => {
      if (!file.type.startsWith("image/")) {
        toast.error(`${file.name} is not a valid image.`);
        return false;
      }

      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name} exceeds the 5MB limit.`);
        return false;
      }

      return true;
    });

    const remainingSlots = MAX_IMAGES - selectedImages.length;
    const acceptedFiles = validFiles.slice(0, remainingSlots);

    if (validFiles.length > remainingSlots) {
      toast.warning(`You can upload a maximum of ${MAX_IMAGES} images.`);
    }

    if (acceptedFiles.length) {
      setSelectedImages((prev) => [...prev, ...acceptedFiles]);

      setPreviewImages((prev) => [
        ...prev,
        ...acceptedFiles.map((file) => URL.createObjectURL(file)),
      ]);
    }

    // Allows selecting the same image again after removal.
    e.target.value = "";
  };

  const removeImage = (index: number) => {
    setSelectedImages((prev) => prev.filter((_, i) => i !== index));

    setPreviewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadImages = async (): Promise<string[]> => {
    const uploadedUrls: string[] = [];

    for (const image of selectedImages) {
      const formData = new FormData();
      formData.append("image", image);

      const response = await fetch("/api/imgbb", {
        method: "POST",
        body: formData,
      });

      const result = await response.json();

      if (!response.ok || !result.imageUrl) {
        throw new Error(result.message || `Failed to upload ${image.name}.`);
      }

      uploadedUrls.push(result.imageUrl);
    }

    return uploadedUrls;
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!formData.itemName.trim()) {
      toast.error("Please enter a menu item name.");
      return;
    }

    if (!formData.category) {
      toast.error("Please select a category.");
      return;
    }

    if (!formData.description.trim()) {
      toast.error("Please enter an item description.");
      return;
    }

    const price = Number(formData.price);

    if (!Number.isFinite(price) || price <= 0) {
      toast.error("Please enter a valid price.");
      return;
    }

    if (!formData.location.trim()) {
      toast.error("Please enter your restaurant location.");
      return;
    }

    if (!selectedImages.length) {
      toast.error("Please upload at least one menu image.");
      return;
    }

    if (!API_URL) {
      toast.error("API URL is not configured.");
      return;
    }

    try {
      setLoading(true);

      toast.loading("Uploading menu images...", {
        id: "menu-upload",
      });

      const imageUrls = await uploadImages();

      toast.loading("Creating your menu item...", {
        id: "menu-upload",
      });

      const response = await fetch(`${API_URL}/menu-items`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          ...formData,
          itemName: formData.itemName.trim(),
          description: formData.description.trim(),
          location: formData.location.trim(),
          price,
          images: imageUrls,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Failed to create menu item.");
      }

      toast.success("Menu item submitted successfully!", {
        id: "menu-upload",
        description: "Your item is now awaiting admin approval.",
      });

      router.push("/dashboard/vendor/menu");
      router.refresh();
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
        { id: "menu-upload" }
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-8">

      {/* Page Heading */}
      <div className="space-y-5">
        <Link
          href="/dashboard/vendor/menu"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Menu Management
        </Link>

        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
              <Flame className="size-3.5" />
              VENDOR WORKSPACE
            </div>

            <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
              Add a New <span className="text-primary">Menu Item</span>
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Bring your delicious creations to PizzaHub. Add the details,
              upload mouth-watering photos, and get ready for more orders.
            </p>
          </div>

          <div className="hidden size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary sm:flex">
            <Pizza className="size-9" />
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">

        {/* Basic Information */}
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 border-b border-border px-5 py-5 sm:px-7">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <UtensilsCrossed className="size-5" />
            </div>

            <div>
              <h2 className="font-bold">Basic Information</h2>
              <p className="text-xs text-muted-foreground">
                Tell customers what {"you're"} serving.
              </p>
            </div>
          </div>

          <div className="grid gap-5 p-5 sm:grid-cols-2 sm:p-7">

            {/* Item Name */}
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="itemName">
                Menu Item Name <span className="text-primary">*</span>
              </Label>

              <Input
                id="itemName"
                name="itemName"
                value={formData.itemName}
                onChange={handleChange}
                placeholder="e.g. Spicy Chicken Supreme Pizza"
                maxLength={100}
                required
                disabled={loading}
                className="h-12 rounded-xl bg-background"
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <Label htmlFor="category">
                Category <span className="text-primary">*</span>
              </Label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                disabled={loading}
                className="flex h-12 w-full rounded-xl border border-input bg-background px-3 text-sm outline-none transition-colors focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="" disabled>
                  Select a category
                </option>

                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Price */}
            <div className="space-y-2">
              <Label htmlFor="price">
                Price (USD) <span className="text-primary">*</span>
              </Label>

              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-bold text-muted-foreground">
                  $
                </span>

                <Input
                  id="price"
                  name="price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="14"
                  required
                  disabled={loading}
                  className="h-12 rounded-xl bg-background pl-8"
                />
              </div>
            </div>

            {/* Description */}
            <div className="space-y-2 sm:col-span-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="description">
                  Description <span className="text-primary">*</span>
                </Label>

                <span className="text-xs text-muted-foreground">
                  {formData.description.length}/500
                </span>
              </div>

              <Textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe your menu item, its ingredients, flavor, and what makes it special..."
                maxLength={500}
                required
                disabled={loading}
                className="min-h-32 resize-none rounded-xl bg-background"
              />
            </div>

            {/* Location */}
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="location">
                Restaurant Location <span className="text-primary">*</span>
              </Label>

              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />

                <Input
                  id="location"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="e.g. Seattle, WA"
                  required
                  disabled={loading}
                  className="h-12 rounded-xl bg-background pl-10"
                />
              </div>

              <p className="text-xs text-muted-foreground">
                Enter the location where customers can order this item.
              </p>
            </div>
          </div>
        </section>

        {/* Menu Images */}
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 border-b border-border px-5 py-5 sm:px-7">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ImagePlus className="size-5" />
            </div>

            <div>
              <h2 className="font-bold">Menu Images</h2>
              <p className="text-xs text-muted-foreground">
                Make your food impossible to resist.
              </p>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-7">

            {/* Upload Area */}
            <label
              htmlFor="images"
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background px-5 py-10 text-center transition-all hover:border-primary/50 hover:bg-primary/5",
                (selectedImages.length >= MAX_IMAGES || loading) &&
                  "cursor-not-allowed opacity-50"
              )}
            >
              <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <ImagePlus className="size-7" />
              </div>

              <h3 className="font-bold">
                Click to upload food images
              </h3>

              <p className="mt-1 text-xs text-muted-foreground">
                PNG, JPG, WEBP · Maximum 5MB per image
              </p>

              <p className="mt-3 text-xs font-semibold text-primary">
                {selectedImages.length}/{MAX_IMAGES} images selected
              </p>

              <input
                id="images"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleImageChange}
                disabled={loading || selectedImages.length >= MAX_IMAGES}
                className="sr-only"
              />
            </label>

            {/* Image Previews */}
            {previewImages.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold">
                    Selected Images
                  </h3>

                  <span className="text-xs text-muted-foreground">
                    {previewImages.length} of {MAX_IMAGES}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-5">
                  {previewImages.map((preview, index) => (
                    <div
                      key={preview}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <div
                        role="img"
                        aria-label={`Preview of selected menu image ${index + 1}`}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${preview}")`,
                        }}
                      />

                      {index === 0 && (
                        <span className="absolute bottom-2 left-2 rounded-md bg-primary px-2 py-1 text-[10px] font-bold text-primary-foreground">
                          Main Image
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        disabled={loading}
                        aria-label={`Remove image ${index + 1}`}
                        className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/70 text-white opacity-100 transition-colors hover:bg-destructive sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Image Tip */}
            <div className="flex gap-3 rounded-xl border border-primary/15 bg-primary/5 p-4">
              <Info className="mt-0.5 size-4 shrink-0 text-primary" />

              <p className="text-xs leading-relaxed text-muted-foreground">
                Upload clear, high-quality food photography. Your first
                image will be used as the main menu image.
              </p>
            </div>
          </div>
        </section>

        {/* Approval Information */}
        <div className="flex gap-3 rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 sm:p-5">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
            <Info className="size-5" />
          </div>

          <div>
            <h3 className="text-sm font-bold">
              Admin Approval Required
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
              Your menu item will initially have <strong>Pending</strong>{" "}
              status. It will become available in the public menu after
              an administrator approves it.
            </p>
          </div>
        </div>

        {/* Form Actions */}
        <div className="flex flex-col-reverse justify-end gap-3 border-t border-border pt-6 sm:flex-row">
          <Button
            type="button"
            variant="outline"
            disabled={loading}
            onClick={() => router.push("/dashboard/vendor/menu")}
            className="h-12 rounded-xl px-6"
          >
            Cancel
          </Button>

          <Button
            type="submit"
            disabled={loading}
            className="h-12 rounded-xl px-7 font-bold shadow-lg shadow-primary/20"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Submitting...
              </>
            ) : (
              <>
                <Plus className="mr-2 size-4" />
                Add Menu Item
                <ArrowRight className="ml-2 size-4" />
              </>
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
