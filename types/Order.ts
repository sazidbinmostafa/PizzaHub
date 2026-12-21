export type OrderStatus =
    | "pending"
    | "accepted"
    | "rejected"
    | "cancelled";

export type Order = {
  _id: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerImage: string;
  vendorId: string;
  vendorName: string;
  itemId: string;
  itemName: string;
  itemCategory: string;
  itemImage: string;
  itemPrice: number;
  deliveryDate: string;
  deliveryAddress: string;
  message: string;
  paymentMethod: string;
  paymentStatus: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string
}