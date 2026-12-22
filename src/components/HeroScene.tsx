import { useEffect, useRef } from "react";

type Vec3 = [number, number, number];

function makeIcosahedron(): { vertices: Vec3[]; edges: [number, number][] } {
  const t = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
    [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
    [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
  ];
  const len = Math.hypot(1, t);
  const vertices = raw.map(([x, y, z]) => [x / len, y / len, z / len] as Vec3);
  const edges: [number, number][] = [];
  for (let i = 0; i < vertices.length; i++) {
    for (let j = i + 1; j < vertices.length; j++) {
      const a = vertices[i];
      const b = vertices[j];
      const d = Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
      if (d < 1.2) edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

function makeOctahedron(): { vertices: Vec3[]; edges: [number, number][] } {
  const vertices: Vec3[] = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
  const edges: [number, number][] = [];
  for (let i = 0; i < 6; i++) {
    for (let j = i + 1; j < 6; j++) {
      const a = vertices[i];
      const b = vertices[j];
      if (Math.abs(a[0] + b[0]) + Math.abs(a[1] + b[1]) + Math.abs(a[2] + b[2]) === 0) continue;
      edges.push([i, j]);
    }
  }
  return { vertices, edges };
}

const bigShape = makeIcosahedron();
const smallShape = makeOctahedron();
const stars = Array.from({ length: 95 }, (_, i) => ({
  x: Math.sin(i * 12.9898) * 0.98,
  y: Math.cos(i * 78.233) * 0.98,
  z: (Math.sin(i * 37.719) + 1) / 2,
  size: 0.6 + ((i * 7) % 10) / 9,
  bright: i % 4 === 0,
}));

function rotate(v: Vec3, ax: number, ay: number): Vec3 {
  const [x, y, z] = v;
  const cy = Math.cos(ay);
  const sy = Math.sin(ay);
  const x1 = x * cy - z * sy;
  const z1 = x * sy + z * cy;
  const cx = Math.cos(ax);
  const sx = Math.sin(ax);
  const y1 = y * cx - z1 * sx;
  const z2 = y * sx + z1 * cx;
  return [x1, y1, z2];
}

/** Green wireframe and drifting points behind the home hero. */
export function HeroScene({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let width = 0;
    let height = 0;
    let frame = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const project = (v: Vec3, cx: number, cy: number, radius: number, fov: number) => {
      const z = v[2] + fov;
      const scale = (fov / Math.max(0.1, z)) * radius;
      return { x: cx + v[0] * scale, y: cy - v[1] * scale, z: v[2] };
    };

    const drawShape = (
      shape: { vertices: Vec3[]; edges: [number, number][] },
      cx: number,
      cy: number,
      radius: number,
      ax: number,
      ay: number,
      alpha: number,
    ) => {
      const pts = shape.vertices.map((v) => {
        const r = rotate(v, ax, ay);
        const p = project(r, cx, cy, radius, 4.6);
        return { ...p, depth: r[2] };
      });
      ctx.lineWidth = Math.max(0.8, radius * 0.006);
      for (const [i, j] of shape.edges) {
        const a = pts[i];
        const b = pts[j];
        const depth = (a.depth + b.depth) / 2;
        ctx.strokeStyle = `hsla(95, 58%, 58%, ${alpha * (0.55 + (depth + 1) * 0.28)})`;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      for (const p of pts) {
        ctx.fillStyle = `hsla(95, 65%, 64%, ${alpha * 0.9})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1, radius * 0.008), 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const draw = (time: number) => {
      const t = reduce ? 0 : time / 1000;
      ctx.clearRect(0, 0, width, height);
      if (width < 10 || height < 10) return;

      // Stars
      for (const s of stars) {
        const x = ((s.x * 0.5 + 0.5 + Math.sin(t * 0.035 + s.z * 6) * 0.004) % 1) * width;
        const y = ((s.y * 0.5 + 0.5 + Math.cos(t * 0.03 + s.x * 5) * 0.004) % 1) * height;
        const alpha = 0.2 + s.z * 0.45;
        ctx.fillStyle = s.bright ? `rgba(225, 240, 215, ${alpha})` : `hsla(95, 55%, 60%, ${alpha})`;
        ctx.beginPath();
        ctx.arc(x, y, s.size, 0, Math.PI * 2);
        ctx.fill();
      }

      const base = Math.min(width, height);
      // Large slow icosahedron behind the headline.
      drawShape(bigShape, width * 0.51, height * 0.46, base * 0.3, 0.34 + Math.sin(t * 0.12) * 0.1, t * 0.09, 0.58);

      // Smaller octahedron drifting at the left.
      drawShape(
        smallShape,
        width * 0.245,
        height * 0.57 + Math.sin(t * 0.5) * 4,
        base * 0.085,
        t * 0.22,
        t * 0.18 + 0.4,
        0.8,
      );
    };

    const loop = (time: number) => {
      draw(time);
      if (!reduce) frame = requestAnimationFrame(loop);
    };

    resize();
    const observer = new ResizeObserver(() => {
      resize();
      if (reduce) draw(0);
    });
    observer.observe(canvas);
    frame = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true" />;
}
