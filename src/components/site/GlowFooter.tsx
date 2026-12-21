import { ArrowUp, ChevronRight, Instagram, Linkedin, Mail, MapPin, Music2, Phone, Youtube } from "lucide-react";
import { CONTACT, LOGO_URL } from "@/lib/content";
import { Reveal } from "@/components/site/Reveal";
import { ContactForm } from "@/components/site/ContactForm";

export function GlowFooter() {
  return <footer className="glow-footer" aria-label="AGURMAN footer">
    <Reveal className="glow-footer-card">
      <div className="glow-footer-surface" onPointerMove={(event) => {
        if (event.pointerType !== "mouse") return;
        const box = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty("--glow-x", `${event.clientX - box.left}px`);
        event.currentTarget.style.setProperty("--glow-y", `${event.clientY - box.top}px`);
      }}>
        <div className="glow-footer-grid">
          <div className="glow-footer-brand">
            <img className="glow-footer-logo" src={LOGO_URL} alt="AGURMAN" width={240} height={80} loading="lazy" />
            <p className="glow-footer-tagline">Capturing stories. Creating moments.<br />Delivering visual experiences that last.</p>
            <nav className="glow-footer-socials" aria-label="Footer social">
              {[["Instagram", CONTACT.instagram, Instagram], ["YouTube", CONTACT.youtube, Youtube], ["LinkedIn", CONTACT.linkedin, Linkedin], ["TikTok", CONTACT.tiktok, Music2]].map(([label, href, Icon]) => {
                if (typeof label !== "string" || typeof href !== "string" || typeof Icon === "string" || !Icon) return null;
                return <a key={label} href={href} aria-label={label} target="_blank" rel="noopener noreferrer"><Icon size={17} /></a>;
              })}
            </nav>
          </div>
          <nav className="glow-footer-links" aria-label="Footer services"><h3>Our Services</h3>{["Events Photography", "Fashion Photography", "Corporate Photography", "Live Stream Video Production"].map((label) => <a key={label} href="#services"><ChevronRight size={14} />{label}</a>)}</nav>
          <nav className="glow-footer-links" aria-label="Footer explore"><h3>Explore</h3><a href="#approach"><ChevronRight size={14} />Our Approach</a><a href="#portfolio"><ChevronRight size={14} />Portfolio</a><a href="#team"><ChevronRight size={14} />Our Team</a><div className="glow-footer-form-link"><ChevronRight size={14} /><ContactForm /></div></nav>
          <div className="glow-footer-contact"><h3>Contact</h3><a href="https://www.google.com/maps/search/?api=1&query=19+W+31st+St+New+York+NY+10001" target="_blank" rel="noopener noreferrer"><MapPin size={17} /><span>19 W 31st St, New York, NY<br />10001</span></a><a href={CONTACT.phoneHref}><Phone size={17} /><span>Call: {CONTACT.phone}</span></a><a href={`mailto:${CONTACT.email}`}><Mail size={17} /><span>{CONTACT.email}</span></a></div>
        </div>
        <div className="glow-footer-bottom"><p>© 2026 agurman. All rights reserved.</p><button type="button" className="glow-book" onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>Back to top <ArrowUp size={14} /></button></div>
        <div className="glow-footer-wordmark" aria-label="agurman" tabIndex={0} onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const box = event.currentTarget.getBoundingClientRect();
          event.currentTarget.style.setProperty("--wordmark-x", `${event.clientX - box.left}px`);
          event.currentTarget.style.setProperty("--wordmark-y", `${event.clientY - box.top}px`);
        }}>
          <span className="glow-wordmark-base" aria-hidden="true">agurman</span>
          <span className="glow-wordmark-light" aria-hidden="true">agurman</span>
        </div>
      </div>
    </Reveal>
  </footer>;
}
