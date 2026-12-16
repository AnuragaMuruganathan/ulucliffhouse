"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { NAV } from "@/lib";

export default function Header() {
  const [active, setActive] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-50% 0px -49% 0px" },
    );
    document.querySelectorAll("main > section[id]").forEach((s) => io.observe(s));
    const wide = matchMedia("(min-width: 1080px)");
    const close = () => dialog.current?.close();
    wide.addEventListener("change", close);
    return () => {
      io.disconnect();
      wide.removeEventListener("change", close);
    };
  }, []);

  const menu = (open: boolean) => {
    window.dispatchEvent(new CustomEvent("ulu:menu", { detail: open }));
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  };

  return (
    <header className="bar">
      <a href="#top" className="bar-logo" aria-label="Ulu Cliffhouse, back to top">
        <Image src="/img/logo-blue.webp" width={480} height={361} alt="Ulu Cliffhouse" priority />
      </a>
      <nav aria-label="Main" className="bar-nav">
        {NAV.map(([id, label]) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? "location" : undefined}>
            {label}
          </a>
        ))}
      </nav>
      <a href="#contact" className="btn btn-navy bar-cta">Reserve</a>
      <button type="button" className="bar-menu" onClick={() => menu(true)} aria-haspopup="dialog">Menu</button>

      <dialog ref={dialog} className="sheet" aria-label="Menu" data-lenis-prevent onClose={() => window.dispatchEvent(new CustomEvent("ulu:menu", { detail: false }))}>
        <div className="sheet-top">
          <Image src="/img/logo-blue.webp" width={480} height={361} alt="" />
          <button type="button" className="bar-menu" onClick={() => menu(false)}>Close</button>
        </div>
        <nav aria-label="Mobile">
          {NAV.map(([id, label]) => (
            <a key={id} href={`#${id}`} onClick={() => menu(false)}>{label}</a>
          ))}
        </nav>
        <a href="#contact" className="btn btn-navy" onClick={() => menu(false)}>Reserve</a>
      </dialog>
    </header>
  );
}
