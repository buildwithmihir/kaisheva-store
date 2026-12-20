import { z } from "zod";

const clean = (s: string) => s.replace(/\s+/g, " ").trim();

export const customerSchema = z.object({
  fullName: z.string().transform(clean).pipe(z.string().min(2, "Enter your full name").max(100)),
  email: z.string().transform((s) => s.trim().toLowerCase()).pipe(z.email("Enter a valid email address").max(254)),
  phone: z
    .string()
    .transform((s) => s.replace(/[\s-]/g, "").replace(/^(\+91|91|0)(?=[6-9]\d{9}$)/, ""))
    .pipe(z.string().regex(/^[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number")),
  addressLine1: z.string().transform(clean).pipe(z.string().min(5, "Enter your address").max(200)),
  addressLine2: z.string().transform(clean).pipe(z.string().max(200)).optional().default(""),
  city: z.string().transform(clean).pipe(z.string().min(2, "Enter your city").max(80)),
  state: z.string().transform(clean).pipe(z.string().min(2, "Select your state").max(80)),
  pincode: z.string().transform((s) => s.replace(/\s/g, "")).pipe(z.string().regex(/^[1-9]\d{5}$/, "Enter a valid 6-digit PIN code")),
  country: z.literal("India"),
});
export type CustomerInput = z.infer<typeof customerSchema>;

export const cartItemsSchema = z
  .array(z.object({ slug: z.string().min(1).max(80), quantity: z.number().int().min(1).max(20) }))
  .min(1)
  .max(20);

export const createOrderSchema = z.object({ items: cartItemsSchema, customer: customerSchema });

export const verifySchema = z.object({
  orderRef: z.string().regex(/^KS-[A-Z0-9]{8,}$/),
  token: z.string().min(20).max(100),
  razorpay_order_id: z.string().min(5).max(64),
  razorpay_payment_id: z.string().min(5).max(64),
  razorpay_signature: z.string().min(10).max(200),
});

export const accessSchema = z.object({
  orderRef: z.string().regex(/^KS-[A-Z0-9]{8,}$/),
  token: z.string().min(20).max(100),
});

export const contactSchema = z.object({
  name: z.string().transform(clean).pipe(z.string().min(2).max(100)),
  email: z.string().transform((s) => s.trim().toLowerCase()).pipe(z.email().max(254)),
  message: z.string().transform((s) => s.trim()).pipe(z.string().min(10, "Please write a little more").max(2000)),
});

export const newsletterSchema = z.object({
  email: z.string().transform((s) => s.trim().toLowerCase()).pipe(z.email("Enter a valid email address").max(254)),
});

export const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana","Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur","Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana","Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Andaman and Nicobar Islands","Chandigarh","Dadra and Nagar Haveli and Daman and Diu","Delhi","Jammu and Kashmir","Ladakh","Lakshadweep","Puducherry",
] as const;
