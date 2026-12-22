
"use client";

import {
  useEffect,
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";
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
  Store,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { authClient } from "@/lib/auth-client";
import { getMenuItemsCount } from "@/app/api/application";
import { authClientFetch, protectedMutation, requireClientRole } from "@/lib/core/client";


const API_URL = process.env.NEXT_PUBLIC_API_URL;

// categories list
const categories = [
  "Pizza",
  "Appetizer",
  "Sides",
  "Dessert",
  "Beverages",
  "Other",
];

// Image Requirements
const MAX_FILE_SIZE = 5 * 1024 * 1024;


interface MenuFormData {
  itemName: string;
  category: string;
  description: string;
  price: string;
  location: string;
}

type ProfileStatus = "checking" | "exists" | "missing" | "error";

// ========================================== \\
export default function AddMenuItemPage() {
  const { data: session, isPending } = authClient.useSession();

  const vendorId = session?.user?.id;
  const router = useRouter();

  const [profileStatus, setProfileStatus] =
    useState<ProfileStatus>("checking");

  const [formData, setFormData] = useState<MenuFormData>({
    itemName: "",
    category: "",
    description: "",
    price: "",
    location: "",
  });

  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [businessName, setBusinessName] = useState<string>("")
  const [isPremium, setPremium] = useState<boolean>(false)

  if (!isPending && !vendorId) {
    router.push("/sign-in")
  }

  // Check whether the logged-in vendor has a restaurant profile.
  useEffect(() => {
    if (isPending) return;

    if (!vendorId) return;

    if (!API_URL) return;

    let cancelled = false;

    const checkRestaurantProfile = async () => {
      try {
        const response = await authClientFetch(session, `${API_URL}/vendors/me?vendorId=${encodeURIComponent(vendorId)}`);
        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to check restaurant profile.");
        }

        if (cancelled) return;

        if (result) {
          setProfileStatus("exists");

          const restaurant = result;
          const vendorName = result.businessName;
          const isPremium = result.isPremium;
          console.log(isPremium)
          const location = [restaurant.area, restaurant.city]
            .filter(Boolean)
            .join(", ");
          setBusinessName(vendorName)
          setPremium(isPremium)
          setFormData((prev) => ({
            ...prev,
            location: location || restaurant.address || "",
          }));
        } else {
          setProfileStatus("missing");
        }
      } catch (error) {
        if (cancelled) return;

        console.error("Restaurant profile check:", error);
        setProfileStatus("error");
      }
    };

    void checkRestaurantProfile();

    return () => {
      cancelled = true;
    };
  }, [vendorId, isPending, retryCount, session]);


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
    const file = e.target.files?.[0];

    if (!file) return;

    e.target.value = "";

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image.");
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error("Image size must be 5MB or less.");
      return;
    }

    if (previewImage) {
      URL.revokeObjectURL(previewImage);
    }

    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const removeImage = () => {
    if (previewImage) {
      URL.revokeObjectURL(previewImage);
    }

    setSelectedImage(null);
    setPreviewImage(null);
  };

  const uploadImage = async (): Promise<string> => {
    if (!selectedImage) {
      throw new Error("Please upload a menu image.");
    }

    const imageFormData = new FormData();
    imageFormData.append("image", selectedImage);

    const response = await fetch("/api/imgBB", {
      method: "POST",
      body: imageFormData,
    });

    const result = await response.json();

    if (!response.ok || !result.imageUrl) {
      throw new Error(result.message || "Image upload failed.");
    }

    return result.imageUrl;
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

    if (!selectedImage) {
      toast.error("Please upload at least one menu image.");
      return;
    }

    const menuCountResult = await getMenuItemsCount(session, vendorId as string)

    // Check Menu Items Count and And Vendor Membership Status \\
    if (menuCountResult.count >= 3 && !isPremium) {
      toast.error("Upgrade your Plan to Add more items")
      router.push("/explore-plans")
      return
    }

    else {
      try {
        setLoading(true);

        const imageUrl = await uploadImage();

        toast.loading("Creating your menu item...", {
          id: "menu-upload",
        });
        const data = {
          ...formData,
          vendorId,
          vendorName: businessName,
          itemName: formData.itemName.trim(),
          description: formData.description.trim(),
          location: formData.location.trim(),
          price,
          image: imageUrl,
          status: "pending",
        }
        const response = await protectedMutation(session, `${API_URL}/menu-items`, "POST", data);

        const result = await response.json();

        if (!response.ok) {
          throw new Error(result.message || "Failed to create menu item.");
        }

        toast.success("Menu item submitted successfully!", {
          id: "menu-upload",
          description: "Your item is now awaiting admin approval.",
        });
        setFormData({
          itemName: "",
          category: "",
          description: "",
          price: "",
          location: "",
        })
        setSelectedImage(null);
        setPreviewImage(null);

        router.refresh();
        router.push("/dashboard/vendor/menu");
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
    }
  };

  // Authentication check
  if (!isPending && !vendorId) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <Store className="size-12 text-primary" />
        <h1 className="text-2xl font-bold">Sign In Required</h1>
        <p className="text-sm text-muted-foreground">
          Please sign in to add menu items to your restaurant.
        </p>
        <Link
          href="/sign-in"
          className="inline-flex h-11 items-center justify-center rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Sign In
        </Link>
      </div>
    );
  }

  // API configuration error
  if (!isPending && vendorId && !API_URL) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
        <AlertCircle className="mb-5 size-12 text-destructive" />
        <h1 className="text-2xl font-black">API URL Not Configured</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Set NEXT_PUBLIC_API_URL in your environment and restart the development server.
        </p>
      </div>
    );
  }

  // Wait for Better Auth to resolve the current session.
  if (isPending || profileStatus === "checking") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
        <div className="flex size-16 items-center justify-center rounded-2xl bg-primary/10">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>

        <div className="space-y-1 text-center">
          <h2 className="font-bold">Checking Restaurant Profile</h2>
          <p className="text-sm text-muted-foreground">
            Please wait while we prepare your workspace.
          </p>
        </div>
      </div>
    );
  }

  // API error state
  if (profileStatus === "error") {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center text-center">
        <div className="mb-5 flex size-20 items-center justify-center rounded-3xl bg-destructive/10 text-destructive">
          <AlertCircle className="size-10" />
        </div>

        <h1 className="text-2xl font-black tracking-tight">
          Unable to Check Your Restaurant Profile
        </h1>

        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          We {"couldn't"} connect to the server. Please check your connection
          and try again.
        </p>

        <Button
          onClick={() => setRetryCount((count) => count + 1)}
          className="mt-6 h-12 rounded-xl px-6 font-bold"
        >
          <RefreshCw className="mr-2 size-4" />
          Try Again
        </Button>
      </div>
    );
  }


  // No restaurant profile state
  if (profileStatus === "missing") {
    return (
      <div className="mx-auto flex min-h-[65vh] max-w-2xl flex-col items-center justify-center py-10 text-center">
        <div className="relative mb-7">
          <div className="absolute inset-0 scale-125 rounded-full bg-primary/10 blur-2xl" />

          <div className="relative flex size-28 items-center justify-center rounded-4xl border border-primary/20 bg-primary/10 text-primary shadow-xl shadow-primary/5">
            <Store className="size-14" />
          </div>

          <div className="absolute -right-3 -top-3 flex size-10 items-center justify-center rounded-full border-4 border-background bg-amber-500 text-white">
            <Info className="size-5" />
          </div>
        </div>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary">
          <Flame className="size-3.5" />
          RESTAURANT PROFILE REQUIRED
        </div>
        <h1 className="text-3xl font-black tracking-tight sm:text-4xl">
          Complete Your <span className="text-primary">Profile First!</span>
        </h1>

        <p className="mt-4 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
          To add a menu item, you have to complete your restaurant profile first.
          Go to the Restaurant Profile page and fill in your restaurant details
          before adding items to your menu.
        </p>

        <div className="mt-8 w-full max-w-md rounded-2xl border border-border bg-card p-5 text-left shadow-sm sm:p-6">
          <div className="flex items-start gap-3">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Store className="size-5" />
            </div>

            <div>
              <h3 className="font-bold">Restaurant Profile</h3>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Complete your restaurant information, contact details,
                location, logo, and opening hours.
              </p>
            </div>
          </div>

          <Link
            href="/dashboard/vendor/restaurant"
            className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-bold text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:bg-primary/90 hover:shadow-xl"
          >
            <Store className="size-4" />
            Go to Restaurant Profile Page
            <ArrowRight className="size-4" />
          </Link>
        </div>

        <Link
          href="/dashboard/vendor"
          className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
        >
          <ArrowLeft className="size-4" />
          Back to Dashboard
        </Link>
      </div>
    );
  }

  if(!isPending){
        requireClientRole(session, "vendor")
    }
  // Restaurant profile exists: show the Add Menu Item form.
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
                Your restaurant location is filled in automatically when
                available. You can edit it if needed.
              </p>
            </div>
          </div>
        </section>

        {/* Menu Image */}
        <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3 border-b border-border px-5 py-5 sm:px-7">
            <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ImagePlus className="size-5" />
            </div>

            <div>
              <h2 className="font-bold">Menu Item Image *</h2>
              <p className="text-xs text-muted-foreground">
                Make your food impossible to resist.
              </p>
            </div>
          </div>

          <div className="space-y-5 p-5 sm:p-7">

            {/* Image Upload & Preview Field*/}
            {!previewImage ?
              // Upload Field
              (<label
                htmlFor="image"
                className={cn(
                  "flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-background px-5 py-10 text-center transition-all hover:border-primary/50 hover:bg-primary/5",
                  (loading) &&
                  "cursor-not-allowed opacity-50"
                )}
              >
                <div className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ImagePlus className="size-7" />
                </div>

                <h3 className="font-bold">Click to upload food image</h3>

                <p className="mt-1 text-xs text-muted-foreground">
                  PNG, JPG, WEBP · Maximum 5MB
                </p>

                <p className="mt-3 text-xs font-semibold text-primary">
                  {selectedImage ? 1 : "No"} image selected
                </p>

                <input
                  id="image"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  required
                  onChange={handleImageChange}
                  disabled={loading}
                  className="sr-only"
                />
              </label>) :
              (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold">Selected Image</h3>
                  </div>

                  <div className="w-80 mx-auto">
                    <div
                      key={previewImage}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-border bg-muted"
                    >
                      <div
                        role="img"
                        aria-label={`Preview of selected menu image`}
                        className="absolute inset-0 bg-cover bg-center"
                        style={{
                          backgroundImage: `url("${previewImage}")`,
                        }}
                      />

                      <button
                        type="button"
                        onClick={() => removeImage()}
                        disabled={loading}
                        aria-label={`Remove image`}
                        className="absolute right-2 top-2 flex size-7 items-center justify-center rounded-full bg-black/70 text-white opacity-100 transition-colors hover:bg-destructive sm:opacity-0 sm:group-hover:opacity-100"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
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
            <h3 className="text-sm font-bold">Admin Approval Required</h3>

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
