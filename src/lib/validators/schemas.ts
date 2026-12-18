import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").max(255),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

export const categorySchema = z.object({
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(255),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
  image: z.string().trim().max(500).optional().nullable(),
});

export const productSchema = z.object({
  title: z.string().trim().min(2, "Product title is required").max(255),
  categoryId: z.coerce.number().int().positive("Select a valid category"),
  shortDescription: z.string().trim().min(5, "Short description is required").max(500),
  longDescription: z.string().trim().min(10, "Long description is required").max(4000),
  image: z.string().trim().min(1, "Product image is required").max(500),
  ogPrice: z.coerce.number().positive("Original price must be positive").max(10_000_000),
  salePrice: z.coerce.number().positive("Sale price must be positive").max(10_000_000),
  inStock: z.coerce.boolean().default(true),
  quantities: z.coerce.number().int().min(0, "Stock quantity cannot be negative").max(1_000_000),
  colorNumber: z.string().trim().max(100).optional().nullable(),
  coverageArea: z.coerce.number().positive().max(10_000).optional().nullable(),
  qualityPack: z.coerce.number().positive().max(1_000).optional().nullable(),
  paintType: z.enum(["INTERIOR", "EXTERIOR", "BOTH"]).default("INTERIOR"),
  status: z.enum(["ACTIVE", "INACTIVE"]).default("ACTIVE"),
}).refine((data) => data.salePrice <= data.ogPrice, {
  message: "Sale price cannot exceed original price",
  path: ["salePrice"],
});

export const shadeCardSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(255),
  description: z.string().trim().max(2000).optional().nullable(),
  image: z.string().trim().max(500).optional().nullable(),
  pdfFile: z.string().trim().min(1, "PDF file is required").max(500),
});

export const cartAddSchema = z.object({
  productId: z.coerce.number().int().positive("Invalid product ID"),
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(100, "Max 100 per item"),
});

export const cartUpdateSchema = z.object({
  quantity: z.coerce.number().int().min(1, "Quantity must be at least 1").max(100, "Max 100 per item"),
});

export const orderConfirmSchema = z.object({
  firstName: z.string().trim().min(2, "First name is required").max(120),
  lastName: z.string().trim().min(2, "Last name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  phoneNumber: z
    .string()
    .trim()
    .min(7, "Please enter a valid phone number")
    .max(40)
    .regex(/^[+\d\s()-]+$/, "Phone number contains invalid characters"),
  state: z.string().trim().min(2, "State/Province is required").max(120),
  city: z.string().trim().min(2, "City is required").max(120),
  address: z.string().trim().min(5, "Full delivery address is required").max(500),
  zip: z.string().trim().min(3, "Postal/ZIP code is required").max(30),
  note: z.string().trim().max(1200).optional().nullable(),
  paymentMethod: z.enum(["COD", "ONLINE"]).default("COD"),
});

export const orderStatusSchema = z.object({
  status: z.enum(["PROCESSING", "COMPLETE", "CANCELLED"]),
  paymentStatus: z.enum(["UNPAID", "PAID", "REFUNDED"]).optional(),
});

export const reviewSchema = z.object({
  productId: z.coerce.number().int().positive("Invalid product ID"),
  name: z.string().trim().min(2, "Your name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  comment: z.string().trim().min(5, "Please write at least 5 characters").max(1500),
  star: z.coerce.number().int().min(1, "Rating must be 1 to 5").max(5, "Rating must be 1 to 5"),
});

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(255),
  subject: z.string().trim().min(3, "Subject is required").max(255),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(3000),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(255),
  email: z.string().trim().email("Valid email required").max(255),
  phone: z.string().trim().max(30).optional().nullable(),
  country: z.string().trim().max(120).optional().nullable(),
  address: z.string().trim().max(500).optional().nullable(),
  aboutMe: z.string().trim().max(1000).optional().nullable(),
});

export const passwordChangeSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128)
      .regex(/[A-Z]/, "Password must include an uppercase letter")
      .regex(/[a-z]/, "Password must include a lowercase letter")
      .regex(/[0-9]/, "Password must include a number"),
    confirmPassword: z.string().min(1, "Please confirm your new password"),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
