import { z } from "zod";

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters"),

  email: z.string().trim().email("Please enter a valid email address"),

  phone: z
    .string()
    .trim()
    .transform((value) => value.replace(/[\s()+-]/g, ""))
    .refine(
      (value) => /^\d{7,15}$/.test(value),
      "Please enter a valid phone number (7–15 digits).",
    ),

  address: z.string().trim(),

  status: z.enum(["Active", "Inactive"]),
});

export type CustomerSchemaInput = z.input<typeof customerSchema>;
export type CustomerSchemaOutput = z.output<typeof customerSchema>;

export function validateCustomerInput(data: unknown) {
  return customerSchema.safeParse(data);
}
