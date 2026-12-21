import { useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowUpRight, Check } from "lucide-react";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { submitContact } from "@/lib/contact.functions";
import { contactSchema } from "@/lib/contact-schema";

export function ContactForm() {
  const [open, setOpen] = useState(false);
  const [validation, setValidation] = useState("");
  const send = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: send });
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (mutation.isPending) return;
    const fields = new FormData(event.currentTarget);
    const parsed = contactSchema.safeParse(Object.fromEntries(fields));
    if (!parsed.success) { setValidation(parsed.error.issues[0]?.message ?? "Check your details."); return; }
    setValidation("");
    mutation.mutate({ data: parsed.data });
  };
  return <Dialog open={open} onOpenChange={(value) => { setOpen(value); if (!value) { mutation.reset(); setValidation(""); } }}>
    <DialogTrigger asChild><button className="approach-link" type="button">Contact Us <ArrowUpRight size={16} /></button></DialogTrigger>
    <DialogContent className="contact-popup">
      <DialogTitle className="contact-title">Let’s talk about your vision.</DialogTitle>
      <DialogDescription>Tell us about your project and how to reach you.</DialogDescription>
      {mutation.data?.ok ? <div className="contact-success" role="status"><Check size={30} /><h3>Enquiry received.</h3><p>Thank you for sharing your project with AGURMAN.</p><button type="button" className="contact-submit" onClick={() => setOpen(false)}>Close</button></div> :
        <form onSubmit={submit} className="contact-form">
          <label htmlFor="contact-name">Name<Input id="contact-name" name="name" autoComplete="name" required maxLength={100} /></label>
          <label htmlFor="contact-email">Email<Input id="contact-email" name="email" type="email" autoComplete="email" required maxLength={254} /></label>
          <label htmlFor="contact-phone">Phone <span>(optional)</span><Input id="contact-phone" name="phone" type="tel" autoComplete="tel" maxLength={50} /></label>
          <label htmlFor="contact-message">About your project<Textarea id="contact-message" name="message" required maxLength={5000} rows={4} /></label>
          <div className="contact-trap" aria-hidden="true"><label>Website<Input name="trap" tabIndex={-1} autoComplete="off" /></label></div>
          {(validation || mutation.isError || mutation.data?.ok === false) && <p role="alert">{validation || "We couldn’t save your enquiry. Please try again."}</p>}
          <button type="submit" className="contact-submit" disabled={mutation.isPending}>{mutation.isPending ? "Sending…" : "Send Enquiry"}<ArrowUpRight size={16} /></button>
        </form>}
    </DialogContent>
  </Dialog>;
}
