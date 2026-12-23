"use client";

import { useEffect, useRef, useState } from "react";
import { Hand, MapPin, Volume2, VolumeX } from "lucide-react";
import "./entrance.css";

const SESSION_KEY = "pragati-entrance-visited-v2";
const EARTH_REMOTE = "https://assets.science.nasa.gov/content/dam/science/esd/eo/content-feature/bluemarble/images/globe_east_2048.jpg";
const DELHI_REMOTE = "https://assets.science.nasa.gov/content/dam/science/psd/photojournal/pia/pia10/pia10621/PIA10621.jpg";
const CAMPUS_REMOTE = "https://www.pragatipublicschool.in/images/IMG_5355.jpg";
type Phase = "approach" | "gate" | "knocking" | "opening" | "entering" | "complete";

function playKnock() {
  try {
    const context = new AudioContext();
    const start = context.currentTime;
    [0, .13, .28].forEach((offset) => {
      const osc = context.createOscillator();
      const gain = context.createGain();
      const t = start + offset;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(125, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + .095);
      gain.gain.setValueAtTime(.0001, t);
      gain.gain.exponentialRampToValueAtTime(.16, t + .008);
      gain.gain.exponentialRampToValueAtTime(.0001, t + .14);
      osc.connect(gain).connect(context.destination);
      osc.start(t);
      osc.stop(t + .15);
    });
    window.setTimeout(() => { context.close().catch(() => {}); }, 650);
  } catch { /* Sound is an enhancement; entrance still works. */ }
}

function GateLeaf({ side }: { side: "left" | "right" }) {
  return <div className={`arrival-gate-leaf arrival-gate-${side}`}>
    <div className="arrival-gate-top"/>
    <div className="arrival-gate-bars">{Array.from({ length: 11 }, (_, i) => <div className="arrival-gate-bar" key={i}><i/></div>)}</div>
    <div className="arrival-gate-crossbar"/>
    <div className="arrival-gate-solid"><div className="arrival-gate-panel"/><div className="arrival-gate-panel"/></div>
    <div className="arrival-gate-base"/>
    <div className="arrival-ring-handle"><i/></div>
    <div className="arrival-hinge arrival-hinge-top"/><div className="arrival-hinge arrival-hinge-bottom"/>
  </div>;
}

export default function Entrance() {
  const [phase, setPhase] = useState<Phase>("approach");
  const [reduced, setReduced] = useState(false);
  const [muted, setMuted] = useState(false);
  const [run, setRun] = useState(0);
  const timeout = useRef<ReturnType<typeof setTimeout>[]>([]);
  const knockRef = useRef<HTMLButtonElement>(null);
  const skipRef = useRef<HTMLButtonElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const active = phase !== "complete";
  const clear = () => { timeout.current.forEach(clearTimeout); timeout.current = []; };

  function finish(focusHomepage = true) {
    clear();
    try { sessionStorage.setItem(SESSION_KEY, "1"); } catch {}
    setPhase("complete");
    if (focusHomepage) requestAnimationFrame(() => {
      const home = document.getElementById("home");
      if (home) { home.inert = false; home.querySelector<HTMLElement>("h1")?.focus({ preventScroll:true }); }
    });
  }

  useEffect(() => {
    let already = false;
    try { already = sessionStorage.getItem(SESSION_KEY) === "1"; } catch {}
    const minimal = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReduced(minimal);
    if (already || (window.location.hash && window.location.hash !== "#home")) setPhase("complete");
    else if (minimal) setPhase("gate");
    const replay = () => {
      clear();
      window.scrollTo({ top: 0, behavior: "instant" });
      setRun(n => n + 1);
      setPhase(minimal ? "gate" : "approach");
    };
    window.addEventListener("pragati:replay-entrance", replay);
    return () => { window.removeEventListener("pragati:replay-entrance", replay); clear(); };
  }, []);

  useEffect(() => {
    if (phase !== "approach") return;
    const timer = setTimeout(() => setPhase("gate"), 4200);
    return () => clearTimeout(timer);
  }, [phase, run]);

  useEffect(() => {
    if (!active) return;
    const bodyOverflow = document.body.style.overflow;
    const home = document.getElementById("home");
    const wasInert = home?.inert ?? false;
    document.body.style.overflow = "hidden";
    if (home) home.inert = true;
    skipRef.current?.focus({ preventScroll:true });
    function keydown(e: KeyboardEvent) {
      if (e.key === "Escape") { e.preventDefault(); finish(); }
      if (e.key === "Tab") {
        const buttons = Array.from(overlayRef.current?.querySelectorAll<HTMLButtonElement>("button:not([disabled])") ?? []);
        if (!buttons.length) return;
        const first = buttons[0], last = buttons[buttons.length - 1];
        if (e.shiftKey && (document.activeElement === first || !overlayRef.current?.contains(document.activeElement))) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && (document.activeElement === last || !overlayRef.current?.contains(document.activeElement))) { e.preventDefault(); first.focus(); }
      }
    }
    document.addEventListener("keydown", keydown);
    return () => { document.body.style.overflow = bodyOverflow; if (home) home.inert = wasInert; document.removeEventListener("keydown", keydown); };
  }, [active]);

  useEffect(() => {
    if (phase === "gate") knockRef.current?.focus({ preventScroll:true });
  }, [phase]);

  function knock() {
    if (phase !== "gate") return;
    if (!muted) playKnock();
    if (reduced) { finish(); return; }
    setPhase("knocking");
    timeout.current.push(setTimeout(() => setPhase("opening"), 470));
    timeout.current.push(setTimeout(() => setPhase("entering"), 1670));
    timeout.current.push(setTimeout(() => finish(), 2450));
  }

  if (!active) return null;

  return <div key={run} ref={overlayRef} role="dialog" aria-modal="true" aria-label="Welcome to Pragati Public School" className={`arrival-overlay arrival-${phase}`}>
    <div className="arrival-journey" aria-hidden="true">
      <div className="arrival-space">
        <div className="arrival-starfield"/>
        <img className="arrival-earth" src="/media/entrance/earth.jpg" alt="" fetchPriority="high" onError={e => { if(e.currentTarget.src !== EARTH_REMOTE) e.currentTarget.src = EARTH_REMOTE; }}/>
        <div className="arrival-space-label"><span className="arrival-location-mark"/><span>India</span></div>
      </div>
      <div className="arrival-delhi">
        <img src="/media/entrance/delhi.jpg" alt="" onError={e => { if(e.currentTarget.src !== DELHI_REMOTE) e.currentTarget.src = DELHI_REMOTE; }}/>
        <div className="arrival-delhi-shade"/>
        <div className="arrival-delhi-label"><MapPin size={25}/><strong>New Delhi</strong><span>India</span></div>
      </div>
      <div className="arrival-journey-credit">Earth: NASA Earth Observatory · Delhi: NASA/GSFC/METI/ERSDAC/JAROS, U.S./Japan ASTER Science Team</div>
      <div className="arrival-journey-title"><span>PRAGATI PUBLIC SCHOOL</span><strong>A journey begins.</strong></div>
    </div>

    <div className="arrival-campus-scene">
      <div className="arrival-campus-backdrop"><img src="/media/campus.jpg" alt="Pragati Public School campus" onError={e => { if(e.currentTarget.src !== CAMPUS_REMOTE) e.currentTarget.src = CAMPUS_REMOTE; }}/></div>
      <div className="arrival-campus-vignette"/>
      <div className="arrival-gate-architecture" aria-hidden="true">
        <div className="arrival-arch">
          <div className="arrival-arch-line"/><span>PRAGATI PUBLIC SCHOOL</span><small>SECTOR 13 · DWARKA</small>
        </div>
        <div className="arrival-post arrival-post-left"><span/><i/></div>
        <div className="arrival-post arrival-post-right"><span/><i/></div>
        <div className="arrival-doorway">
          <GateLeaf side="left"/><GateLeaf side="right"/>
        </div>
        <div className="arrival-ground"/>
      </div>
      {(phase === "gate" || phase === "knocking") && <div className="arrival-knock-zone">
        <button ref={knockRef} onClick={knock} disabled={phase === "knocking"} className="arrival-knock" aria-label="Knock on the school gate to enter">
          <span className="arrival-knock-circle"><Hand size={33} strokeWidth={1.7}/></span>
          <strong>{phase === "knocking" ? "Knocking…" : "Knock to enter"}</strong>
          <span className="arrival-knock-caption">{phase === "knocking" ? "Opening the gate" : "Tap the gate to open"}</span>
        </button>
      </div>}
      {(phase === "opening" || phase === "entering") && <div className="arrival-welcome" role="status">Welcome to Pragati</div>}
    </div>
    <div className="arrival-controls">
      {phase !== "approach" && <button title={muted ? "Enable knock sound" : "Mute knock sound"} aria-label={muted ? "Enable knock sound" : "Mute knock sound"} aria-pressed={muted} className="arrival-sound" onClick={() => setMuted(m => !m)}>{muted ? <VolumeX size={19}/> : <Volume2 size={19}/>}</button>}
      <button ref={skipRef} className="arrival-skip" onClick={() => finish()}>Skip intro</button>
    </div>
    <span className="arrival-sr-status" aria-live="polite">{phase === "approach" ? "Traveling to Pragati Public School in New Delhi." : phase === "gate" ? "You have reached the school gate. Knock to enter, or skip the introduction." : phase === "knocking" ? "Knocking on the gate." : "Welcome. The gate is opening."}</span>
  </div>;
}
