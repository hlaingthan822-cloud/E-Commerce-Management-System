import type { Order } from "./order.types";

const STORAGE_KEY = "orders";

// Save orders
function saveOrders(orders: Order[]): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(orders));
    window.dispatchEvent(new Event("ordersUpdated"));
  } catch (error) {
    console.error("Error saving orders:", error);
  }
}

// Get all orders
export function getOrders(): Order[] {
  if (typeof window === "undefined") return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);

    if (!data) return [];

    const parsed: unknown = JSON.parse(data);

    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch (error) {
    console.error("Error loading orders:", error);
    return [];
  }
}

// Add order
export function addOrder(order: Order): Order[] {
  const orders = getOrders();
  const updatedOrders = [...orders, order];

  saveOrders(updatedOrders);

  return updatedOrders;
}

// Update order
export function updateOrder(updatedOrder: Order): Order[] {
  const orders = getOrders();

  const updatedOrders = orders.map((order) =>
    order.id === updatedOrder.id ? updatedOrder : order,
  );

  saveOrders(updatedOrders);

  return updatedOrders;
}

// Delete order
export function deleteOrder(id: string): Order[] {
  const orders = getOrders();

  const updatedOrders = orders.filter((order) => order.id !== id);

  saveOrders(updatedOrders);

  return updatedOrders;
}
