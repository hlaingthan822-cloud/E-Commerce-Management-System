export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  status: "Active" | "Inactive";
}

export type CustomerInput = Omit<Customer, "id">;
