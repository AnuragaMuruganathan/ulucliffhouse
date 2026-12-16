"use client";
import { useEffect } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/** Page-level scroll choreography. The oval comes from the suites’ mirrors and skylights. */
export default function Motion() {
  useEffect(() => {
    // Nothing here is on the first screen, so it waits for the first input and leaves the opening alone.
    const wake = ["scroll", "wheel", "pointerdown", "touchstart", "keydown"];
    let ctx: gsap.Context | undefined;
    const start = () => {
      off();
      ctx = gsap.context(() => {
        gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
          gsap.utils.toArray<HTMLElement>("[data-oval]").forEach((el, i) => {
            gsap.fromTo(el,
              { clipPath: "ellipse(26% 30% at 50% 50%)" },
              { clipPath: "ellipse(75% 75% at 50% 50%)", ease: "none", scrollTrigger: { trigger: el.closest(".panel"), start: `top ${92 - (i % 3) * 8}%`, end: "top 18%", scrub: true } });
          });
          gsap.utils.toArray<HTMLElement>("[data-drift] img").forEach((el) => {
            gsap.fromTo(el, { yPercent: -5, scale: 1.12 }, { yPercent: 5, scale: 1.12, ease: "none", scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true } });
          });
          gsap.fromTo(".visit-pic img", { scale: 1.16 }, { scale: 1, ease: "none", scrollTrigger: { trigger: ".visit", start: "top bottom", end: "top 18%", scrub: true } });
          gsap.utils.toArray<HTMLElement>("[data-unroll]").forEach((el, i) => {
            gsap.fromTo(el, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", delay: i * 0.1, scrollTrigger: { trigger: el, start: "top 88%", once: true } });
          });
        });
      });
    };
    const timer = window.setTimeout(start, 3000);
    const off = () => {
      clearTimeout(timer);
      wake.forEach((e) => window.removeEventListener(e, start));
    };
    wake.forEach((e) => window.addEventListener(e, start, { passive: true }));
    return () => {
      off();
      ctx?.revert();
    };
  }, []);
  return null;
}
