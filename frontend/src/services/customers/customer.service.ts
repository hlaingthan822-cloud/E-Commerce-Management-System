import type { Customer, CustomerInput } from "./customer.types";

const STORAGE_KEY = "shopsphere_customers";

// Initial sample customers
const initialCustomers: Customer[] = [
  {
    id: "customer-001",
    name: "Aung Aung",
    email: "aungaung@example.com",
    phone: "09123456789",
    address: "Yangon, Myanmar",
    status: "Active",
    createdAt: "2026-11-20T09:00:00.000Z",
  },
  {
    id: "customer-002",
    name: "Su Su",
    email: "susu@example.com",
    phone: "09987654321",
    address: "Mandalay, Myanmar",
    status: "Active",
    createdAt: "2026-11-22T10:30:00.000Z",
  },
  {
    id: "customer-003",
    name: "Mg Mg",
    email: "mgmg@example.com",
    phone: "09456781234",
    address: "Naypyidaw, Myanmar",
    status: "Inactive",
    createdAt: "2026-11-25T08:15:00.000Z",
  },
];

// Get all customers
export function getCustomers(): Customer[] {
  if (typeof window === "undefined") return [];

  try {
    const data = localStorage.getItem(STORAGE_KEY);

    // Add sample data only when storage has never been initialized
    if (data === null) {
      saveCustomers(initialCustomers);
      return initialCustomers;
    }

    const parsed: unknown = JSON.parse(data);

    return Array.isArray(parsed) ? (parsed as Customer[]) : [];
  } catch (error) {
    console.error("Error loading customers:", error);
    return [];
  }
}

// Save customers
export function saveCustomers(customers: Customer[]): void {
  if (typeof window === "undefined") return;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
    window.dispatchEvent(new Event("customersUpdated"));
  } catch (error) {
    console.error("Error saving customers:", error);
  }
}

// Create customer
export function createCustomer(input: CustomerInput): Customer {
  const customers = getCustomers();

  const newCustomer: Customer = {
    id: crypto.randomUUID(),
    ...input,
    createdAt: new Date().toISOString(),
  };

  saveCustomers([...customers, newCustomer]);

  return newCustomer;
}

// Update customer
export function updateCustomer(id: string, input: CustomerInput): Customer[] {
  const customers = getCustomers();

  const updatedCustomers = customers.map((customer) =>
    customer.id === id ? { ...customer, ...input } : customer,
  );

  saveCustomers(updatedCustomers);

  return updatedCustomers;
}

// Delete customer
export function deleteCustomer(id: string): Customer[] {
  const customers = getCustomers();

  const updatedCustomers = customers.filter((customer) => customer.id !== id);

  saveCustomers(updatedCustomers);

  return updatedCustomers;
}
