import { Product } from "@/types/product";

const STORAGE_KEY = "shopsphere_products";

const initialProducts: Product[] = [
  {
    id: 1,
    name: "Dell Inspiron 15",
    category: "Laptop",
    price: 850000,
    stock: 10,
    description: "Dell Inspiron laptop",
    image: "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=400",
  },
  {
    id: 2,
    name: "HP Pavilion 15",
    category: "Laptop",
    price: 950000,
    stock: 8,
    description: "HP Pavilion laptop",
    image: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400",
  },
  {
    id: 3,
    name: "Logitech Wireless Mouse",
    category: "Accessories",
    price: 45000,
    stock: 20,
    description: "Wireless computer mouse",
    image: "https://images.unsplash.com/photo-1527814050087-3793815479db?w=400",
  },
  {
    id: 4,
    name: "Samsung Monitor 24",
    category: "Monitor",
    price: 420000,
    stock: 6,
    description: "Samsung 24 inch monitor",
    image: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400",
  },
  {
    id: 5,
    name: "Mechanical Keyboard",
    category: "Accessories",
    price: 75000,
    stock: 15,
    description: "Mechanical gaming keyboard",
    image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400",
  },
];

export const getProducts = (): Product[] => {
  if (typeof window === "undefined") return [];

  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(initialProducts));
    return initialProducts;
  }

  return JSON.parse(saved);
};

export const saveProducts = (products: Product[]) => {
  if (typeof window === "undefined") return;

  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
  window.dispatchEvent(new Event("productsUpdated"));
};

export const getNextProductId = (products: Product[]): number => {
  if (products.length === 0) return 1;
  const maxId = Math.max(...products.map((p) => Number(p.id) || 0));
  return maxId + 1;
};
