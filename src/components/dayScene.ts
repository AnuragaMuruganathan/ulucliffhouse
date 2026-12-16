import * as THREE from "three";
import { Water } from "three/examples/jsm/objects/Water.js";
import { Sky } from "three/examples/jsm/objects/Sky.js";

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const PANELS = 8;

/** Woven thread bump for the parasol canvas. */
function weave() {
  const n = 256;
  const c = document.createElement("canvas");
  c.width = c.height = n;
  const g = c.getContext("2d")!;
  const d = g.createImageData(n, n);
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) {
      const over = ((x >> 2) + (y >> 2)) % 2;
      const v = 120 + Math.sin((((over ? x : y) % 4) / 4) * Math.PI) * 90 + Math.random() * 30;
      const i = (y * n + x) * 4;
      d.data[i] = d.data[i + 1] = d.data[i + 2] = v;
      d.data[i + 3] = 255;
    }
  g.putImageData(d, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.anisotropy = 8;
  t.repeat.set(7, 7);
  return t;
}

/** Eight separately sewn panels with sag between the ribs, crisp seams and a scalloped, fringed valance. */
function parasol(cloth: THREE.Material, trim: THREE.Material, wood: THREE.Material) {
  const g = new THREE.Group();
  const R = 1.55, H = 0.62, half = Math.PI / PANELS;
  const at = (a: number, r: number, lift = 0) => {
    const local = a / half;
    const rr = r * R * lerp(1, Math.cos(half) / Math.cos(a), 0.92);
    const sag = 0.075 * (1 - local * local) * Math.sin(Math.PI * Math.min(r * 0.82 + 0.1, 1));
    return new THREE.Vector3(Math.cos(a) * rr, lift + H * (1 - Math.pow(r, 1.12)) - sag, Math.sin(a) * rr);
  };
  const surface = (f: (u: number, v: number) => THREE.Vector3, nu: number, nv: number) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const p = f(i / nu, j / nv);
        pos.push(p.x, p.y, p.z);
        uv.push(i / nu, j / nv);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const a = j * (nu + 1) + i, b = a + nu + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    return geo;
  };
  const ang = (u: number) => (u - 0.5) * 2 * half;
  const top = surface((u, v) => at(ang(u), 0.13 + v * 0.87), 14, 18);
  const cap = surface((u, v) => at(ang(u), v * 0.26 + 0.004, 0.055), 14, 6);
  const scallop = (u: number) => 0.15 + 0.035 * Math.abs(Math.sin(u * Math.PI * 3));
  const hang = (u: number, y: number) => {
    const p = at(ang(u), 1);
    const out = 1 + 0.012 * Math.sin(u * Math.PI * 6);
    return new THREE.Vector3(p.x * out, p.y - y, p.z * out);
  };
  const valance = surface((u, v) => hang(u, v * scallop(u)), 36, 4);
  const fringe = surface((u, v) => hang(u, scallop(u) + v * 0.045), 36, 1);
  const rod = new THREE.CylinderGeometry(0.011, 0.014, 1, 8);
  const up = new THREE.Vector3(0, 1, 0);
  const strut = (a: THREE.Vector3, b: THREE.Vector3) => {
    const m = new THREE.Mesh(rod, wood);
    m.position.copy(a).lerp(b, 0.5);
    m.scale.y = a.distanceTo(b);
    m.quaternion.setFromUnitVectors(up, b.clone().sub(a).normalize());
    return m;
  };
  for (let i = 0; i < PANELS; i++) {
    const p = new THREE.Group();
    p.rotation.y = i * 2 * half;
    p.add(new THREE.Mesh(top, cloth), new THREE.Mesh(cap, cloth), new THREE.Mesh(valance, cloth), new THREE.Mesh(fringe, trim));
    const under = new THREE.Vector3(0, -0.03, 0);
    p.add(strut(at(half, 0.03).add(under), at(half, 0.965).add(under)));
    p.add(strut(new THREE.Vector3(0.04, -0.28, 0).applyAxisAngle(up, -half), at(half, 0.55).add(under)));
    g.add(p);
  }
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 4.4, 20), wood);
  pole.position.y = -1.6;
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.12, 20), wood);
  hub.position.y = -0.28;
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.045, 20, 14), wood);
  finial.position.y = H + 0.1;
  finial.scale.y = 1.3;
  g.add(pole, hub, finial);
  return g;
}

export type DayScene = { setHour(h: number): void; setVisible(v: boolean): void; dispose(): void };

export function createDayScene(canvas: HTMLCanvasElement, still: boolean): DayScene {
  const small = innerWidth < 860;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.4 : 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 20000);

  let hour = 7.5, cur = -1, visible = false, raf = 0, dead = false, last = 0;
  const ptr = { x: 0, y: 0, cx: 0, cy: 0 };
  const CAM_Y = 46;
  const kick = () => {
    if (!raf && visible && !dead) raf = requestAnimationFrame(frame);
  };

  const sunDir = new THREE.Vector3();
  const sky = new Sky();
  sky.scale.setScalar(9000);
  scene.add(sky);
  const haze = new THREE.FogExp2(0xffffff, 0.00022);
  scene.fog = haze;
  const S = sky.material.uniforms;
  S.cloudElevation.value = 0.35;
  // Grade the analytic sky toward the venue's own sunset photographs, with a sun the eye can read.
  const tint = { value: new THREE.Color(1, 1, 1) };
  S.uTint = tint;
  sky.material.fragmentShader = sky.material.fragmentShader
    .replace("void main() {", "uniform vec3 uTint;\nvoid main() {")
    .replace(/sunAngularDiameterCos = [\d.]+;/, "sunAngularDiameterCos = 0.99978;")
    .replace("* 50000.0", "* 7000.0")
    .replace("#include <tonemapping_fragment>", "gl_FragColor.rgb *= uTint;\n#include <tonemapping_fragment>");
  S.mieDirectionalG.value = 0.8;

  const nightMat = new THREE.ShaderMaterial({
    side: THREE.BackSide, transparent: true, depthWrite: false,
    uniforms: { k: { value: 0 } },
    vertexShader: "varying float y; void main(){ y = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
    fragmentShader: "varying float y; uniform float k; void main(){ vec3 c = mix(vec3(.060,.085,.17), vec3(.010,.020,.060), smoothstep(-.02,.42,y)); c += vec3(.16,.055,.02)*exp(-max(y,0.)*16.)*.55; gl_FragColor = vec4(c,k); }",
  });
  const night = new THREE.Mesh(new THREE.SphereGeometry(8000, 32, 24), nightMat);
  night.renderOrder = 1;
  scene.add(night);

  const starPos: number[] = [];
  for (let i = 0; i < 700; i++) {
    const a = Math.PI + (Math.random() - 0.5) * 2.2, e = 0.05 + Math.random() * 0.7;
    starPos.push(Math.sin(a) * Math.cos(e) * 7000, Math.sin(e) * 7000, Math.cos(a) * Math.cos(e) * 7000);
  }
  const starMat = new THREE.PointsMaterial({ color: 0xdfe8ff, size: 1.5, sizeAttenuation: false, transparent: true, opacity: 0, depthWrite: false });
  const stars = new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3)), starMat);
  stars.renderOrder = 2;
  scene.add(stars);

  const normals = new THREE.TextureLoader().load("/tex/wavenormals.webp", kick);
  normals.wrapS = normals.wrapT = THREE.RepeatWrapping;
  normals.anisotropy = 8;
  const res = small ? 256 : 512;
  const water = new Water(new THREE.PlaneGeometry(12000, 12000), {
    textureWidth: res, textureHeight: res, waterNormals: normals,
    sunDirection: new THREE.Vector3(), sunColor: 0xffffff, waterColor: 0x0b4a63, distortionScale: 2.6, fog: true,
  });
  water.rotation.x = -Math.PI / 2;
  scene.add(water);
  const W = (water.material as THREE.ShaderMaterial).uniforms;
  W.size.value = 2.6;
  // Calmer, wind-driven slopes: fine chop leads, long swell only tints it.
  const wm = water.material as THREE.ShaderMaterial;
  const gentler = wm.fragmentShader
    .replace("texture2D( normalSampler, uv2 )", "mix( vec4( .5, .5, 1., 1. ), texture2D( normalSampler, uv2 ), .45 )")
    .replace("noise.xzy * vec3( 1.5, 1.0, 1.5 )", "noise.xzy * vec3( .62, 1.0, .62 )")
    .replace("pow( ( 1.0 - theta ), 5.0 );", "pow( ( 1.0 - theta ), 5.0 );\n\t\t\t\t\treflectance *= .82;");
  wm.fragmentShader = gentler;

  // Chop breaks the sun into glitter, so the mirror pass must not carry a clean disc.
  const mirror = water.onBeforeRender;
  water.onBeforeRender = (...args) => {
    S.showSunDisc.value = 0;
    mirror.apply(water, args);
    S.showSunDisc.value = 1;
  };

  const bump = weave();
  const glow = { uSun: { value: new THREE.Vector3(0, 1, 0) }, uGlow: { value: new THREE.Color(0, 0, 0) } };
  const cloth = new THREE.MeshPhysicalMaterial({
    color: 0xe2a128, roughness: 0.9, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new THREE.Color(0xffe2a0),
    bumpMap: bump, bumpScale: 0.7, side: THREE.DoubleSide,
  });
  // Light passing through the cloth when the sun is on the far side.
  cloth.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, glow);
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nuniform vec3 uSun; uniform vec3 uGlow;")
      .replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uGlow * (.18 + .82*max(dot(-normal, uSun),0.));");
  };
  const trim = new THREE.MeshStandardMaterial({ color: 0xf3ead8, roughness: 1, side: THREE.DoubleSide });
  const wood = new THREE.MeshStandardMaterial({ color: 0x6a4225, roughness: 0.62 });

  const proto = parasol(cloth, trim, wood);
  // You are sitting under them, on the edge: canopies hang into frame and the poles leave it.
  const spots: [number, number, number, number][] = small
    ? [[-0.75, 0.98, -3.3, 0.2]]
    : [[-2.15, 0.86, -3.5, 0.28], [2.75, 1.02, -4.1, 0.62]];
  const brollies = spots.map(([x, y, z, r], i) => {
    const b = i ? proto.clone() : proto;
    b.position.set(x, y, z);
    b.rotation.y = r;
    b.rotation.z = (i % 2 ? 1 : -1) * 0.02;
    return b;
  });
  const deck = new THREE.Group();
  deck.position.y = CAM_Y;
  deck.add(...brollies);
  scene.add(deck);

  const sun = new THREE.DirectionalLight(0xffffff, 3);
  const amb = new THREE.HemisphereLight(0xbfdcf2, 0x5d6a60, 1.4);
  const fire = new THREE.PointLight(0xffa860, 0, 16, 1.6);
  fire.position.set(small ? 0 : -2.6, CAM_Y - 1.8, -7.2);
  const fire2 = new THREE.PointLight(0xffb070, 0, 14, 1.6);
  fire2.position.set(4.6, CAM_Y - 2.4, -9);
  scene.add(sun, sun.target, amb, fire, fire2);

  const c1 = new THREE.Color(), c2 = new THREE.Color();
  const apply = (h: number) => {
    // Sunrise lands behind the cliff (east), sunset dead ahead over the ocean (west).
    const th = ((h - 6.1) / (18.55 - 6.1)) * Math.PI;
    const down = smoothstep(h, 18.3, 19.6);
    const el = h < 18.55 ? Math.sin(th) * 0.86 : -(h - 18.55) * 0.075;
    sunDir.set(0.1, Math.max(el, -0.13), Math.cos(Math.min(th, 3.3))).normalize();
    const low = 1 - smoothstep(sunDir.y, 0.02, 0.42);
    const pm = h > 12;
    S.sunPosition.value.copy(sunDir);
    const eve = pm ? low : low * 0.35;
    S.turbidity.value = lerp(1.2, 9, eve);
    S.rayleigh.value = lerp(0.9, 2.6, eve);
    S.mieCoefficient.value = lerp(0.002, 0.0045, eve);
    S.cloudCoverage.value = lerp(0.17, 0.3, eve);
    S.cloudDensity.value = lerp(0.14, 0.28, eve);
    renderer.toneMappingExposure = lerp(lerp(lerp(0.4, 0.27, smoothstep(h, 11, 16)), 0.15, eve), 0.8, down);
    tint.value.setRGB(1, 1, 1).lerp(c2.setRGB(1.25, 0.6, 0.3), smoothstep(eve, 0.45, 1));
    // Haze is written in display values: the water shader fogs after tone mapping.
    haze.color.setRGB(0.78, 0.87, 0.92).lerp(c2.setRGB(0.9, 0.46, 0.2), eve).lerp(c2.setRGB(0.17, 0.14, 0.2), down);
    nightMat.uniforms.k.value = down;
    starMat.opacity = smoothstep(h, 19.2, 20.6) * 0.8;
    const warm = c1.set(0xfff4e2).lerp(c2.set(0xffa255), Math.pow(low, 1.4) * (pm ? 1 : 0.45));
    sun.color.copy(warm);
    sun.intensity = lerp(9, 6, low) * smoothstep(sunDir.y, -0.04, 0.06);
    sun.position.copy(sunDir).multiplyScalar(60);
    amb.intensity = lerp(lerp(3.6, 3.4, low), 0.7, down);
    amb.color.set(0xcfe3f2).lerp(c2.set(0xf0a57c), low * (pm ? 0.75 : 0.2)).lerp(c2.set(0x3a4f8c), down);
    amb.groundColor.set(0x9a8f78).lerp(c2.set(0x1a1c2c), down);
    glow.uGlow.value.copy(warm).multiplyScalar(lerp(1.5, 4.2, low) * smoothstep(sunDir.y, -0.05, 0.05));
    fire.intensity = smoothstep(h, 17.4, 20) * 17;
    fire2.intensity = smoothstep(h, 17.6, 20) * 15;
    W.waterColor.value.set(0x1a8796).lerp(c2.set(0x16334f), low * 0.85).lerp(c2.set(0x03070f), down);
    W.sunColor.value.copy(warm).multiplyScalar(lerp(lerp(0.55, 0.9, low), 0.03, down));
    W.sunDirection.value.copy(sunDir);
    W.distortionScale.value = lerp(2.2, 3.2, low);
  };

  function frame(now: number) {
    raf = 0;
    if (dead || !visible) return;
    const dt = clamp((now - last) / 1000, 0, 0.05);
    last = now;
    if (cur < 0 || still) cur = hour;
    cur += (hour - cur) * (1 - Math.exp(-dt * 7));
    apply(cur);
    const day = (cur - 7.5) / 13.5;
    ptr.cx += (ptr.x - ptr.cx) * 0.04;
    ptr.cy += (ptr.y - ptr.cy) * 0.04;
    camera.position.set(lerp(-0.55, 0.55, day) + ptr.cx * 0.35, CAM_Y + lerp(0.25, -0.15, day) - ptr.cy * 0.12, lerp(0.9, -0.5, day));
    camera.lookAt(camera.position.x * 0.4, CAM_Y + 0.15, -60);
    camera.updateMatrixWorld();
    if (!still) {
      W.time.value += dt * 0.55;
      const t = now / 1000;
      brollies.forEach((b, i) => { b.rotation.x = Math.sin(t * 0.7 + i * 1.7) * 0.006; });
      const flick = 1 + Math.sin(t * 9) * 0.04 + Math.sin(t * 23.7) * 0.03;
      fire.intensity *= flick;
      fire2.intensity *= flick;
    }
    glow.uSun.value.copy(sunDir).transformDirection(camera.matrixWorldInverse);
    renderer.render(scene, camera);
    if (!still) kick();
  }

  const move = (e: PointerEvent) => {
    ptr.x = (e.clientX / innerWidth) * 2 - 1;
    ptr.y = (e.clientY / innerHeight) * 2 - 1;
  };
  if (!still) window.addEventListener("pointermove", move, { passive: true });
  const ro = new ResizeObserver(() => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 1 ? 50 : 36;
    camera.updateProjectionMatrix();
    kick();
  });
  ro.observe(canvas);

  return {
    setHour(h) { hour = h; kick(); },
    setVisible(v) {
      visible = v;
      if (v) { last = performance.now(); kick(); }
    },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("pointermove", move);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose?.();
        ([] as THREE.Material[]).concat(m.material ?? []).forEach((x) => x.dispose());
      });
      normals.dispose();
      bump.dispose();
      renderer.dispose();
    },
  };
}
