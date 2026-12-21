import { useEffect, useState } from "react";

const LAYERS = 8;
const MAX_BLUR = 22;
const FADE = 87;

/** Progressive depth blur along the top or bottom edge of the window; steps aside over full-screen scenes (and the footer at the bottom). */
export function EdgeBlur({ edge }: { edge: "top" | "bottom" }) {
  const [hidden, setHidden] = useState(true);
  useEffect(() => {
    const targets = Array.from(document.querySelectorAll(edge === "top" ? ".lens-header, .lens-hero, .print-gallery" : ".lens-hero, .print-gallery, .glow-footer"));
    const covering = new Set<Element>();
    // The observed area is only the strip of the window where this blur sits.
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) covering.add(entry.target);
        else covering.delete(entry.target);
      }
      setHidden(covering.size > 0);
    }, { rootMargin: edge === "top" ? "0px 0px -88% 0px" : "-88% 0px 0px 0px" });
    targets.forEach((target) => observer.observe(target));
    setHidden(false);
    return () => observer.disconnect();
  }, [edge]);
  return (
    <div className="edge-blur" data-edge={edge} data-hidden={hidden} data-testid={`edge-blur-${edge}`} aria-hidden="true">
      {Array.from({ length: LAYERS }, (_, index) => {
        const i = index + 1;
        const blur = (i / LAYERS) ** 2 * MAX_BLUR;
        const start = ((i - 1) / LAYERS) * FADE;
        const end = (i / LAYERS) * FADE;
        const mask = `linear-gradient(to ${edge}, transparent ${start.toFixed(2)}%, black ${end.toFixed(2)}%, black 100%)`;
        return <i key={i} style={{ backdropFilter: `blur(${blur.toFixed(1)}px)`, maskImage: mask }} />;
      })}
    </div>
  );
}
