
import type {
    CatalogItem,
    NewCatalogItem,
  } from "../types/category";
  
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
  
      return JSON.parse(savedData) as CatalogItem[];
    } catch (error) {
      console.error("Error loading items:", error);
      return [];
    }
  }
  
  // Save items
  export function saveItems(items: CatalogItem[]): void {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(items)
    );
  }
  
  // Add new category or promotion
  export function addItem(
    item: NewCatalogItem
  ): CatalogItem[] {
    const items = getItems();
  
    const newItem: CatalogItem = {
      ...item,
      id: crypto.randomUUID(),
    };
  
    const updatedItems = [...items, newItem];
  
    saveItems(updatedItems);
  
    return updatedItems;
  }
  
  // Update category or promotion
  export function updateItem(
    updatedItem: CatalogItem
  ): CatalogItem[] {
    const items = getItems();
  
    const updatedItems = items.map((item) =>
      item.id === updatedItem.id ? updatedItem : item
    );
  
    saveItems(updatedItems);
  
    return updatedItems;
  }
  
  // Delete category or promotion
  export function deleteItem(id: string): CatalogItem[] {
    const items = getItems();
  
    const updatedItems = items.filter(
      (item) => item.id !== id
    );
  
    saveItems(updatedItems);
  
    return updatedItems;
  }
  