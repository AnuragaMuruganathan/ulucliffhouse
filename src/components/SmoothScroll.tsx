"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const headerH = () => document.querySelector<HTMLElement>(".bar")?.offsetHeight ?? 72;
const topOf = (el: Element) => Math.round(el.getBoundingClientRect().top + window.scrollY - headerH());

export default function SmoothScroll() {
  useEffect(() => {
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = reduce ? null : new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    const settles = !!lenis && matchMedia("(min-width: 1000px) and (min-height: 640px) and (pointer: fine)").matches;
    let points: number[] = [], timer = 0, gliding = false;
    const tick = (t: number) => lenis?.raf(t * 1000);

    if (lenis) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
    }

    // Settle a section flush under the header when the reader stops close to its edge.
    const measure = () => {
      points = [];
      document.querySelectorAll("[data-snap]").forEach((el) => {
        points.push(topOf(el));
        if (el.hasAttribute("data-tall")) points.push(Math.round(el.getBoundingClientRect().bottom + scrollY - innerHeight));
      });
    };
    const settle = () => {
      if (!lenis || gliding || lenis.isStopped) return;
      const y = scrollY;
      const to = points.reduce((a, b) => (Math.abs(b - y) < Math.abs(a - y) ? b : a), points[0] ?? y);
      const d = Math.abs(to - y);
      if (d < 2 || d > innerHeight * 0.3) return;
      gliding = true;
      lenis.scrollTo(to, { duration: 0.75, easing: (t) => 1 - Math.pow(1 - t, 4), onComplete: () => { gliding = false; } });
    };
    const interrupt = () => { gliding = false; };
    const onScroll = () => {
      clearTimeout(timer);
      timer = window.setTimeout(settle, 190);
    };
    if (settles) {
      measure();
      ScrollTrigger.addEventListener("refresh", measure);
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("wheel", interrupt, { passive: true });
      window.addEventListener("keydown", interrupt);
    }

    const go = (id: string, instant = false) => {
      const el = id ? document.getElementById(id) : null;
      if (!el) return;
      const y = id === "top" ? 0 : topOf(el);
      if (lenis && !instant) lenis.scrollTo(y, { duration: 1.3, easing: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2), lock: true });
      else if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo(0, y);
    };
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
      const id = a.hash.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      e.preventDefault();
      history.pushState(null, "", a.hash);
      go(id);
      el.focus({ preventScroll: true });
    };
    const onPop = () => go(location.hash.slice(1) || "top");
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    if (location.hash) requestAnimationFrame(() => go(location.hash.slice(1), true));

    const onMenu = (e: Event) => ((e as CustomEvent).detail ? lenis?.stop() : lenis?.start());
    window.addEventListener("ulu:menu", onMenu);

    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("ulu:menu", onMenu);
      clearTimeout(timer);
      ScrollTrigger.removeEventListener("refresh", measure);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", interrupt);
      window.removeEventListener("keydown", interrupt);
      gsap.ticker.remove(tick);
      lenis?.destroy();
    };
  }, []);
  return null;
}
