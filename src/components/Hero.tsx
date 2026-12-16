"use client";
import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const VERT = `attribute vec2 p; varying vec2 v; void main(){ v = vec2(p.x*.5+.5, .5-p.y*.5); gl_Position = vec4(p,0.,1.); }`;

// Refracts only the water inside the photograph: the pool by outline, the sea by colour.
const FRAG = `precision highp float;
varying vec2 v; uniform sampler2D img, nrm; uniform float t; uniform vec2 ptr;
const float H0 = .4896;
vec3 photo(vec2 p){ return texture2D(img, vec2(p.x, (p.y*1598.+420.)/2018.)).rgb; }
float edge(vec2 p, vec2 a, vec2 b){ vec2 d=b-a; return (d.x*(p.y-a.y)-d.y*(p.x-a.x))/length(d); }
void main(){
  vec2 uv = vec2(v.x, (mix(H0,1.,v.y)*2018.-420.)/1598.);
  vec3 base = photo(uv);
  float pool = smoothstep(0.,.012, edge(uv, vec2(.07,.738), vec2(.95,.714)));
  pool *= smoothstep(0.,.012, -edge(uv, vec2(0.,.944), vec2(1.,.922)));
  pool *= smoothstep(0.,.012, edge(uv, vec2(0.,.80), vec2(.09,.735)));
  float blue = smoothstep(.03,.16, base.b-base.r);
  pool *= smoothstep(-.05,.1, base.b-base.r+.04);
  float sea = blue*smoothstep(.36,.40,uv.y)*(1.-smoothstep(.53,.56,uv.y));
  float d = max(uv.y-.64,.03);
  vec2 q = vec2((uv.x-.5)/d*.22, .12/d);
  vec3 n = texture2D(nrm, q*1.1+vec2(t*.012,t*.020)).xyz + texture2D(nrm, q*2.3-vec2(t*.016,-t*.013)).xyz - 1.;
  vec2 s = vec2(uv.x*7., (uv.y-.35)*34.);
  vec3 m = texture2D(nrm, s*.5+vec2(t*.01,-t*.018)).xyz*2.-1.;
  float near = exp(-dot(uv-ptr,uv-ptr)*90.);
  vec2 shift = n.xy*pool*(.0065+near*.006)*smoothstep(.70,.95,uv.y+.12) + m.xy*sea*.0016;
  vec3 c = photo(uv+shift);
  float spark = pow(max(dot(normalize(n),normalize(vec3(.35,.5,.8))),0.),26.);
  c += pool*spark*vec3(1.,.97,.88)*.20*smoothstep(.3,1.,uv.x);
  gl_FragColor = vec4(c,1.);
}`;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useGSAP(
    () => {
      gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
        // The lettering rises over the horizon in CSS; here it sets again as you scroll away.
        gsap.to(".hero-rise", { yPercent: 62, ease: "none", scrollTrigger: { trigger: root.current, start: "top 72px", end: "bottom top", scrub: true } });

        if (!matchMedia("(pointer: fine)").matches) return;
        const x = gsap.quickTo(".hero-rise", "x", { duration: 1.1, ease: "power3" });
        const move = (e: PointerEvent) => x((e.clientX / innerWidth - 0.5) * -26);
        root.current!.addEventListener("pointermove", move, { passive: true });
        return () => root.current?.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );

  useEffect(() => {
    const c = canvas.current!;
    const img = root.current!.querySelector<HTMLImageElement>(".hero-plate > img")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // The photograph is the first paint; the water starts once loading and the sunrise are done.
    let stop: (() => void) | undefined;
    let timer = 0;
    const arm = () => { timer = window.setTimeout(() => { stop = startWater(c, img, root.current!); }, matchMedia("(pointer: coarse)").matches ? 5000 : 2300); };
    if (document.readyState === "complete") arm();
    else window.addEventListener("load", arm, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("load", arm);
      stop?.();
    };
  }, []);

  // Phones see under half of the plate, so they get the lighter 1400px files.
  const sizes = "(max-width: 600px) 460px, max(100vw, 119vh)";
  return (
    <section ref={root} className="hero panel" id="top" tabIndex={-1} data-snap>
      <h1 className="sr">Ulu Cliffhouse, the iconic cliffside destination in the heart of Uluwatu</h1>
      <div className="hero-plate">
        <img src="/img/hero-tall.webp" srcSet="/img/hero-tall-s.webp 1400w, /img/hero-tall.webp 2400w" sizes={sizes} width={2400} height={2018} alt="The pool, yellow parasols and palms of Ulu Cliffhouse above the Indian Ocean" fetchPriority="high" />
        <canvas ref={canvas} aria-hidden="true" />
        <div className="hero-ulu" aria-hidden="true">
          <div className="hero-rise"><img src="/img/ulu.webp" width={1122} height={594} alt="" /></div>
        </div>
        <img className="hero-palms" src="/img/hero-palms.webp" srcSet="/img/hero-palms-s.webp 1400w, /img/hero-palms.webp 2400w" sizes={sizes} width={2400} height={1000} alt="" fetchPriority="low" decoding="async" />
      </div>
    </section>
  );
}

function startWater(c: HTMLCanvasElement, img: HTMLImageElement, host: HTMLElement): (() => void) | undefined {
    const gl = c.getContext("webgl", { antialias: false, alpha: true, powerPreference: "low-power" });
    if (!gl) return;
    let raf = 0, visible = true, dead = false, ready = false;
    const ptr = { x: -1, y: -1 };
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
    gl.useProgram(prog);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.bindAttribLocation(prog, 0, "p");
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    const u = (n: string) => gl.getUniformLocation(prog, n);
    const U = { t: u("t"), ptr: u("ptr") };
    const tex = (unit: number, src: HTMLImageElement, wrap: number, name: string) => {
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform1i(u(name), unit);
    };
    const size = () => {
      const r = Math.min(devicePixelRatio, 1.5);
      c.width = c.clientWidth * r;
      c.height = c.clientHeight * r;
      gl.viewport(0, 0, c.width, c.height);
    };
    const draw = (now: number) => {
      raf = 0;
      if (dead || !visible || !ready) return;
      gl.uniform1f(U.t, now / 1000);
      gl.uniform2f(U.ptr, ptr.x, ptr.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      raf = requestAnimationFrame(draw);
    };
    const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
    const n = new window.Image();
    n.src = "/tex/wavenormals.webp";
    Promise.all([n.decode(), img.decode().catch(() => {})]).then(() => {
      if (dead) return;
      tex(0, img, gl.CLAMP_TO_EDGE, "img");
      tex(1, n, gl.REPEAT, "nrm");
      size();
      ready = true;
      c.style.opacity = "1";
      kick();
    }).catch(() => {});
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); });
    io.observe(c);
    const ro = new ResizeObserver(() => ready && size());
    ro.observe(c);
    const move = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      ptr.x = (e.clientX - b.left) / b.width;
      ptr.y = ((0.4896 + ((e.clientY - b.top) / b.height) * 0.5104) * 2018 - 420) / 1598;
    };
    host.addEventListener("pointermove", move, { passive: true });
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      host.removeEventListener("pointermove", move);
    };
}
