export interface Order {
  id: string;
  customerName: string;
  productName: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  orderDate: string;
  paymentMethod: "Cash" | "KPay" | "WavePay";
  status: "Pending" | "Completed" | "Cancelled";
}
