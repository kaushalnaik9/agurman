import { createServerFn } from "@tanstack/react-start";
import { notifyOwner } from "@lovable.dev/email-js";
import { contactSchema } from "@/lib/contact-schema";

export const submitContact = createServerFn({ method: "POST" })
  .inputValidator(contactSchema)
  .handler(async ({ data }) => {
    const { name, email, phone, message, trap } = data;
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const id = crypto.randomUUID();
    const { error } = await supabaseAdmin.from("contact_submissions").insert({ id, name, email, phone, message });
    if (error) return { ok: false };
    if (!trap) {
      await notifyOwner({ subject: "New AGURMAN project enquiry", text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone || "Not supplied"}\n\n${message}`, replyTo: email }, { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `contact-${id}` });
    }
    return { ok: true };
  });
