interface Vendor {
    businessName?: string;
    description?: string;
    logo?: string;
    phone?: string;
    email?: string;
    address?: string;
    city?: string;
    area?: string;
}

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
  vendor?: Vendor | null;
  createdAt: string | Date;
};