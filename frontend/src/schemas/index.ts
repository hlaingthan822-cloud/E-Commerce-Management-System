import { z } from "zod";

import type { CatalogItem } from "../services/categories/category.types";
import type {
  Customer,
  CustomerInput,
} from "../services/customers/customer.types";
import type { Order } from "../services/orders/order.types";
import type { Product } from "../services/products/product.types";

// ============================================
// PRODUCT VALIDATION
// ============================================

export const productInputSchema = z.object({
  name: z.string().trim().min(1, "Product name is required."),

  category: z.string().trim().min(1, "Please select a category."),

  price: z
    .string()
    .trim()
    .min(1, "Product price is required.")
    .regex(/^\d+(\.\d+)?$/, "Enter a valid product price.")
    .transform(Number)
    .pipe(z.number().finite().positive("Price must be greater than 0.")),

  stock: z
    .string()
    .trim()
    .min(1, "Product stock is required.")
    .regex(/^\d+$/, "Stock must be a whole number and cannot be negative.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(0, "Stock must be a whole number and cannot be negative."),
    ),

  description: z.string(),
  image: z.string(),
});

export function validateProductInput(
  input: {
    name: string;
    category: string;
    price: string;
    stock: string;
    description: string;
    image: string;
  },
  products: Product[],
  editingId: number | null,
) {
  const parsed = productInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid product details.",
    };
  }

  const duplicate = products.some(
    (product) =>
      product.id !== editingId &&
      product.name.trim().toLowerCase() === parsed.data.name.toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false as const,
      error: "This product name already exists.",
    };
  }

  return {
    success: true as const,
    data: parsed.data,
  };
}

// ============================================
// CATEGORY VALIDATION
// ============================================

export const categoryInputSchema = z.object({
  name: z.string().trim().min(1, "Please enter category name."),

  emoji: z.string(),

  status: z.enum(["Active", "Inactive"]),
});

export function validateCategoryInput(
  input: {
    name: string;
    emoji: string;
    status: "Active" | "Inactive";
  },
  items: CatalogItem[],
  editingId: string | null,
) {
  const parsed = categoryInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid category details.",
    };
  }

  const duplicate = items.some(
    (item) =>
      item.type === "category" &&
      item.id !== editingId &&
      item.name.trim().toLowerCase() === parsed.data.name.toLowerCase(),
  );

  if (duplicate) {
    return {
      success: false as const,
      error: "This category name already exists.",
    };
  }

  return {
    success: true as const,
    data: parsed.data,
  };
}

// ============================================
// PROMOTION VALIDATION
// ============================================

export const promotionInputSchema = z.object({
  code: z
    .string()
    .trim()
    .min(1, "Please enter promotion code.")
    .transform((value) => value.toUpperCase()),

  discount: z
    .string()
    .trim()
    .min(1, "Please enter discount percentage.")
    .regex(/^\d+(\.\d+)?$/, "Discount must be between 1 and 100.")
    .transform(Number)
    .pipe(
      z
        .number()
        .finite()
        .min(1, "Discount must be between 1 and 100.")
        .max(100, "Discount must be between 1 and 100."),
    ),

  status: z.enum(["Active", "Inactive"]),
});

export function validatePromotionInput(
  input: {
    code: string;
    discount: string;
    status: "Active" | "Inactive";
  },
  items: CatalogItem[],
  editingId: string | null,
) {
  const parsed = promotionInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid promotion details.",
    };
  }

  const duplicate = items.some(
    (item) =>
      item.type === "promo" &&
      item.id !== editingId &&
      item.code.trim().toUpperCase() === parsed.data.code,
  );

  if (duplicate) {
    return {
      success: false as const,
      error: "This promotion code already exists.",
    };
  }

  return {
    success: true as const,
    data: parsed.data,
  };
}

// ============================================
// ORDER VALIDATION
// ============================================

export const orderInputSchema = z.object({
  customerName: z.string().trim().min(1, "Please enter customer name."),

  productName: z.string().trim().min(1, "Please enter product name."),

  quantity: z
    .string()
    .trim()
    .min(1, "Quantity is required.")
    .regex(/^\d+$/, "Quantity must be a whole number greater than 0.")
    .transform(Number)
    .pipe(
      z
        .number()
        .int()
        .min(1, "Quantity must be a whole number greater than 0."),
    ),

  unitPrice: z
    .string()
    .trim()
    .min(1, "Please enter a valid price greater than 0.")
    .regex(/^\d+(\.\d+)?$/, "Please enter a valid price greater than 0.")
    .transform(Number)
    .pipe(
      z
        .number()
        .finite()
        .positive("Please enter a valid price greater than 0."),
    ),

  orderDate: z
    .string()
    .min(1, "Order date is required.")
    .refine(
      (value) => /^\d{4}-\d{2}-\d{2}$/.test(value),
      "Please enter a valid order date.",
    ),

  paymentMethod: z.enum(["Cash", "KPay", "WavePay"]),

  status: z.enum(["Pending", "Completed", "Cancelled"]),
});

export function validateOrderInput(
  input: {
    customerName: string;
    productName: string;
    quantity: string;
    unitPrice: string;
    orderDate: string;
    paymentMethod: Order["paymentMethod"];
    status: Order["status"];
  },
  isNew: boolean,
) {
  const parsed = orderInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid order details.",
    };
  }

  if (isNew && parsed.data.orderDate < getTodayDate()) {
    return {
      success: false as const,
      error: "New order date cannot be earlier than today.",
    };
  }

  return {
    success: true as const,
    data: parsed.data,
  };
}

function getTodayDate(): string {
  const now = new Date();

  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// ============================================
// CUSTOMER VALIDATION
// ============================================

export const customerInputSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Customer name must be at least 2 characters."),

  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please enter a valid email address."),

  phone: z
    .string()
    .trim()
    .min(1, "Phone number is required.")
    .transform((value) => value.replace(/[\s()+-]/g, ""))
    .refine(
      (value) => /^\d{7,15}$/.test(value),
      "Please enter a valid phone number (7–15 digits).",
    ),

  address: z.string().trim(),

  status: z.enum(["Active", "Inactive"]),
});

export const customerSchema = customerInputSchema;

export type CustomerSchemaInput = z.input<typeof customerInputSchema>;
export type CustomerSchemaOutput = z.output<typeof customerInputSchema>;

export function validateCustomerInput(
  input: CustomerInput,
  customers: Customer[],
  editingId: string | null,
) {
  const parsed = customerInputSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,
      error: parsed.error.issues[0]?.message ?? "Invalid customer details.",
    };
  }

  const duplicateEmail = customers.some(
    (customer) =>
      customer.id !== editingId &&
      customer.email.trim().toLowerCase() === parsed.data.email,
  );

  if (duplicateEmail) {
    return {
      success: false as const,
      error: "This email address is already registered.",
    };
  }

  const duplicatePhone = customers.some(
    (customer) =>
      customer.id !== editingId &&
      customer.phone.replace(/[\s()+-]/g, "") === parsed.data.phone,
  );

  if (duplicatePhone) {
    return {
      success: false as const,
      error: "This phone number is already registered.",
    };
  }

  return {
    success: true as const,
    data: parsed.data,
  };
}
