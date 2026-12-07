import type { CatalogItem, NewCatalogItem } from "./category.types";

const STORAGE_KEY = "shopsphere_catalog_v2";

// Initial sample data
const initialData: CatalogItem[] = [
  {
    id: "1",
    type: "category",
    name: "Beauty & Skincare",
    emoji: "🪴",
    status: "Active",
  },
  {
    id: "2",
    type: "category",
    name: "Cozy Stationery",
    emoji: "📝",
    status: "Active",
  },
  {
    id: "3",
    type: "category",
    name: "Home & Living",
    emoji: "🏡",
    status: "Inactive",
  },
  {
    id: "4",
    type: "category",
    name: "Fashion & Accessories",
    emoji: "🛍️",
    status: "Active",
  },
  {
    id: "5",
    type: "promo",
    code: "FLASHSALE20",
    discount: 20,
    status: "Active",
  },
];

// Generate ID
function generateId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// Get all items
export function getItems(): CatalogItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData === null) {
      saveItems(initialData);
      return initialData;
    }

    const parsed: unknown = JSON.parse(savedData);

    if (!Array.isArray(parsed)) {
      saveItems(initialData);
      return initialData;
    }

    return parsed as CatalogItem[];
  } catch (error) {
    console.error("Error loading categories:", error);
    return [];
  }
}

// Save all items
export function saveItems(items: CatalogItem[]): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));

    window.dispatchEvent(new Event("categoriesUpdated"));

    return true;
  } catch (error) {
    console.error("Error saving categories:", error);
    return false;
  }
}

// Check duplicate category name
function checkDuplicateCategory(
  items: CatalogItem[],
  name: string,
  excludeId?: string,
): boolean {
  const normalizedName = name.trim().toLowerCase();

  return items.some(
    (item) =>
      item.type === "category" &&
      item.id !== excludeId &&
      item.name.trim().toLowerCase() === normalizedName,
  );
}

// Check duplicate promotion code
function checkDuplicatePromo(
  items: CatalogItem[],
  code: string,
  excludeId?: string,
): boolean {
  const normalizedCode = code.trim().toUpperCase();

  return items.some(
    (item) =>
      item.type === "promo" &&
      item.id !== excludeId &&
      item.code.trim().toUpperCase() === normalizedCode,
  );
}

// Add new category or promotion
export function addItem(item: NewCatalogItem): CatalogItem[] {
  const items = getItems();

  // Duplicate category check
  if (item.type === "category" && checkDuplicateCategory(items, item.name)) {
    throw new Error("This category name already exists.");
  }

  // Duplicate promotion check
  if (item.type === "promo" && checkDuplicatePromo(items, item.code)) {
    throw new Error("This promotion code already exists.");
  }

  const newItem: CatalogItem = {
    ...item,
    id: generateId(),
  } as CatalogItem;

  const updatedItems = [...items, newItem];

  const saved = saveItems(updatedItems);

  if (!saved) {
    throw new Error("Unable to save item. Please try again.");
  }

  return updatedItems;
}

// Update category or promotion
export function updateItem(updatedItem: CatalogItem): CatalogItem[] {
  const items = getItems();

  // Duplicate category check
  if (
    updatedItem.type === "category" &&
    checkDuplicateCategory(items, updatedItem.name, updatedItem.id)
  ) {
    throw new Error("This category name already exists.");
  }

  // Duplicate promotion check
  if (
    updatedItem.type === "promo" &&
    checkDuplicatePromo(items, updatedItem.code, updatedItem.id)
  ) {
    throw new Error("This promotion code already exists.");
  }

  const exists = items.some((item) => item.id === updatedItem.id);

  if (!exists) {
    throw new Error("Item not found. Please refresh and try again.");
  }

  const updatedItems = items.map((item) =>
    item.id === updatedItem.id ? updatedItem : item,
  );

  const saved = saveItems(updatedItems);

  if (!saved) {
    throw new Error("Unable to update item. Please try again.");
  }

  return updatedItems;
}

// Delete category or promotion
export function deleteItem(id: string): CatalogItem[] {
  const items = getItems();

  const updatedItems = items.filter((item) => item.id !== id);

  const saved = saveItems(updatedItems);

  if (!saved) {
    throw new Error("Unable to delete item. Please try again.");
  }

  return updatedItems;
}
