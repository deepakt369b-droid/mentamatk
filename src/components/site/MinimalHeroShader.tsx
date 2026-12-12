import { useEffect, useRef } from "react";

/**
 * Minimal institutional WebGL gradient for subpage heroes: a single quad with
 * a slow domain-warped silk shader, strictly inside the Mentamark navy/gold
 * palette. Static CSS-gradient fallback when reduced motion is preferred or
 * WebGL is unavailable; the render loop pauses when scrolled out of view.
 */

const VERT = `
attribute vec2 a_pos;
void main() {
  gl_Position = vec4(a_pos, 0.0, 1.0);
}
`;

const FRAG = `
precision highp float;
uniform vec2 u_res;
uniform float u_time;
uniform vec2 u_mouse;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 5; i++) {
    v += a * noise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  vec2 p = uv * vec2(u_res.x / u_res.y, 1.0);
  float t = u_time * 0.16;
  vec2 drift = vec2(t * 0.08, -t * 0.05);
  float q = fbm(p * 0.9 + drift + u_mouse * 0.06);
  float r = fbm(p * 1.1 - drift + q * 1.1);
  float silk = fbm(p * 0.8 + vec2(r * 1.4) + drift);

  // Institutional palette: deep navy, royal navy, slate-indigo.
  vec3 base = vec3(0.078, 0.106, 0.255); // #141B41
  vec3 mid  = vec3(0.149, 0.196, 0.486); // #26327C
  vec3 hi   = vec3(0.212, 0.275, 0.639); // #3646A3
  vec3 col = mix(base, mid, smoothstep(0.28, 0.78, silk));
  col = mix(col, hi, smoothstep(0.6, 0.98, r) * 0.32);

  // Warm gold gleam drifting across the silk (<= 8% blend).
  float gleam = smoothstep(0.74, 0.99, fbm(p * 1.6 + t * 0.14));
  col = mix(col, vec3(0.961, 0.702, 0.208), gleam * 0.08);

  // Slight vertical falloff keeps type legible near the top.
  col *= 0.88 + 0.12 * uv.y;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, src: string) {
  const shader = gl.createShader(type)!;
  gl.shaderSource(shader, src);
  gl.compileShader(shader);
  return shader;
}

const FRAME_INTERVAL_MS = 1000 / 24;

function heroRenderScale(cssWidth: number, cssHeight: number): number {
  const isDesktop = window.innerWidth >= 1024;
  const maxPixels = isDesktop ? 260_000 : 120_000;
  const area = Math.max(1, cssWidth * cssHeight);
  const maxDpr = isDesktop ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
  return Math.min(maxDpr, Math.sqrt(maxPixels / area));
}

export function MinimalHeroShader() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let disposed = false;
    let raf = 0;
    let bootTimer = 0;
    let cleanup = () => {};

    const startShader = () => {
      if (disposed) return;
      const canvas = document.createElement("canvas");
      canvas.className = "h-full w-full block";
      el.appendChild(canvas);
      const gl = canvas.getContext("webgl2", {
        antialias: false,
        alpha: false,
        powerPreference: window.innerWidth >= 1024 ? "default" : "low-power",
      });
      if (!gl || disposed) {
        // Fallback: the parent's CSS gradient stands; remove the dead canvas.
        canvas.remove();
        return;
      }

      const program = gl.createProgram()!;
      gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERT));
      gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        canvas.remove();
        return;
      }
      gl.useProgram(program);

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(program, "a_pos");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      const uRes = gl.getUniformLocation(program, "u_res");
      const uTime = gl.getUniformLocation(program, "u_time");
      const uMouse = gl.getUniformLocation(program, "u_mouse");

      // Pointer parallax target, damped per frame.
      let mx = 0;
      let my = 0;
      let tx = 0;
      let ty = 0;
      const onPointer = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        tx = ((e.clientX - r.left) / r.width - 0.5) * 2;
        ty = ((e.clientY - r.top) / r.height - 0.5) * 2;
      };
      window.addEventListener("pointermove", onPointer, { passive: true });

      const resize = () => {
        const w = el.clientWidth || 1;
        const h = el.clientHeight || 1;
        const scale = heroRenderScale(w, h);
        canvas.width = Math.max(1, Math.round(w * scale));
        canvas.height = Math.max(1, Math.round(h * scale));
        gl.viewport(0, 0, canvas.width, canvas.height);
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);

      // Pause the loop whenever the hero is scrolled out of view.
      let visible = true;
      const io = new IntersectionObserver((entries) => {
        visible = entries.some((entry) => entry.isIntersecting);
      });
      io.observe(el);

      const start = performance.now();
      let lastDraw = -Infinity;
      const tick = (now: number) => {
        if (disposed) return;
        if (visible && now - lastDraw >= FRAME_INTERVAL_MS) {
          lastDraw = now;
          mx += (tx - mx) * 0.04;
          my += (ty - my) * 0.04;
          gl.uniform2f(uRes, canvas.width, canvas.height);
          gl.uniform1f(uTime, (now - start) / 1000);
          gl.uniform2f(uMouse, mx, my);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        window.removeEventListener("pointermove", onPointer);
        gl.deleteBuffer(buffer);
        gl.deleteProgram(program);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        canvas.remove();
      };
    };

    // Defer WebGL2 context creation so the static CSS gradient paints first at FCP.
    bootTimer = window.setTimeout(startShader, 40);

    return () => {
      disposed = true;
      window.clearTimeout(bootTimer);
      cleanup();
    };
  }, []);

  return (
    <div
      ref={host}
      aria-hidden
      className="absolute inset-0 overflow-hidden"
      style={{
        // Static fallback: shown as-is under reduced motion / no WebGL.
        background: "linear-gradient(150deg, #141B41 0%, #1D265C 55%, #26327C 100%)",
      }}
    />
  );
}
