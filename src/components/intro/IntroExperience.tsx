import { Component, Suspense, lazy, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { INTRO_SHOTS, LOGO_URL } from "@/lib/content";
import { INTRO_END, SHOT_COUNT, shotsTaken, showreelStarts } from "@/lib/intro-timeline";

const CameraScene = lazy(() => import("./CameraScene"));

class SceneBoundary extends Component<{ children: ReactNode; onFail: () => void }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.onFail();
  }
  override render() {
    return this.state.failed ? null : this.props.children;
  }
}

// Where each captured print lands (percent of the screen) and how it tilts.
const PRINT_SPOTS = [
  { x: 15, y: 27, tilt: "-7deg" },
  { x: 85, y: 28, tilt: "6deg" },
  { x: 16, y: 73, tilt: "5deg" },
  { x: 84, y: 72, tilt: "-5deg" },
] as const;

function shutterSound(ctx: AudioContext) {
  const now = ctx.currentTime;
  for (const [offset, gainValue] of [
    [0, 0.5],
    [0.07, 0.32],
  ] as const) {
    const len = Math.floor(ctx.sampleRate * 0.045);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 2600;
    const gain = ctx.createGain();
    gain.gain.value = gainValue;
    src.connect(filter).connect(gain).connect(ctx.destination);
    src.start(now + offset);
  }
}

export function IntroExperience({ onDone }: { onDone: () => void }) {
  const time = useRef(0);
  const [started, setStarted] = useState(false);
  const [webglFailed, setWebglFailed] = useState(false);
  const [shots, setShots] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const [sound, setSound] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const soundRef = useRef(false);

  const start = useCallback(() => setStarted(true), []);
  const fail = useCallback(() => {
    setWebglFailed(true);
    setStarted(true);
  }, []);

  // Never let a slow or missing 3D scene hold the site back.
  useEffect(() => {
    const id = window.setTimeout(() => setStarted(true), 4000);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (!started) return;
    let raf = 0;
    let last = performance.now();
    let prevShots = 0;
    let ended = false;
    const tick = (now: number) => {
      time.current += Math.min((now - last) / 1000, 0.05);
      last = now;
      const t = time.current;
      const n = shotsTaken(t);
      if (n !== prevShots) {
        prevShots = n;
        setShots(n);
        if (soundRef.current && audio.current) shutterSound(audio.current);
      }
      if (!ended && showreelStarts(t)) {
        ended = true;
        setLeaving(true);
      }
      if (t >= INTRO_END) {
        onDone();
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [started, onDone]);

  const toggleSound = () => {
    const next = !sound;
    if (next && !audio.current) audio.current = new AudioContext();
    soundRef.current = next;
    setSound(next);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-hidden bg-background"
      role="dialog"
      aria-label="AGURMAN opening"
      data-testid="intro"
      data-shots={shots}
      {...(started ? { "data-scene-ready": "" } : {})}
    >
      <div className="absolute inset-0">
        {webglFailed ? (
          <div className="flex h-full items-center justify-center">
            <img src={LOGO_URL} alt="AGURMAN" className="w-64 max-w-[70vw]" />
          </div>
        ) : (
          <SceneBoundary onFail={fail}>
            <Suspense fallback={null}>
              <CameraScene time={time} onReady={start} />
            </Suspense>
          </SceneBoundary>
        )}
      </div>

      {/* captured frames */}
      {INTRO_SHOTS.slice(0, shots).map((p, i) => {
        const spot = PRINT_SPOTS[i];
        if (!spot) return null;
        return (
          <figure
            key={p.src}
            className="intro-print pointer-events-none absolute w-[min(26vw,22dvh)] border border-foreground/80 bg-foreground p-1.5 pb-5 shadow-print sm:w-[min(17vw,25dvh)]"
            style={{ left: `${spot.x}%`, top: `${spot.y}%`, ["--tilt" as string]: spot.tilt }}
          >
            <img src={p.src} alt="" className="aspect-[4/5] w-full object-cover" />
          </figure>
        );
      })}

      {/* viewfinder */}
      <div className="pointer-events-none absolute inset-5 sm:inset-8">
        <span className="absolute left-0 top-0 h-8 w-8 border-l border-t border-primary/70" />
        <span className="absolute right-0 top-0 h-8 w-8 border-r border-t border-primary/70" />
        <span className="absolute bottom-0 left-0 h-8 w-8 border-b border-l border-primary/70" />
        <span className="absolute bottom-0 right-0 h-8 w-8 border-b border-r border-primary/70" />
        <p className="eyebrow absolute left-1/2 top-2 -translate-x-1/2 whitespace-nowrap">
          <span className="mr-2 inline-block h-1.5 w-1.5 rounded-full bg-primary align-middle" />
          Frame {String(Math.min(shots, SHOT_COUNT)).padStart(2, "0")} / {String(SHOT_COUNT).padStart(2, "0")}
        </p>
      </div>

      {shots > 0 && <div key={shots} className="intro-flash pointer-events-none absolute inset-0 bg-foreground" />}

      <div
        className={`pointer-events-none absolute inset-0 bg-foreground transition-opacity duration-500 ${leaving ? "opacity-100" : "opacity-0"}`}
      />

      <div className="absolute bottom-7 left-1/2 flex -translate-x-1/2 items-center gap-3 sm:bottom-10">
        <button
          type="button"
          onClick={toggleSound}
          aria-pressed={sound}
          aria-label={sound ? "Turn shutter sound off" : "Turn shutter sound on"}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-border text-muted-foreground transition-colors hover:text-primary"
        >
          {sound ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-full border border-border px-6 py-2.5 text-[0.7rem] uppercase tracking-[0.3em] text-foreground transition-colors hover:border-primary hover:text-primary"
        >
          Skip intro
        </button>
      </div>
    </div>
  );
}
