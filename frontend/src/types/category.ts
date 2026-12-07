
export type ItemStatus = "Active" | "Inactive";

// Product Category
export interface Category {
  id: string;
  type: "category";
  name: string;
  emoji: string;
  status: ItemStatus;
}

// Promotion
export interface Promotion {
  id: string;
  type: "promo";
  code: string;
  discount: number;
  status: ItemStatus;
}

// Category or Promotion
export type CatalogItem = Category | Promotion;

// New item without ID
export type NewCatalogItem =
  | Omit<Category, "id">
  | Omit<Promotion, "id">;
