export type VendorInfo = {
  businessName?: string;
  logo?: string;
  city?: string;
  area?: string;
};

export type MenuItem = {
  _id: string;
  vendorId: string;
  vendorName: string;
  itemName: string;
  category: string;
  description: string;
  price: number;
  location: string;
  image: string;
  status: "pending" | "approved" | "rejected" | "inactive";
  vendor?: VendorInfo | null;
};