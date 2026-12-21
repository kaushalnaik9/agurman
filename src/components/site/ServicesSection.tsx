import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, RotateCw } from "lucide-react";
import { CONTACT, PHOTOS, PHOTOGRAPHY_SERVICES, VIDEO_SERVICES } from "@/lib/content";
import { Reveal } from "@/components/site/Reveal";

const serviceGroups = [
  {
    tab: "Photography Services",
    title: "Photography That Makes an Impact",
    description: "From fashion and advertising to events and commercial projects, we create professional photography that captures people, brands, and moments with purpose.",
    services: PHOTOGRAPHY_SERVICES,
    photos: [PHOTOS[8], PHOTOS[0], PHOTOS[5]].filter((photo) => photo !== undefined),
  },
  {
    tab: "Videography Services",
    title: "Video That Brings Your Story to Life",
    description: "We create professional video content for brands, fashion shows, events, advertising campaigns, and live productions—from filming to final delivery.",
    services: VIDEO_SERVICES,
    photos: [PHOTOS[4], PHOTOS[9], PHOTOS[3]].filter((photo) => photo !== undefined),
  },
];

export function ServicesSection() {
  const [revealed, setRevealed] = useState<number | null>(null);
  const [photoIndices, setPhotoIndices] = useState([0, 0]);

  return (
    <section className="services-section" id="services" aria-labelledby="services-title">
      <Reveal className="services-layout">
        <div className="services-heading">
          <p className="lens-eyebrow">WHAT WE DO</p>
          <h2 id="services-title">Professional Visuals.<br /><span>Powerful Stories.</span></h2>
          <p>From photography and videography to fashion, advertising, events, and commercial productions, we create high-quality visual content that brings your ideas, people, and brands to life.</p>
        </div>
        <div className="services-hover-grid">
          {serviceGroups.map((group, index) => {
            const photoIndex = photoIndices[index] ?? 0;
            const photo = group.photos[photoIndex];
            if (!photo) return null;
            const movePhoto = (direction: number) => setPhotoIndices((values) => values.map((value, i) => i === index ? (value + direction + group.photos.length) % group.photos.length : value));
            return <article className="service-hover-card" key={group.tab} aria-label={group.tab} data-revealed={revealed === index}
              onPointerEnter={(event) => { if (event.pointerType === "mouse") setRevealed(index); }}
              onPointerLeave={(event) => { if (event.pointerType === "mouse") setRevealed(null); }}
              onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setRevealed(null); }}
              onKeyDown={(event) => { if (event.key === "Escape") { setRevealed(null); event.currentTarget.querySelector<HTMLButtonElement>(".service-photo-front")?.focus(); } }}>
              <div className="service-card-turn">
              <button className="service-photo-front" type="button" aria-label={`Reveal ${group.tab}`} aria-expanded={revealed === index} aria-controls={`service-details-${index}`} tabIndex={revealed === index ? -1 : 0} aria-hidden={revealed === index}
                onClick={() => setRevealed(index)}>
                <img className="service-hover-photo" src={photo.src} alt={photo.alt} width={1000} height={1500} loading="lazy" />
              </button>
              <div className="service-hover-content" id={`service-details-${index}`} aria-hidden={revealed !== index} inert={revealed !== index}>
                <div className="service-hover-top"><span>0{index + 1}</span><button type="button" aria-label={`Show ${group.tab} photograph`} onClick={() => setRevealed(null)}><RotateCw size={20} /></button></div>
                <div className="service-hover-details"><p className="services-number">{group.tab}</p><h3>{group.title}</h3>
                  <p className="service-hover-description">{group.description}</p>
                  <ul>{group.services.map((service) => <li key={service}><Check size={13} aria-hidden="true" /><span>{service}</span></li>)}</ul>
                  <div className="service-hover-footer"><a href={`mailto:${CONTACT.email}?subject=${encodeURIComponent(`${group.tab} enquiry`)}`}>DISCUSS YOUR PROJECT <ArrowUpRight size={14} /></a>
                    <div className="service-hover-photo-controls"><button type="button" aria-label={`Previous ${group.tab} photograph`} onClick={() => movePhoto(-1)}><ArrowLeft size={14} /></button><span aria-live="polite">0{photoIndex + 1} / 03</span><button type="button" aria-label={`Next ${group.tab} photograph`} onClick={() => movePhoto(1)}><ArrowRight size={14} /></button></div>
                  </div>
                </div>
              </div>
              </div>
            </article>;
          })}
        </div>
      </Reveal>
    </section>
  );
}