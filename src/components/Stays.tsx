"use client";
import { useEffect, useRef, useState } from "react";
import { LINKS, SUITES } from "@/lib";
import Pic from "./Pic";

const BEAT = 1000;
const REST = 4000;

export default function Stays() {
  const root = useRef<HTMLElement>(null);
  const [{ on, prev }, set] = useState({ on: 0, prev: 0 });
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const rest = useRef(0);
  const holding = useRef(false); // read by the timer, which can fire before a hover has rendered

  const pick = (n: number) => set((s) => (s.on === n ? s : { on: n, prev: s.on }));
  const keep = (v: boolean) => { clearTimeout(rest.current); holding.current = v; setHeld(v); };
  const hold = () => keep(true);
  const release = () => keep(false);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.5 });
    io.observe(root.current!);
    return () => { io.disconnect(); clearTimeout(rest.current); };
  }, []);

  // One suite a second while the section is on screen. A hovered, focused or tapped name holds it.
  useEffect(() => {
    if (!seen || held || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const next = (on + 1) % SUITES.length;
    const img = root.current!.querySelectorAll<HTMLImageElement>(".layer img")[next];
    let timer = 0;
    const step = () => {
      if (img.complete && !holding.current) pick(next);
      else timer = window.setTimeout(step, 100);
    };
    timer = window.setTimeout(step, BEAT);
    return () => clearTimeout(timer);
  }, [on, seen, held]);

  const s = SUITES[on];
  return (
    <section ref={root} className="stays panel" id="stays" tabIndex={-1} data-snap aria-labelledby="stays-h">
      <div className="stays-stage" style={{ backgroundColor: s.wall, color: s.ink }}>
        <div className="stack stays-pics">
          {SUITES.map((x, n) => (
            <div key={x.name} className="layer" data-state={n === on ? "on" : n === prev ? "prev" : undefined} aria-hidden={n !== on}>
              <Pic name={x.img} w={x.w} h={x.h} alt={x.alt} sizes="(max-width: 860px) 92vw, 54vw" />
            </div>
          ))}
        </div>
        <div className="stays-copy">
          <div className="head">
            <h2 id="stays-h">Stays</h2>
            <p className="suite-info" key={s.name}>{s.has.slice(0, 2).join(", ")}</p>
          </div>
          <ul
            className="suites"
            onPointerLeave={(e) => { if (e.pointerType === "mouse") release(); }}
            onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) release(); }}
          >
            {SUITES.map((x, n) => (
              <li key={x.name}>
                <button
                  type="button"
                  aria-pressed={n === on}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse") { hold(); pick(n); } }}
                  onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) { hold(); pick(n); } }}
                  onPointerUp={(e) => { if (e.pointerType !== "mouse") { hold(); rest.current = window.setTimeout(release, REST); } }}
                  onClick={() => pick(n)}
                >
                  {x.name}
                </button>
              </li>
            ))}
          </ul>
          <a className="btn" style={{ backgroundColor: s.ink, color: s.wall }} href={LINKS.stay} target="_blank" rel="noreferrer">Book a Suite</a>
        </div>
      </div>
    </section>
  );
}
