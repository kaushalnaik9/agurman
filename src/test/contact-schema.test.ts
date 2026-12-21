import { describe, expect, it } from "vitest";
import { contactSchema } from "@/lib/contact-schema";
describe("contact enquiries", () => {
  const valid = { name: "Alex", email: "alex@example.com", message: "Fashion photography project" };
  it("requires a name, valid email and project message", () => {
    expect(contactSchema.safeParse({ ...valid, name: " " }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, email: "invalid" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: " " }).success).toBe(false);
  });
  it("accepts an enquiry without an optional phone", () => {
    expect(contactSchema.parse(valid).phone).toBe("");
  });
});
