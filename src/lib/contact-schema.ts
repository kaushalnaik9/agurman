import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Please enter your name.").max(100),
  email: z.string().trim().email("Please enter a valid email.").max(254),
  phone: z.string().trim().max(50).default(""),
  message: z.string().trim().min(1, "Please tell us about your project.").max(5000),
  trap: z.string().max(200).default(""),
});
