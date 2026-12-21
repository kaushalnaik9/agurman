import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { PHOTOS } from "@/lib/content";

const COUNT = PHOTOS.length;
const STEP = 360 / COUNT;

/** Photos stand on a slowly turning ring: drag, swipe, use the arrows or the keyboard. */
export function Gallery3D() {
  const [angle, setAngle] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const [radius, setRadius] = useState(520);
  const drag = useRef({ x: 0, angle: 0, moved: false });

  useEffect(() => {
    const fit = () => setRadius(window.innerWidth < 640 ? 300 : window.innerWidth < 1024 ? 420 : 520);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const active = ((Math.round(-angle / STEP) % COUNT) + COUNT) % COUNT;
  const turn = useCallback((dir: number) => setAngle((a) => Math.round(a / STEP) * STEP - dir * STEP), []);

  const down = (e: React.PointerEvent) => {
    drag.current = { x: e.clientX, angle, moved: false };
    setDragging(true);
  };
  const move = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 6) drag.current.moved = true;
    setAngle(drag.current.angle + dx * 0.18);
  };
  const up = () => {
    if (!dragging) return;
    setDragging(false);
    setAngle((a) => Math.round(a / STEP) * STEP);
  };

  const shown = open === null ? undefined : PHOTOS[open];

  return (
    <div>
      <div
        className="relative h-[26rem] touch-pan-y select-none overflow-hidden sm:h-[34rem] [perspective:1500px]"
        role="group"
        aria-roledescription="carousel"
        aria-label="Selected work"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") turn(1);
          if (e.key === "ArrowLeft") turn(-1);
        }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerLeave={up}
        onPointerCancel={up}
        style={{ cursor: dragging ? "grabbing" : "grab" }}
      >
        <div
          className="preserve-3d absolute left-1/2 top-1/2 h-0 w-0"
          style={{
            transform: `translateZ(-${radius}px) rotateY(${angle}deg)`,
            transition: dragging ? "none" : "transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1)",
          }}
        >
          {PHOTOS.map((p, i) => {
            const isActive = i === active;
            return (
              <button
                key={p.src}
                type="button"
                aria-label={`View ${p.title}`}
                tabIndex={isActive ? 0 : -1}
                onClick={() => {
                  if (drag.current.moved) return;
                  if (isActive) setOpen(i);
                  else setAngle(-i * STEP + Math.round((angle + i * STEP) / 360) * 360);
                }}
                className="backface-hidden absolute -ml-[6.5rem] -mt-[10rem] h-[20rem] w-[13rem] overflow-hidden border border-border bg-card shadow-print sm:-ml-[8.5rem] sm:-mt-[13rem] sm:h-[26rem] sm:w-[17rem]"
                style={{ transform: `rotateY(${i * STEP}deg) translateZ(${radius}px)` }}
              >
                <img
                  src={p.src}
                  alt={p.alt}
                  loading="lazy"
                  draggable={false}
                  className={`h-full w-full object-cover transition-[filter,transform] duration-700 ${isActive ? "scale-105" : "brightness-50 saturate-50"}`}
                />
                <span className="absolute inset-x-0 bottom-0 bg-linear-to-t from-background/90 to-transparent p-4 pt-12 text-left">
                  <span className="eyebrow block">{p.category}</span>
                  <span className="font-display text-2xl text-foreground">{p.title}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-center gap-6">
        <button
          type="button"
          aria-label="Previous photo"
          onClick={() => turn(-1)}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <p className="w-20 text-center font-display text-xl text-muted-foreground" aria-live="polite">
          <span className="text-primary">{String(active + 1).padStart(2, "0")}</span> / {String(COUNT).padStart(2, "0")}
        </p>
        <button
          type="button"
          aria-label="Next photo"
          onClick={() => turn(1)}
          className="flex h-12 w-12 items-center justify-center rounded-full border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      </div>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          className="h-dvh max-h-dvh w-screen max-w-none rounded-none border-0 bg-background/95 p-0 sm:max-w-none"
          onKeyDown={(e) => {
            if (open === null) return;
            if (e.key === "ArrowRight") setOpen((open + 1) % COUNT);
            if (e.key === "ArrowLeft") setOpen((open - 1 + COUNT) % COUNT);
          }}
        >
          {shown && (
            <div className="flex h-full flex-col items-center justify-center gap-4 p-6">
              <img src={shown.src} alt={shown.alt} className="max-h-[78dvh] max-w-full object-contain shadow-print" />
              <div className="text-center">
                <DialogDescription className="eyebrow">{shown.category}</DialogDescription>
                <DialogTitle className="font-display text-3xl font-normal">{shown.title}</DialogTitle>
              </div>
              <button
                type="button"
                aria-label="Previous"
                onClick={() => open !== null && setOpen((open - 1 + COUNT) % COUNT)}
                className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border hover:text-primary"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next"
                onClick={() => open !== null && setOpen((open + 1) % COUNT)}
                className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-border hover:text-primary"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
