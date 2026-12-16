"use client";
import { useState } from "react";
import { LINKS, SPOTS } from "@/lib";
import Pic from "./Pic";

export default function PoolClub() {
  const [{ on, prev }, set] = useState({ on: 0, prev: 0 });
  const pick = (n: number) => set((s) => (s.on === n ? s : { on: n, prev: s.on }));
  return (
    <section className="pool panel" id="pool-club" tabIndex={-1} data-snap aria-labelledby="pool-h">
      <div className="pool-copy">
        <div className="head">
          <h2 id="pool-h">Pool Club</h2>
          <p className="hours">Daily, 10am to 8pm</p>
        </div>
        <ul className="spots">
          {SPOTS.map((s, n) => (
            <li key={s.name} data-on={n === on || undefined}>
              <button type="button" aria-pressed={n === on} onClick={() => pick(n)} onPointerEnter={(e) => { if (e.pointerType === "mouse") pick(n); }}>
                <span className="name">{s.name}</span>
                <span className="cap">{s.cap}</span>
              </button>
            </li>
          ))}
        </ul>
        <a className="btn btn-navy" href={LINKS.table} target="_blank" rel="noreferrer">Reserve</a>
      </div>
      <div className="stack pool-pics">
        {SPOTS.map((s, n) => (
          <div key={s.name} className="layer" data-state={n === on ? "on" : n === prev ? "prev" : undefined} aria-hidden={n !== on}>
            <Pic name={s.img} w={s.w} h={s.h} alt={s.alt} sizes="(max-width: 860px) 92vw, 42vw" />
          </div>
        ))}
      </div>
    </section>
  );
}
