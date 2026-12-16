"use client";
import { useEffect, useRef, useState } from "react";
import { MOMENTS } from "@/lib";
import type { DayScene } from "./dayScene";

const clock = (h: number) => {
  const m = Math.round((h * 60) / 5) * 5;
  const hh = Math.floor(m / 60);
  return { t: `${((hh + 11) % 12) + 1}:${String(m % 60).padStart(2, "0")}`, p: hh < 12 ? "am" : "pm" };
};

// Each moment holds for a beat, then time runs on to the next.
const hourAt = (p: number) => {
  const x = p * (MOMENTS.length - 1), k = Math.min(Math.floor(x), MOMENTS.length - 2);
  const f = Math.min(Math.max((x - k - 0.18) / 0.64, 0), 1), e = f * f * (3 - 2 * f);
  return { h: MOMENTS[k].at + (MOMENTS[k + 1].at - MOMENTS[k].at) * e, n: k + (f > 0.55 ? 1 : 0) };
};

export default function Day() {
  const track = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef<HTMLSpanElement>(null);
  const ap = useRef<HTMLSpanElement>(null);
  const bar = useRef<HTMLSpanElement>(null);
  const [i, setI] = useState(0);

  useEffect(() => {
    const el = track.current!;
    const stage = el.firstElementChild as HTMLElement;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scene: DayScene | null = null, dead = false, loading = false, inView = false, idx = 0;

    const update = () => {
      const r = el.getBoundingClientRect();
      if (r.top > innerHeight * 1.6 || r.bottom < -innerHeight) return;
      const p = Math.min(Math.max(-(r.top - parseFloat(getComputedStyle(stage).top)) / (r.height - stage.offsetHeight), 0), 1);
      const { h, n } = hourAt(p), c = clock(h);
      if (time.current) time.current.textContent = c.t;
      if (ap.current) ap.current.textContent = c.p;
      if (bar.current) bar.current.style.transform = `scaleX(${p})`;
      scene?.setHour(h);
      if (n !== idx) setI((idx = n));
    };
    const near = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting || loading) return;
      loading = true;
      import("./dayScene").then(({ createDayScene }) => {
        if (dead || !canvas.current) return;
        try {
          scene = createDayScene(canvas.current, still);
          update();
          scene.setVisible(inView);
          canvas.current.style.opacity = "1";
        } catch {
          /* No WebGL: the sky gradient behind the canvas stays. */
        }
      });
    }, { rootMargin: "60% 0px" });
    const vis = new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      scene?.setVisible(inView);
      update();
    });
    // Three.js waits for the first sign of intent, or a quiet moment after load.
    const wake = ["scroll", "pointermove", "touchstart", "keydown"] as const;
    const arm = () => {
      clearTimeout(timer);
      wake.forEach((t) => window.removeEventListener(t, arm));
      near.observe(el);
    };
    const timer = matchMedia("(pointer: coarse)").matches ? 0 : window.setTimeout(arm, 6000);
    wake.forEach((t) => window.addEventListener(t, arm, { passive: true }));
    vis.observe(el);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      dead = true;
      clearTimeout(timer);
      wake.forEach((t) => window.removeEventListener(t, arm));
      near.disconnect();
      vis.disconnect();
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      scene?.dispose();
    };
  }, []);

  return (
    <section ref={track} className="day" id="day" tabIndex={-1} data-snap data-tall aria-labelledby="day-h">
      <div className="day-stage" data-tone={MOMENTS[i].tone}>
        <h2 id="day-h" className="sr">The rhythm of Ulu, from sunrise to night</h2>
        <div className="day-sky">
          <canvas ref={canvas} role="img" aria-label="The Indian Ocean seen past Ulu’s yellow parasols, with the sun moving from morning to night as you scroll" />
        </div>
        <div className="day-strip">
          <span className="day-bar" ref={bar} aria-hidden="true" />
          <p className="day-clock" aria-hidden="true"><span ref={time}>7:30</span><span ref={ap} className="day-ap">am</span></p>
          <ol className="day-list">
            {MOMENTS.map((x, n) => (
              <li key={x.title} data-on={n === i || undefined} inert={n !== i}>
                <h3>{x.title}</h3>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
