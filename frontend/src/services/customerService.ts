import { Customer, CustomerInput } from "@/types/customer";
const STORAGE_KEY = "shopsphere_customers";

//get all customer

export function getCustomers(): Customer[] {
  if (typeof window === "undefined") return [];
  try {
    const date = localStorage.getItem(STORAGE_KEY);
    return date ? JSON.parse(date) : [];
  } catch {
    return [];
  }
}

//Save customer

export function saveCustomers(customers: Customer[]) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(customers));
}

//Create customer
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

//Update customer
export function updateCustomer(id: string, input: CustomerInput): Customer[] {
  const customers = getCustomers();
  const updatedCustomers = customers.map((customer) =>
    customer.id === id ? { ...customer, ...input } : customer,
  );
  saveCustomers(updatedCustomers);
  return updatedCustomers;
}

//Delete customer
export function deleteCustomer(id: string): Customer[] {
  const customers = getCustomers();
  const updatedCustomers = customers.filter((customer) => customer.id !== id);
  saveCustomers(updatedCustomers);
  return updatedCustomers;
}
