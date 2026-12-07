import { Order } from "../types/order";

const STORAGE_KEY = "orders";

// Get all orders
export function getOrders(): Order[] {
  if (typeof window === "undefined") {
    return [];
  }

  const data = localStorage.getItem(STORAGE_KEY);

  return data ? (JSON.parse(data) as Order[]) : [];
}

// Add order
export function addOrder(order: Order): Order[] {
  const orders = getOrders();

  const updatedOrders = [...orders, order];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));

  return updatedOrders;
}

// Update order
export function updateOrder(updatedOrder: Order): Order[] {
  const orders = getOrders();

  const updatedOrders = orders.map((order) =>
    order.id === updatedOrder.id ? updatedOrder : order,
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));

  return updatedOrders;
}

// Delete order
export function deleteOrder(id: string): Order[] {
  const orders = getOrders();

  const updatedOrders = orders.filter((order) => order.id !== id);

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedOrders));

  return updatedOrders;
}
