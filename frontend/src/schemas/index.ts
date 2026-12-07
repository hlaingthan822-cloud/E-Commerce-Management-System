import type { Product } from "../services/products/product.types";
import type { CatalogItem } from "../services/categories/category.types";
import type { Order } from "../services/orders/order.types";
import type { CustomerInput } from "../services/customers/customer.types";
export type ValidationResult = { valid: true } | { valid: false; error: string };
export const validateProduct=(p:Product):ValidationResult=>{
 if(!p.name.trim()) return {valid:false,error:"Product name is required."};
 if(!Number.isFinite(p.price)||p.price<=0) return {valid:false,error:"Price must be greater than zero."};
 if(!Number.isInteger(p.stock)||p.stock<0) return {valid:false,error:"Stock must be a whole number and cannot be negative."};
 return {valid:true};
};
export const validateCatalogItem=(item:CatalogItem,all:CatalogItem[]):ValidationResult=>{
 if(item.type==="category" && !item.name.trim()) return {valid:false,error:"Category name is required."};
 if(item.type==="category" && all.some(x=>x.id!==item.id && x.type==="category" && x.name.trim().toLowerCase()===item.name.trim().toLowerCase())) return {valid:false,error:"Category name already exists."};
 if(item.type==="promo" && (!item.code.trim() || !Number.isFinite(item.discount) || item.discount<1 || item.discount>100)) return {valid:false,error:"Enter a valid promotion code and discount (1–100%)."};
 if(item.type==="promo" && all.some(x=>x.id!==item.id && x.type==="promo" && x.code.trim().toUpperCase()===item.code.trim().toUpperCase())) return {valid:false,error:"Promotion code already exists."};
 return {valid:true};
};
export const validateOrder=(o:Order,isNew:boolean):ValidationResult=>{
 if(!o.customerName.trim()||!o.productName.trim()) return {valid:false,error:"Customer and product names are required."};
 if(!Number.isInteger(o.quantity)||o.quantity<1) return {valid:false,error:"Quantity must be a positive whole number."};
 if(isNew && new Date(o.orderDate).setHours(0,0,0,0)<new Date().setHours(0,0,0,0)) return {valid:false,error:"New order date cannot be in the past."};
 return {valid:true};
};
export const validateCustomer=(c:CustomerInput,all:CustomerInput[],currentEmail=""):ValidationResult=>{
 if(!c.name.trim()) return {valid:false,error:"Customer name is required."};
 if(!/^\+?[0-9][0-9\s-]{6,14}$/.test(c.phone.trim())) return {valid:false,error:"Enter a valid phone number."};
 if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email.trim())) return {valid:false,error:"Enter a valid email address."};
 if(c.email.trim().toLowerCase()!==currentEmail.toLowerCase() && all.some(x=>x.email.toLowerCase()===c.email.trim().toLowerCase())) return {valid:false,error:"Email address already exists."};
 return {valid:true};
};
