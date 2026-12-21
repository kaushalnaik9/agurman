import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Pause, Play, Quote, Star } from "lucide-react";

// Supplied review text; Amber's excerpt remains visibly truncated as provided.
const reviews = [
  { name: "Vika Marich", initials: "VM", text: "Very professional! Absolutely loved the services provided. Would recommend to everyone!" },
  { name: "Sabrina", initials: "S", text: "Excellent quality work and guarantee of expected results with confidence and dedication , MFSW26" },
  { name: "Amber Dawson", initials: "AD", text: "Alexander German Is an Amazing Photographer. He is one of the best experienced photographers out there and is well known in the…" },
  { name: "Katerina Kautska", initials: "KK", text: "I worked with Gurman multiple times he is great photographer and producer" },
];

export function ClientReviews() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const dragStart = useRef<number | null>(null);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPlaying(!motion.matches);
    const stop = () => { if (motion.matches) setPlaying(false); };
    motion.addEventListener("change", stop);
    return () => motion.removeEventListener("change", stop);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setIndex((i) => (i + 1) % reviews.length), 5000);
    return () => window.clearInterval(timer);
  }, [playing]);

  const select = (next: number) => {
    setPlaying(false);
    setIndex((next + reviews.length) % reviews.length);
  };
  const review = reviews[index];
  if (!review) return null;

  return (
    <div className="client-reviews" role="region" aria-label="Client reviews" aria-roledescription="carousel">
      <div className="client-review-arc" aria-live={playing ? "off" : "polite"}
        onPointerDown={(event) => {
          dragStart.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={(event) => {
          if (dragStart.current !== null && Math.abs(event.clientX - dragStart.current) > 40) {
            select(index + (event.clientX < dragStart.current ? 1 : -1));
          }
          dragStart.current = null;
        }}
        onPointerCancel={() => { dragStart.current = null; }}>
        {[-1, 0, 1].map((slot) => {
          const item = reviews[(index + slot + reviews.length) % reviews.length];
          if (!item) return null;
          return <div className="client-review-card" data-slot={slot} data-long={item.text.length > 120} key={slot} aria-hidden={slot !== 0}>
            <div className="client-review-content" key={item.name}>
              <div className="client-review-topline">
                <div className="client-review-stars" aria-label="5 out of 5 stars">
                  {Array.from({ length: 5 }, (_, i) => <Star key={i} size={15} fill="currentColor" aria-hidden="true" />)}
                </div>
                <Quote size={28} strokeWidth={1} aria-hidden="true" />
              </div>
              <blockquote>“{item.text}”</blockquote>
              <div className="client-review-person">
                <span className="client-review-avatar" aria-hidden="true">{item.initials}</span>
                <div><h3>{item.name}</h3><p>CLIENT REVIEW</p></div>
              </div>
            </div>
          </div>;
        })}
      </div>
      <div className="client-review-controls">
        <span className="client-review-count">0{index + 1} / 0{reviews.length}</span>
        <div className="client-review-dots">
          {reviews.map((r, i) => <button key={r.name} type="button" aria-label={`Show review by ${r.name}`} aria-pressed={index === i} onClick={() => select(i)} />)}
        </div>
        <div className="client-review-buttons">
          <button type="button" onClick={() => select(index - 1)} aria-label="Previous client review"><ArrowLeft size={16} /></button>
          <button type="button" onClick={() => setPlaying((p) => !p)} aria-label={playing ? "Pause reviews" : "Play reviews"}>{playing ? <Pause size={14} /> : <Play size={14} />}</button>
          <button type="button" onClick={() => select(index + 1)} aria-label="Next client review"><ArrowRight size={16} /></button>
        </div>
      </div>
    </div>
  );
}