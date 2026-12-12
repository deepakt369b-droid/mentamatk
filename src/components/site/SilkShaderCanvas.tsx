import { useEffect, useRef } from "react";

interface SilkShaderCanvasProps {
  variant: "light" | "dark";
  className?: string;
}

const VERT_SRC = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform vec2 uResolution;
uniform float uTime;
uniform vec2 uMouse;
uniform float uVariant; // 0.0 = light, 1.0 = dark

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
    mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * noise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / max(uResolution.xy, vec2(1.0));
  vec2 p = uv * vec2(uResolution.x / max(uResolution.y, 1.0), 1.0);

  vec2 mouseOffset = (uMouse - 0.5) * 0.14;
  float t = uTime * 0.14;

  // Domain-warped silk waves
  vec2 q = vec2(
    fbm(p * 1.45 + vec2(t * 0.6, -t * 0.4) + mouseOffset),
    fbm(p * 1.45 + vec2(5.2, 1.3) + vec2(-t * 0.5, t * 0.35))
  );
  vec2 r = vec2(
    fbm(p * 1.7 + 2.1 * q + vec2(1.7, 9.2) + t * 0.25),
    fbm(p * 1.7 + 2.1 * q + vec2(8.3, 2.8) - t * 0.2)
  );
  float silk = fbm(p * 1.35 + 1.85 * r);
  float fold = 0.5 + 0.5 * sin(silk * 6.2831 + p.x * 1.4 - p.y * 1.1 + t);

  if (uVariant < 0.5) {
    // Light variant: pearl alabaster -> cool silver-periwinkle -> soft slate-indigo
    vec3 pearl = vec3(0.973, 0.980, 0.988);       // #F8FAFC
    vec3 periwinkle = vec3(0.863, 0.890, 0.949);  // #DCE3F2
    vec3 slateIndigo = vec3(0.780, 0.824, 0.914); // #C7D2E9
    vec3 gold = vec3(0.961, 0.702, 0.208);        // #F5B335

    vec3 col = mix(pearl, periwinkle, smoothstep(0.2, 0.8, silk));
    col = mix(col, slateIndigo, smoothstep(0.45, 0.95, fold) * 0.55);

    // Subtle diagonal champagne-gold ribbon from upper-right to lower-left (<= 16%)
    float diag = 1.0 - abs((uv.x + uv.y) - 1.05);
    float ribbon = smoothstep(0.45, 0.95, diag) * smoothstep(0.35, 0.85, silk);
    col = mix(col, gold, clamp(ribbon * 0.14, 0.0, 0.16));

    gl_FragColor = vec4(col, 1.0);
  } else {
    // Dark variant: midnight navy -> royal navy -> luminous royal indigo + upper-right gold caustic
    vec3 midnight = vec3(0.047, 0.078, 0.251);    // #0C1440
    vec3 royalNavy = vec3(0.118, 0.165, 0.408);   // #1E2A68
    vec3 royalIndigo = vec3(0.243, 0.329, 0.784); // #3E54C8
    vec3 gold = vec3(0.961, 0.702, 0.208);        // #F5B335

    vec3 col = mix(midnight, royalNavy, smoothstep(0.2, 0.85, silk));
    col = mix(col, royalIndigo, smoothstep(0.55, 0.95, fold) * 0.55);

    // Upper-right gold caustic silk highlight, keeping lower-left deep for >= 7:1 contrast
    float upperRightMask = smoothstep(0.15, 0.95, uv.x * 0.65 + uv.y * 0.65);
    float caustic = pow(smoothstep(0.48, 0.96, fold * silk * 1.45), 1.6) * upperRightMask;
    col = mix(col, gold, clamp(caustic * 0.42, 0.0, 0.42));

    gl_FragColor = vec4(col, 1.0);
  }
}
`;

/**
 * Perf budget. The silk field is low-frequency noise, so rendering it into a
 * smaller backbuffer and letting CSS upscale it is visually indistinguishable
 * while cutting GPU fill cost by 4–30× (full-section canvases reached ~6.5 MP
 * at 60 fps, starving the compositor and freezing scroll).
 */
const MAX_RENDER_PIXELS_DESKTOP = 240_000;
const MAX_RENDER_PIXELS_MOBILE = 120_000;
const MAX_RENDER_SCALE = 0.75;
const FRAME_INTERVAL_MS = 1000 / 24;
const BOOT_ROOT_MARGIN = "1200px 0px";
const IDLE_BOOT_TIMEOUT_MS = 4000;

function renderScaleFor(cssWidth: number, cssHeight: number): number {
  const maxPixels =
    typeof window !== "undefined" && window.innerWidth >= 1024
      ? MAX_RENDER_PIXELS_DESKTOP
      : MAX_RENDER_PIXELS_MOBILE;
  const area = Math.max(1, cssWidth * cssHeight);
  return Math.min(MAX_RENDER_SCALE, Math.sqrt(maxPixels / area));
}

function whenIdle(cb: () => void): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(cb, { timeout: IDLE_BOOT_TIMEOUT_MS });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(cb, 60);
  return () => window.clearTimeout(id);
}

export function SilkShaderCanvas({ variant, className = "" }: SilkShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;
    let cancelIdle = () => {};

    let disposed = false;
    let cleanupGl: (() => void) | null = null;

    const initWebGL = () => {
      if (disposed || cleanupGl) return;

      const gl = canvas.getContext("webgl", {
        alpha: false,
        antialias: false,
        powerPreference: "low-power",
      });
      if (!gl) return;

      const compileShader = (type: number, source: string) => {
        const shader = gl.createShader(type);
        if (!shader) return null;
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
          gl.deleteShader(shader);
          return null;
        }
        return shader;
      };

      const vert = compileShader(gl.VERTEX_SHADER, VERT_SRC);
      const frag = compileShader(gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vert || !frag) {
        if (vert) gl.deleteShader(vert);
        if (frag) gl.deleteShader(frag);
        return;
      }

      const program = gl.createProgram();
      if (!program) {
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        return;
      }

      gl.attachShader(program, vert);
      gl.attachShader(program, frag);
      gl.linkProgram(program);

      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        gl.deleteProgram(program);
        gl.deleteShader(vert);
        gl.deleteShader(frag);
        return;
      }

      const buffer = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]),
        gl.STATIC_DRAW,
      );

      const aPos = gl.getAttribLocation(program, "aPos");
      const uResolution = gl.getUniformLocation(program, "uResolution");
      const uTime = gl.getUniformLocation(program, "uTime");
      const uMouse = gl.getUniformLocation(program, "uMouse");
      const uVariant = gl.getUniformLocation(program, "uVariant");

      let width = 0;
      let height = 0;
      const resize = () => {
        const rect = container.getBoundingClientRect();
        const scale = renderScaleFor(rect.width, rect.height);
        width = Math.max(1, Math.floor(rect.width * scale));
        height = Math.max(1, Math.floor(rect.height * scale));
        if (canvas.width !== width || canvas.height !== height) {
          canvas.width = width;
          canvas.height = height;
        }
        gl.viewport(0, 0, width, height);
      };

      resize();

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== "undefined") {
        ro = new ResizeObserver(resize);
        ro.observe(container);
      }

      let targetMouseX = 0.5;
      let targetMouseY = 0.5;
      let mouseX = 0.5;
      let mouseY = 0.5;

      const onPointerMove = (e: PointerEvent) => {
        const rect = container.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) return;
        targetMouseX = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
        targetMouseY = Math.min(1, Math.max(0, 1 - (e.clientY - rect.top) / rect.height));
      };

      window.addEventListener("pointermove", onPointerMove, { passive: true });

      let isVisible = true;
      let rafId = 0;
      const startTime = performance.now();
      let lastDraw = -Infinity;

      const render = (now: number) => {
        rafId = 0;
        if (!isVisible || disposed) return;
        if (now - lastDraw < FRAME_INTERVAL_MS) {
          rafId = window.requestAnimationFrame(render);
          return;
        }
        lastDraw = now;

        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

        gl.uniform2f(uResolution, width, height);
        gl.uniform1f(uTime, (now - startTime) * 0.001);
        gl.uniform2f(uMouse, mouseX, mouseY);
        gl.uniform1f(uVariant, variant === "dark" ? 1.0 : 0.0);

        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        rafId = window.requestAnimationFrame(render);
      };

      if (typeof IntersectionObserver !== "undefined") {
        const visObserver = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              isVisible = entry.isIntersecting;
              if (isVisible && !rafId) {
                rafId = window.requestAnimationFrame(render);
              } else if (!isVisible && rafId) {
                window.cancelAnimationFrame(rafId);
                rafId = 0;
              }
            }
          },
          { threshold: 0.05 },
        );
        visObserver.observe(container);
        rafId = window.requestAnimationFrame(render);

        cleanupGl = () => {
          if (rafId) window.cancelAnimationFrame(rafId);
          visObserver.disconnect();
          ro?.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          if (buffer) gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          gl.deleteShader(vert);
          gl.deleteShader(frag);
          gl.getExtension("WEBGL_lose_context")?.loseContext();
        };
      } else {
        cleanupGl = () => {
          ro?.disconnect();
          window.removeEventListener("pointermove", onPointerMove);
          if (buffer) gl.deleteBuffer(buffer);
          gl.deleteProgram(program);
          gl.deleteShader(vert);
          gl.deleteShader(frag);
        };
      }
    };

    if (typeof IntersectionObserver === "undefined") {
      initWebGL();
      return () => {
        disposed = true;
        cleanupGl?.();
      };
    }

    const bootObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            bootObserver.disconnect();
            cancelIdle();
            initWebGL();
            break;
          }
        }
      },
      { rootMargin: BOOT_ROOT_MARGIN },
    );

    bootObserver.observe(container);
    // Warm the context in idle time after load so WebGL setup never lands mid-scroll.
    cancelIdle = whenIdle(() => {
      bootObserver.disconnect();
      initWebGL();
    });

    return () => {
      disposed = true;
      cancelIdle();
      bootObserver.disconnect();
      cleanupGl?.();
    };
  }, [variant]);

  const fallbackGradient =
    variant === "dark"
      ? "linear-gradient(135deg, #0C1440 0%, #1E2A68 58%, #3E54C8 100%)"
      : "linear-gradient(135deg, #F8FAFC 0%, #DCE3F2 55%, #C7D2E9 100%)";

  return (
    <div
      ref={containerRef}
      style={{ background: fallbackGradient }}
      className={className}
      aria-hidden
    >
      <canvas ref={canvasRef} className="block h-full w-full" />
    </div>
  );
}
