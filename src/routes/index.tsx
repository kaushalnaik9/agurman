import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowUpRight, Play, X } from "lucide-react";
import { CONTACT, INTRO_SHOTS, PHOTOGRAPHER_URL, SHOWREEL_YOUTUBE_ID } from "@/lib/content";
import { CLICK_TIMES, HERO_INTRO_SECONDS, nextCapture, shouldPlayIntro } from "@/lib/hero-capture";
import { Reveal } from "@/components/site/Reveal";
import { PortfolioOrbit } from "@/components/site/PortfolioOrbit";
import { ClientReviews } from "@/components/site/ClientReviews";
import { ServicesSection } from "@/components/site/ServicesSection";
import { ExperienceSection } from "@/components/site/ExperienceSection";
import { EdgeBlur } from "@/components/site/EdgeBlur";
import { GlowFooter } from "@/components/site/GlowFooter";
import { ClosingSection } from "@/components/site/ClosingSection";
import { SiteHeader } from "@/components/site/SiteHeader";
import heroBackground from "@/assets/hero-studio-wall.jpg.asset.json";

const SHOTS = INTRO_SHOTS;
const ANGLES = [-6, 5, 4, -4]; // matches each print’s resting tilt
const SEEN_KEY = "agurman-intro-seen";
const TITLE = "AGURMAN — Your Vision. Our Lens.";
const DESCRIPTION =
  "AGURMAN creates photography and videography for live events, fashion, advertising and commercial productions.";
const BOOKING = CONTACT.booking;

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "preload", as: "image", href: PHOTOGRAPHER_URL },
      { rel: "preload", as: "image", href: heroBackground.url },
      ...(SHOTS[0] ? [{ rel: "preload", as: "image", href: SHOTS[0].src }] : []),
    ],
  }),
  component: Index,
});

function shutterSound(ctx: AudioContext) {
  void ctx.resume();
  for (const [offset, level] of [[0, 0.32], [0.07, 0.2]] as const) {
    const buffer = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.05), ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.value = level;
    source.connect(gain).connect(ctx.destination);
    source.start(ctx.currentTime + offset);
  }
}

function Index() {
  const [phase, setPhase] = useState<"boot" | "intro" | "done">("boot");
  const [shots, setShots] = useState(0);
  const [selected, setSelected] = useState(0);
  const [clientVideoPlaying, setClientVideoPlaying] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline | null>(null);
  const shouldPlay = useRef<boolean | null>(null);
  const audio = useRef<AudioContext | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);

  const settle = useCallback(() => {
    timeline.current?.kill();
    timeline.current = null;
    if (root.current) {
      const q = gsap.utils.selector(root.current);
      gsap.set(q("[data-anim]"), { clearProps: "all" });
      gsap.set(q(".iris-blade"), { y: 0 });
    }
  }, []);

  const finish = useCallback(() => {
    settle();
    setShots(SHOTS.length);
    setPhase("done");
  }, [settle]);

  const play = useCallback(() => {
    const el = root.current;
    if (!el) return;
    settle();
    const q = gsap.utils.selector(el);
    const hero = q(".lens-hero")[0];
    const visual = q(".lens-stage")[0];
    const lens = q(".lens-focus")[0];
    if (!hero || !visual || !lens) return;
    setShots(0);
    setPhase("intro");

    const centre = (node: Element) => {
      const box = node.getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    };
    const lensAt = centre(lens);
    const copy = q(".lens-copy > *");
    const tl = gsap.timeline({ onComplete: finish });
    timeline.current = tl;

    // The photographer starts alone in the middle of the page.
    const heroBox = hero.getBoundingClientRect();
    const visualBox = visual.getBoundingClientRect();
    const openingScale = Math.min(heroBox.width / visualBox.width, heroBox.height / visualBox.height) * 0.96;
    gsap.set(visual, { x: centre(hero).x - centre(visual).x, scale: openingScale });
    gsap.set(copy, { autoAlpha: 0, y: 26 });
    tl.fromTo(q(".lens-portrait"), { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 1, ease: "power2.out" }, 0);
    tl.fromTo(lens, { autoAlpha: 0, scale: 1.5 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: "power2.out" }, 0.05);

    q(".lens-shot").forEach((shot, i) => {
      const at = CLICK_TIMES[i];
      if (at === undefined) return;
      // Each print starts at the lens; the offset is turned into the print's own tilted axes.
      const here = centre(shot);
      const dx = lensAt.x - here.x;
      const dy = lensAt.y - here.y;
      const tilt = ((ANGLES[i] ?? 0) * Math.PI) / 180;
      const x = dx * Math.cos(tilt) + dy * Math.sin(tilt);
      const y = -dx * Math.sin(tilt) + dy * Math.cos(tilt);
      tl.to(lens, { scale: 0.84, duration: 0.26, ease: "power2.in" }, at - 0.3)
        .to(lens, { scale: 1, duration: 0.4, ease: "power2.out" }, at + 0.06)
        .to(q(".lens-photo"), { scale: 1.035, duration: 0.16, ease: "power2.out" }, at - 0.14)
        .to(q(".lens-photo"), { scale: 1, duration: 0.45, ease: "power2.out" }, at + 0.06)
        .to(q(".iris-blade"), { y: 46, duration: 0.09, ease: "power1.in" }, at - 0.09)
        .to(q(".iris-blade"), { y: 0, duration: 0.24, ease: "power2.out" }, at + 0.05)
        .call(
          () => {
            setShots(nextCapture);
            if (audio.current?.state === "running") shutterSound(audio.current);
          },
          [],
          at,
        )
        .fromTo(q(".lens-flash"), { opacity: 0.9 }, { opacity: 0, duration: 0.22, ease: "power1.out", immediateRender: false }, at)
        .fromTo(shot, { autoAlpha: 0, x, y, scale: 0.15 }, { autoAlpha: 1, x: 0, y: 0, scale: 1, duration: 0.85, ease: "power3.out" }, at + 0.03);
    });

    const end = HERO_INTRO_SECONDS - 1;
    tl.to(visual, { x: 0, scale: 1, duration: 0.9, ease: "power3.inOut" }, end).to(
      copy,
      { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.08, ease: "power2.out" },
      end + 0.3,
    );
  }, [finish, settle]);

  useEffect(() => {
    try {
      audio.current = new AudioContext();
      void audio.current.resume().catch(() => undefined);
    } catch { /* The visual opening remains usable if audio is unavailable. */ }
    const unlock = () => {
      if (audio.current?.state === "suspended") void audio.current.resume().catch(() => undefined);
    };
    window.addEventListener("pointerdown", unlock);
    window.addEventListener("keydown", unlock);
    return () => {
      window.removeEventListener("pointerdown", unlock);
      window.removeEventListener("keydown", unlock);
      void audio.current?.close().catch(() => undefined);
      audio.current = null;
    };
  }, []);

  useEffect(() => {
    if (shouldPlay.current === null) {
      let seen = false;
      try {
        seen = sessionStorage.getItem(SEEN_KEY) === "1";
        sessionStorage.setItem(SEEN_KEY, "1");
      } catch {
        seen = false; // storage blocked: play the opening
      }
      shouldPlay.current = shouldPlayIntro(seen, window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    }
    if (shouldPlay.current) play();
    else finish();
    return () => {
      timeline.current?.kill();
      timeline.current = null;
    };
  }, [play, finish]);

  const openPhoto = (i: number) => {
    setSelected(i);
    dialog.current?.showModal();
  };
  const shown = SHOTS[selected];

  return (
    <div className="lens-page" ref={root} data-testid="hero-page" data-phase={phase}>
      <noscript>
        <style>{`.lens-page[data-phase="boot"] .lens-stage,.lens-page[data-phase="boot"] .lens-copy{opacity:1}`}</style>
      </noscript>
      <SiteHeader />

      <main>
      <section className="lens-hero" aria-label="AGURMAN opening">
        <img className="lens-hero-background" src={heroBackground.url} alt="" width={1152} height={768} fetchPriority="high" />
        <div className="lens-copy">
          <p className="lens-eyebrow" data-anim>CREATIVE PHOTOGRAPHY &amp; VIDEOGRAPHY</p>
          <h1 data-anim>YOUR VISION<br />OUR LENS<span>.</span></h1>
          <p className="lens-lede" data-anim>
            From photography and videography to live events, fashion, advertising, and commercial productions, AGURMAN
            creates powerful visual content that brings your vision to life.
          </p>
          <div className="lens-actions" data-anim>
            <button type="button" className="lens-primary" onClick={() => openPhoto(0)}>EXPLORE OUR WORK <ArrowUpRight size={16} /></button>
            <a className="lens-secondary" href={BOOKING}>BOOK A CONSULTATION</a>
          </div>
        </div>

        <div
          className="lens-stage"
          data-anim
          ref={stage}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const box = e.currentTarget.getBoundingClientRect();
            e.currentTarget.style.setProperty("--px", String(((e.clientX - box.left) / box.width - 0.5) * 2));
            e.currentTarget.style.setProperty("--py", String(((e.clientY - box.top) / box.height - 0.5) * 2));
          }}
          onPointerLeave={() => {
            stage.current?.style.setProperty("--px", "0");
            stage.current?.style.setProperty("--py", "0");
          }}
        >
          <div className="lens-canvas">
            <div className="lens-portrait" data-anim>
              <img
                className="lens-photo"
                data-anim
                src={PHOTOGRAPHER_URL}
                alt="AGURMAN photographer looking through a Canon camera pointed at the viewer"
                width={1672}
                height={941}
                fetchPriority="high"
              />
              <svg className="lens-iris" viewBox="-50 -50 100 100" aria-hidden="true">
                <defs><clipPath id="lens-iris-clip"><circle r="50" /></clipPath></defs>
                <g clipPath="url(#lens-iris-clip)">
                  {Array.from({ length: 8 }, (_, i) => (
                    <g key={i} transform={`rotate(${i * 45})`}><path className="iris-blade" d="M-90 -150H90V-51H-90Z" /></g>
                  ))}
                </g>
              </svg>
              <div className="lens-focus" data-anim aria-hidden="true"><i /><i /><i /><i /></div>
            </div>
            {SHOTS.map((photo, i) => (
              <button
                key={photo.src}
                type="button"
                data-anim
                className={`lens-shot shot-${i + 1} ${shots > i ? "is-captured" : ""}`}
                onClick={() => openPhoto(i)}
                aria-label={`Open photograph ${i + 1}`}
              >
                <span className="shot-move">
                  <span className="shot-float">
                    <img src={photo.frame ?? photo.src} alt={photo.alt} width={1000} height={1500} fetchPriority="low" decoding="async" />
                  </span>
                </span>
              </button>
            ))}
          </div>

        </div>
      </section>

      <section className="approach-section" id="approach" aria-labelledby="approach-title">
        <Reveal className="approach-layout">
          <div className="approach-kicker">
            <p className="lens-eyebrow">THE AGURMAN APPROACH</p>
            <span className="approach-index" aria-hidden="true">VISION / CRAFT / PURPOSE</span>
          </div>
          <div className="approach-heading">
            <h2 id="approach-title"><span className="approach-title-line">Visual stories.<span className="approach-mark" aria-hidden="true"><ArrowUpRight /></span></span><span className="approach-title-line">Created with <span className="approach-purpose">purpose.</span></span></h2>
          </div>
          <div className="approach-intent">
            <p className="approach-lead">Ideas. People. Brands. Moments.<br />Your story is where we begin.</p>
            <a className="approach-link" href="https://agurman.com/" target="_blank" rel="noreferrer">MORE ABOUT AGURMAN <ArrowUpRight size={16} /></a>
          </div>
          <div className="approach-copy">
            <p>From photography and videography to fashion, live events and commercial productions, we create visual content that brings your vision to life.</p>
            <p>Every project starts with understanding what you want to say. We bring photography, video production and creative direction together to give that story a clear, distinctive expression.</p>
          </div>
        </Reveal>
      </section>
      <section className="statistics-section" aria-label="AGURMAN in numbers">
        <Reveal className="statistics-layout">
          <dl className="statistics-grid">
            {[
              { value: "20+", label: "YEARS OF EXPERIENCE" },
              { value: "950+", label: "PROJECTS COMPLETED" },
              { value: "15+", label: "BRANDS & CLIENTS" },
              { value: "4+", label: "CORE SERVICES" },
            ].map(({ value, label }) => (
              <div className="statistics-item" key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>
      <PortfolioOrbit />
      <section className="clients-section" id="testimonials" aria-labelledby="clients-title">
        <Reveal className="clients-layout">
          <div className="clients-copy">
            <p className="lens-eyebrow">THE CLIENT EXPERIENCE</p>
            <h2 id="clients-title">What Our<br />Clients <span>Say.</span></h2>
          </div>
          <div className="clients-introduction">
            <p className="clients-description">We work closely with every client to understand their vision and deliver photography, videography, and production that makes a lasting impression.</p>
          </div>
          <ClientReviews />
          <div className="clients-film">
            <div className="clients-video">
              {clientVideoPlaying ? (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${SHOWREEL_YOUTUBE_ID}?autoplay=1&rel=0`}
                  title="AGURMAN client experience video"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                  allowFullScreen
                  referrerPolicy="strict-origin-when-cross-origin"
                />
              ) : (
                <button type="button" className="clients-video-preview" onClick={() => setClientVideoPlaying(true)} aria-label="Play AGURMAN client video">
                  <img src={`https://i.ytimg.com/vi/${SHOWREEL_YOUTUBE_ID}/hqdefault.jpg`} alt="" width={480} height={360} loading="lazy" />
                  <span className="clients-play"><Play size={26} fill="currentColor" aria-hidden="true" /></span>
                </button>
              )}
            </div>
            <div className="clients-film-caption">
              <span>AGURMAN · IN MOTION</span>
              <a href={`https://www.youtube.com/watch?v=${SHOWREEL_YOUTUBE_ID}`} target="_blank" rel="noreferrer">WATCH ON YOUTUBE <ArrowUpRight size={14} /></a>
            </div>
          </div>
        </Reveal>
      </section>
      <ServicesSection />
      <ExperienceSection />
      <ClosingSection />
      </main>
      <GlowFooter />
      <EdgeBlur edge="top" />
      <EdgeBlur edge="bottom" />

      <div className="lens-flash" data-anim aria-hidden="true" />

      <dialog
        ref={dialog}
        className="lens-viewer"
        aria-label="AGURMAN photo viewer"
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current?.close();
        }}
      >
        <div className="lens-viewer-body">
          <button type="button" className="lens-viewer-close" onClick={() => dialog.current?.close()} aria-label="Close photo viewer"><X size={20} /></button>
          {shown && <img src={shown.src} alt={shown.alt} width={1000} height={1500} />}
          <div className="lens-viewer-bar">
            <button type="button" onClick={() => setSelected((selected + SHOTS.length - 1) % SHOTS.length)} aria-label="Previous photograph">←</button>
            <span>{String(selected + 1).padStart(2, "0")} / {String(SHOTS.length).padStart(2, "0")}</span>
            <button type="button" onClick={() => setSelected((selected + 1) % SHOTS.length)} aria-label="Next photograph">→</button>
          </div>
        </div>
      </dialog>
    </div>
  );
}
