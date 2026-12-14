"use client";

import { useEffect, useRef } from "react";
import { headLook } from "./headLook";
import { lighten } from "./HeroFace";

/**
 * The fourth hero figure: the same cartoon face (public/hero/face3.svg), but
 * wrapped onto a real 3D surface in WebGL and turned in perspective, instead
 * of faked with layers.
 *
 * The drawing is rasterised once to a texture (skin lightened, the Figma
 * backdrop dropped) and laid on a grid mesh. Inside the head's ellipse the
 * mesh bulges forward like the front of an egg; outside it (the ears, the
 * hair's ragged edge) it stays flat, a cut-out plane at the back, so the face
 * keeps its cartoon outline instead of turning into a ball. The texture is
 * projected straight on, so front-on it looks exactly like the drawing, and
 * turning shows the curve: the near cheek spreads, the far one squeezes.
 * The eyes are their own layers on the surface (fused in from the layered
 * Face option): the pupils roll inside the whites toward the cursor, and
 * now and then the eyes blink shut to a lid line.
 * Soft light from the upper left shades the curve. Line boil: the texture's
 * edges are nudged by stepped noise at 9fps, with grain, like the others.
 *
 * Plain WebGL 1, no library. No WebGL: nothing draws (switch to another
 * figure). Reduced motion: one still front-on frame.
 */

const SRC = "/hero/face3.svg";
const CROP = { x: 130, y: 370, w: 1790, h: 1310 };
const ASPECT = CROP.w / CROP.h;
// The head's ellipse (no ears), in 0..1 texture space.
const HEAD = { cx: 0.497, cy: 0.52, rx: 0.315, ry: 0.5 }; // inside the ears, so they stay on the flat
const DEPTH = 0.42; // how far the face bulges toward the viewer
const GRID = { x: 96, y: 72 };
const PAD = 1.25; // canvas is bigger than the drawing, so the turn has room

// The eyes, fused in from the layered version: lifted out of the drawing
// into their own two textures (whites, pupils), so on the 3D surface the
// pupils can roll inside the whites toward the cursor and the eyes can blink.
// Boxes in the Figma frame's units, measured off the drawing.
const EYE_BOXES = [
  { x0: 680, x1: 1000, y0: 1020, y1: 1220 },
  { x0: 1100, x1: 1400, y0: 1020, y1: 1220 },
];
const PUPIL_BOXES = [
  { x0: 755, x1: 916, y0: 1046, y1: 1207 },
  { x0: 1167, x1: 1328, y0: 1035, y1: 1196 },
];
const EYE_CY = (1118 - CROP.y) / CROP.h; // eyes' middle line, texture space
const LOOK = { x: 0.05, y: 0.032 }; // pupil roll at full turn, texture units (clipped to the whites)

const MAX_YAW = 0.55; // radians at full turn (~31°)
const MAX_PITCH = 0.3;
const BOIL_FPS = 9;

const IDLE: [number, number, number][] = [
  [0, 0, 1400],
  [-0.8, 0.05, 1300],
  [0.8, 0.1, 1500],
  [0.1, -0.6, 1100],
  [0, 0, 1800],
];

const VS = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec2 aUv;
uniform vec2 uRot;      // yaw, pitch
uniform vec2 uScale;    // clip-space scale
varying vec2 vUv;
varying float vLight;
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
void main(){
  mat3 r = rotX(uRot.y) * rotY(uRot.x);
  vec3 p = r * aPos;
  vec3 n = normalize(r * aNorm);
  float f = 7.0;                 // camera distance: far, so the near side barely grows (less slant)
  float s = f / (f - p.z);
  gl_Position = vec4(p.x * s * uScale.x, p.y * s * uScale.y, -p.z * 0.1, 1.0);
  vUv = aUv;
  vLight = clamp(dot(n, normalize(vec3(-0.45, 0.5, 0.75))), 0.0, 1.0);
}`;

const FS = `
precision mediump float;
uniform sampler2D uTex;
uniform sampler2D uWhite;
uniform sampler2D uPupil;
uniform vec2 uLook;     // pupil roll, texture units
uniform float uBlink;   // 1 open .. ~0 shut
uniform float uEyeCy;
uniform float uSeed;
uniform float uFlat;   // 1 = flat colours: no shading, no grain
varying vec2 vUv;
varying float vLight;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 17.0) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
void main(){
  // Line boil: nudge the lookup by a coarse noise field, reseeded per step.
  vec2 w = vec2(noise(vUv * 14.0), noise(vUv * 14.0 + 9.3)) - 0.5;
  vec2 uv = vUv + w * 0.006;
  vec4 c = texture2D(uTex, uv);                       // premultiplied
  // The eyes: squash toward their middle line to blink, whites over the
  // face, pupils rolled by uLook and kept inside the whites.
  vec2 e = vec2(uv.x, uEyeCy + (uv.y - uEyeCy) / max(uBlink, 0.02));
  vec4 wh = texture2D(uWhite, e);
  vec4 pu = texture2D(uPupil, e - uLook) * wh.a;
  c = wh + c * (1.0 - wh.a);
  c = pu + c * (1.0 - pu.a);
  // Shut: a dark lid line across where the eye was.
  float eyeHere = texture2D(uWhite, uv).a;
  float lid = (1.0 - smoothstep(0.004, 0.009, abs(uv.y - uEyeCy))) * eyeHere * (1.0 - smoothstep(0.25, 0.6, uBlink));
  c = mix(c, vec4(0.08, 0.06, 0.05, 1.0), lid);
  if (c.a < 0.35) discard;
  vec3 col = c.rgb / c.a;
  col *= mix(0.86 + 0.22 * vLight, 1.0, uFlat);      // round shading
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.07 * (1.0 - uFlat); // grain
  gl_FragColor = vec4(col, 1.0);
}`;

// The Full option: the back of the head as a solid shell, so a turn shows
// a whole head instead of a mask. Nothing of the drawing is stretched onto
// it (that's what looked distorted before): it's flat colour, hair above the
// ears and skin below, with no outline of its own.
const BACK = 1.15; // shell depth, as a share of the head's half width
const HAIRLINE = 0.8; // texture-space v where the back hair ends: a little below the ears

const SVS = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute float aV;
uniform vec2 uRot;
uniform vec2 uScale;
varying float vV;
varying float vLight;
varying vec2 vP;
mat3 rotY(float a){ float c=cos(a), s=sin(a); return mat3(c,0.,-s, 0.,1.,0., s,0.,c); }
mat3 rotX(float a){ float c=cos(a), s=sin(a); return mat3(1.,0.,0., 0.,c,s, 0.,-s,c); }
void main(){
  mat3 r = rotX(uRot.y) * rotY(uRot.x);
  vec3 p = r * aPos;
  vec3 n = normalize(r * aNorm);
  float f = 7.0;
  float s = f / (f - p.z);
  // A hair behind the face plane, so the drawing always wins at the seam.
  gl_Position = vec4(p.x * s * uScale.x, p.y * s * uScale.y, -p.z * 0.1 + 0.002, 1.0);
  vV = aV;
  vP = aPos.xy;
  vLight = clamp(dot(n, normalize(vec3(-0.45, 0.5, 0.75))), 0.0, 1.0);
}`;

const SFS = `
precision mediump float;
uniform vec3 uHair;
uniform vec3 uSkin;
uniform float uSeed;
uniform float uFlat;
varying float vV;
varying float vLight;
varying vec2 vP;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7)) + uSeed * 17.0) * 43758.5453); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
}
void main(){
  float wob = noise(vP * 18.0) - 0.5;
  // Ragged hairline, like the drawn hair's edge.
  float hair = step(vV + wob * 0.04, ${HAIRLINE.toFixed(3)});
  vec3 col = mix(uSkin, uHair, hair);
  col *= mix(0.86 + 0.22 * vLight, 1.0, uFlat);
  col += (hash(gl_FragCoord.xy) - 0.5) * 0.07 * (1.0 - uFlat);
  gl_FragColor = vec4(col, 1.0);
}`;

/** The back half of an ellipsoid on the head's ellipse, rings packed toward the rim. */
function buildShell() {
  const rx = HEAD.rx * ASPECT, ry = HEAD.ry, rz = rx * BACK;
  const ox = (HEAD.cx - 0.5) * ASPECT, oy = 0.5 - HEAD.cy;
  const RINGS = 40, SEGS = 96;
  const pos: number[] = [], norm: number[] = [], vv: number[] = [], idx: number[] = [];
  for (let j = 0; j <= RINGS; j++) {
    const r = Math.sin((j / RINGS) * (Math.PI / 2)); // 0 at the back, 1 at the rim
    const z = -rz * Math.sqrt(Math.max(0, 1 - r * r));
    for (let i = 0; i <= SEGS; i++) {
      const a = (i / SEGS) * Math.PI * 2;
      const x = rx * r * Math.cos(a), y = ry * r * Math.sin(a);
      pos.push(ox + x, oy + y, z);
      const nx = x / (rx * rx), ny = y / (ry * ry), nz = z / (rz * rz);
      const l = Math.hypot(nx, ny, nz) || 1;
      norm.push(nx / l, ny / l, nz / l);
      vv.push(0.5 - (oy + y)); // texture-space v, for the hairline
    }
  }
  const row = SEGS + 1;
  for (let j = 0; j < RINGS; j++)
    for (let i = 0; i < SEGS; i++) {
      const a = j * row + i;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  return { pos, norm, vv, idx };
}

/** The mesh: a grid over the drawing, bulged inside the head's ellipse. */
function buildMesh() {
  const h = (u: number, v: number) => {
    const dx = (u - HEAD.cx) / HEAD.rx, dy = (v - HEAD.cy) / HEAD.ry;
    const d = 1 - dx * dx - dy * dy;
    // A dome's edge goes vertical, which stretched the ear roots round it.
    // This curve meets the edge at a gentle slope instead, so the head eases
    // into the flat plane the ears sit on. (A deeper crown was tried: it made
    // the top swing further than the chin, so the head sheared on a turn.)
    return d > 0 ? d * (1.6 - 0.6 * d) * DEPTH : 0;
  };
  const pos: number[] = [], norm: number[] = [], uv: number[] = [], idx: number[] = [];
  const e = 0.004;
  for (let j = 0; j <= GRID.y; j++) {
    for (let i = 0; i <= GRID.x; i++) {
      const u = i / GRID.x, v = j / GRID.y;
      const z = h(u, v);
      pos.push((u - 0.5) * ASPECT, 0.5 - v, z);
      const dzx = (h(u + e, v) - h(u - e, v)) / (2 * e * ASPECT);
      const dzy = (h(u, v - e) - h(u, v + e)) / (2 * e);
      const l = Math.hypot(dzx, dzy, 1);
      norm.push(-dzx / l, -dzy / l, 1 / l);
      uv.push(u, v);
    }
  }
  const row = GRID.x + 1;
  for (let j = 0; j < GRID.y; j++) {
    for (let i = 0; i < GRID.x; i++) {
      const a = j * row + i;
      idx.push(a, a + 1, a + row, a + 1, a + row + 1, a + row);
    }
  }
  return { pos, norm, uv, idx };
}

const inBox = (cx: number, cy: number, b: { x0: number; x1: number; y0: number; y1: number }) =>
  cx > b.x0 && cx < b.x1 && cy > b.y0 && cy < b.y1;

/** Rasterise the drawing as three layers: face (no eyes), eye whites, pupils. */
async function loadLayers(): Promise<HTMLCanvasElement[]> {
  const W = 1600, H = Math.round(1600 / ASPECT);
  let text = await (await fetch(SRC)).text();
  text = text
    .replace(/<rect[^>]*fill="#1E1E1E"[^>]*\/>/, "")
    .replace(/fill="(#[0-9A-Fa-f]{6})"/g, (_, h) => `fill="${lighten(h)}"`);

  // Measure every shape (getBBox needs it in the document, hidden).
  const host = document.createElement("div");
  host.style.cssText = "position:absolute;width:0;height:0;overflow:hidden;visibility:hidden";
  host.innerHTML = text;
  document.body.appendChild(host);
  const svg = host.querySelector("svg")!;
  const kind = new Map<Element, "white" | "pupil">();
  svg.querySelectorAll("path").forEach((p) => {
    const b = p.getBBox();
    const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
    if (PUPIL_BOXES.some((bx) => inBox(cx, cy, bx)) && b.width < 170) kind.set(p, "pupil");
    else if (EYE_BOXES.some((bx) => inBox(cx, cy, bx))) {
      const f = p.getAttribute("fill") ?? "";
      const n = f.startsWith("#") ? parseInt(f.slice(1, 3), 16) : 0;
      if (n > 0xd0) kind.set(p, "white"); // the cream of the eyes
    }
  });

  const layer = async (keep: (k: "white" | "pupil" | undefined) => boolean) => {
    const clone = svg.cloneNode(true) as SVGSVGElement;
    const orig = [...svg.querySelectorAll("path")];
    [...clone.querySelectorAll("path")].forEach((p, i) => {
      if (!keep(kind.get(orig[i]))) p.remove();
    });
    clone.setAttribute("width", String(W));
    clone.setAttribute("height", String(H));
    clone.setAttribute("viewBox", `${CROP.x} ${CROP.y} ${CROP.w} ${CROP.h}`);
    const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml" }));
    const img = new Image();
    img.src = url;
    await img.decode();
    URL.revokeObjectURL(url);
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    c.getContext("2d")!.drawImage(img, 0, 0, W, H);
    return c;
  };
  const out = await Promise.all([
    layer((k) => k === undefined),
    layer((k) => k === "white"),
    layer((k) => k === "pupil"),
  ]);
  host.remove();
  return out;
}

export default function HeroFaceGL({
  className = "",
  flat = false,
  full = false,
}: {
  className?: string;
  flat?: boolean;
  /** Close the back of the head with a solid shell (the Full option). */
  full?: boolean;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current, canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true, alpha: true });
    if (!gl) return;
    let cancelled = false;
    let cleanup = () => {};

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    };
    const link = (vs: string, fs: string) => {
      const p = gl.createProgram()!;
      gl.attachShader(p, compile(gl.VERTEX_SHADER, vs));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, fs));
      gl.linkProgram(p);
      return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null;
    };
    const prog = link(VS, FS);
    if (!prog) return;
    const shellProg = full ? link(SVS, SFS) : null;
    gl.useProgram(prog);

    const mesh = buildMesh();
    // Each mesh keeps its buffers; bind() points the attributes at them.
    const upload = (p: WebGLProgram, attrs: [string, number[], number][], idx: number[]) => {
      const bufs = attrs.map(([name, data, size]) => {
        const b = gl.createBuffer()!;
        gl.bindBuffer(gl.ARRAY_BUFFER, b);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
        return { b, loc: gl.getAttribLocation(p, name), size };
      });
      const ib = gl.createBuffer()!;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      return () => {
        gl.useProgram(p);
        for (let l = 0; l < 4; l++) gl.disableVertexAttribArray(l);
        bufs.forEach(({ b, loc, size }) => {
          gl.bindBuffer(gl.ARRAY_BUFFER, b);
          gl.enableVertexAttribArray(loc);
          gl.vertexAttribPointer(loc, size, gl.FLOAT, false, 0, 0);
        });
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
      };
    };
    const bindFace = upload(prog, [["aPos", mesh.pos, 3], ["aNorm", mesh.norm, 3], ["aUv", mesh.uv, 2]], mesh.idx);
    const shell = shellProg ? buildShell() : null;
    const bindShell = shellProg && shell
      ? upload(shellProg, [["aPos", shell.pos, 3], ["aNorm", shell.norm, 3], ["aV", shell.vv, 1]], shell.idx)
      : null;
    const su = (n: string) => (shellProg ? gl.getUniformLocation(shellProg, n) : null);
    const sRot = su("uRot"), sScale = su("uScale"), sSeed = su("uSeed"), sFlat = su("uFlat");
    if (shellProg) {
      // Accepts #rrggbb or rgb(r,g,b) (lighten() returns the latter).
      const rgb = (c: string) => {
        const m = c.match(/\d+/g);
        const [r, g, b] = c.startsWith("#")
          ? [0, 2, 4].map((i) => parseInt(c.slice(1 + i, 3 + i), 16))
          : (m ?? []).map(Number);
        return [r / 255, g / 255, b / 255] as const;
      };
      gl.useProgram(shellProg);
      gl.uniform3f(su("uHair"), ...rgb("#151413"));
      gl.uniform3f(su("uSkin"), ...rgb(lighten("#BC7044")));
      gl.useProgram(prog);
    }
    const uRot = gl.getUniformLocation(prog, "uRot");
    const uScale = gl.getUniformLocation(prog, "uScale");
    const uSeed = gl.getUniformLocation(prog, "uSeed");
    const uFlat = gl.getUniformLocation(prog, "uFlat");
    gl.enable(gl.DEPTH_TEST);
    gl.clearColor(0, 0, 0, 0);

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(r.width * dpr));
      canvas.height = Math.max(1, Math.round(r.height * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };

    (async () => {
      const [face, whites, pupils] = await loadLayers();
      if (cancelled) return;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      [face, whites, pupils].forEach((img, unit) => {
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.uniform1i(gl.getUniformLocation(prog, ["uTex", "uWhite", "uPupil"][unit]), unit);
      });
      const uLook = gl.getUniformLocation(prog, "uLook");
      const uBlink = gl.getUniformLocation(prog, "uBlink");
      gl.uniform1f(gl.getUniformLocation(prog, "uEyeCy"), EYE_CY);

      // Clip scale: the drawing fills 1/PAD of the canvas, aspect kept.
      const draw = (yaw: number, pitch: number, seed: number, look = [0, 0], blink = 1) => {
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        if (bindShell && shell) {
          bindShell();
          gl.uniform2f(sRot, yaw, pitch);
          gl.uniform2f(sScale, 2 / (ASPECT * PAD), 2 / PAD);
          gl.uniform1f(sSeed, seed);
          gl.uniform1f(sFlat, flat ? 1 : 0);
          gl.drawElements(gl.TRIANGLES, shell.idx.length, gl.UNSIGNED_SHORT, 0);
        }
        bindFace();
        gl.uniform2f(uLook, look[0], look[1]);
        gl.uniform1f(uBlink, blink);
        gl.uniform2f(uRot, yaw, pitch);
        gl.uniform2f(uScale, 2 / (ASPECT * PAD), 2 / PAD);
        gl.uniform1f(uSeed, seed);
        gl.uniform1f(uFlat, flat ? 1 : 0);
        gl.drawElements(gl.TRIANGLES, mesh.idx.length, gl.UNSIGNED_SHORT, 0);
      };

      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);

      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        draw(0, 0, 0);
        cleanup = () => ro.disconnect();
        return;
      }

      let tx = 0, ty = 0, x = 0, y = 0;
      let lastMove = -Infinity, idleStep = 0, idleUntil = 0;
      let seed = 0, nextBoil = 0, raf = 0, on = false;
      let blink = 1, blinkUntil = 0, nextBlink = performance.now() + 2500;
      const onMove = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = wrap.getBoundingClientRect();
        tx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (window.innerWidth * 0.45)));
        ty = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (window.innerHeight * 0.45)));
        lastMove = performance.now();
      };
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (now - lastMove > 3500 && now > idleUntil) {
          const [ix, iy, dur] = IDLE[idleStep % IDLE.length];
          tx = ix; ty = iy; idleUntil = now + dur; idleStep++;
        }
        x += (tx - x) * 0.09;
        y += (ty - y) * 0.09;
        headLook.x = x;
        headLook.y = y;
        if (now > nextBoil) {
          seed = (seed + 1) % 4;
          nextBoil = now + 1000 / BOIL_FPS;
        }
        if (now > nextBlink) {
          blinkUntil = now + 140;
          nextBlink = now + 2600 + Math.random() * 3200;
        }
        blink += ((now < blinkUntil ? 0.03 : 1) - blink) * 0.45;
        draw(x * MAX_YAW, y * MAX_PITCH, seed, [x * LOOK.x, y * LOOK.y], blink);
      };
      const io = new IntersectionObserver(([e]) => {
        if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(frame); }
        else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
      });
      io.observe(wrap);
      window.addEventListener("pointermove", onMove, { passive: true });
      cleanup = () => {
        io.disconnect();
        ro.disconnect();
        cancelAnimationFrame(raf);
        window.removeEventListener("pointermove", onMove);
      };
    })();

    return () => {
      cancelled = true;
      cleanup();
    };
  }, [flat, full]);

  return (
    <div ref={wrapRef} className={className} role="img" aria-label="Illustrated face of Melvis, in 3D">
      {/* The canvas overhangs the box by PAD so the turn isn't clipped. */}
      <canvas
        ref={canvasRef}
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
        style={{ width: `${PAD * 100}%`, height: `${PAD * 100}%` }}
      />
    </div>
  );
}
