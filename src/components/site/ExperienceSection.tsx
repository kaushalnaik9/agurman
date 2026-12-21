import { useState, type CSSProperties } from "react";
import { RotateCw } from "lucide-react";
import { Reveal } from "@/components/site/Reveal";
import portrait from "@/assets/alexander-team-portrait.png.asset.json";

const team = [
  { name: "Alexander Gurman", role: "Director • Photographer" },
  { name: "Akinelli Stevens", role: "Photography • Videography" },
  { name: "Gary Gurman", role: "Assistant • Trainee" },
  { name: "Efroim Gurman", role: "Advisor, driver, backup support" },
];

function TeamCard({ member, index }: { member: { name: string; role: string }; index: number }) {
  const [revealed, setRevealed] = useState(false);
  const [cycle, setCycle] = useState(0);
  const change = (next: boolean) => { setRevealed(next); setCycle((value) => value + 1); };
  const initials = member.name.split(" ").map((part) => part[0]).join("");
  return <li>
    <div className="experience-card" data-side={revealed ? "back" : "front"}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") change(true); }}
      onPointerLeave={(event) => { if (event.pointerType === "mouse") change(false); }}
      onKeyDown={(event) => { if (event.key === "Escape") change(false); }}>
      <div className="experience-card-turn">
        <div className="experience-card-front" aria-hidden={revealed}>
          {index === 0 ? <img src={portrait.url} alt="Alexander Gurman wearing a blue patterned jacket" width={768} height={768} loading="lazy" />
            : <div className="experience-photo-ready"><span>{initials}</span><p>PORTRAIT TO FOLLOW</p></div>}
          <span className="experience-card-number">0{index + 1} / AGURMAN</span>
          <div className="experience-card-label"><h3>{member.name}</h3><p>{member.role}</p></div>
        </div>
        <div className="experience-card-back" aria-hidden={!revealed}>
          <span className="experience-card-number">THE PEOPLE BEHIND THE FRAME</span>
          <span className="experience-card-monogram" aria-hidden="true">{initials}</span>
          <div className="experience-card-details"><h3>{member.name}</h3><p>{member.role}</p><span>AGURMAN · CREATIVE TEAM</span></div>
        </div>
      </div>
      {cycle > 0 && <div className="experience-pixels" key={cycle} aria-hidden="true">
        {Array.from({ length: 80 }, (_, i) => <span key={i} style={{ "--pixel-delay": `${((i % 8) / 8 * .25 + Math.floor(i / 8) / 10 * .12)}s` } as CSSProperties} />)}
      </div>}
      <button className="experience-card-toggle" type="button" aria-label={`Reveal details for ${member.name}`} aria-pressed={revealed}
        onClick={() => change(!revealed)}><RotateCw size={18} aria-hidden="true" /></button>
    </div>
  </li>;
}

export function ExperienceSection() {
  return (
    <section className="experience-section" id="team" aria-labelledby="experience-title">
      <Reveal className="experience-layout">
        <div className="experience-copy">
          <p className="lens-eyebrow">EXPERIENCE BEHIND EVERY FRAME</p>
          <h2 id="experience-title">20+ Years of<br /><span>Creative Experience.</span></h2>
        </div>
        <div className="experience-introduction">
          <p>Led by Alexander Gurman, our team brings extensive experience in photography, videography, production, management, and creative direction.</p>
          <p>We build the right crew for each project, bringing additional photographers, videographers, assistants, and production support whenever needed.</p>
        </div>
        <ul className="experience-team" aria-label="AGURMAN team">
          {team.map((member, i) => <TeamCard key={member.name} member={member} index={i} />)}
        </ul>
      </Reveal>
    </section>
  );
}