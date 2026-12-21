import { Phone } from "lucide-react";
import billboard from "@/assets/closing-times-square.png.asset.json";
import { CONTACT } from "@/lib/content";
import { ContactForm } from "@/components/site/ContactForm";
import { Reveal } from "@/components/site/Reveal";

export function ClosingSection() {
  return (
    <section className="closing-section" aria-labelledby="closing-title" id="contact">
      <div className="closing-scene">
        <img className="closing-billboard" src={billboard.url} alt="A large illuminated billboard overlooking Times Square" width={1589} height={768} loading="lazy" />
        <Reveal className="closing-panel">
          <p className="closing-eyebrow">YOUR NEXT CHAPTER</p>
          <h2 id="closing-title">Ready to Bring Your <span>Vision to Life?</span></h2>
          <p className="closing-description">Have a photography, videography, fashion, advertising, or production project in mind? Let’s bring your vision to life with the right creative team and expertise.</p>
          <div className="closing-actions">
            <ContactForm />
            <a className="approach-link" href={CONTACT.booking} target="_blank" rel="noopener noreferrer">Book a Call <Phone size={15} /></a>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
