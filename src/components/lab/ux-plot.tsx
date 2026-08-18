import { useEffect, useRef } from "react";
import {
  breatherU,
  carrierPhase,
  envelopeCenter,
  equiPhaseXs,
  kinematics,
  LAB_SPAN,
  phaseCss,
  type CameraMode,
} from "@/lib/physics/sine-gordon";
import { simClock } from "@/lib/physics/sim-clock";
import { useLabStore } from "@/stores/lab-store";

const N = 360;
const U_MAX = 4.2;

export function UxPlot({ mode }: { mode: CameraMode }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const u = new Float32Array(N);
    const psi = new Float32Array(N);
    let raf = 0;

    const paint = () => {
      const ctx = canvas.getContext("2d", { alpha: false });
      const parent = canvas.parentElement;
      if (!ctx || !parent) {
        raf = requestAnimationFrame(paint);
        return;
      }
      const w = Math.max(parent.clientWidth, 8);
      const h = Math.max(parent.clientHeight, 8);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const bw = Math.floor(w * dpr);
      const bh = Math.floor(h * dpr);
      if (canvas.width !== bw || canvas.height !== bh) {
        canvas.width = bw;
        canvas.height = bh;
      }
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.setLineDash([]);
      ctx.globalAlpha = 1;

      ctx.fillStyle = "#121214";
      ctx.fillRect(0, 0, w, h);

      const st = useLabStore.getState();
      const kin = kinematics(st, st);
      const t = simClock.t;
      const mid = mode === "lab" ? 0 : envelopeCenter(t, kin, st.x0);
      const span = LAB_SPAN;
      const range = { xMin: mid - span / 2, xMax: mid + span / 2, mid, span };
      const left = 36;
      const right = 12;
      const top = 18;
      const bottom = 20;
      const pw = Math.max(8, w - left - right);
      const ph = Math.max(8, h - top - bottom);
      const y0 = top + ph / 2;
      const pxPerUnit = pw / LAB_SPAN;
      const xAt = (x: number) => left + (x - range.xMin) * pxPerUnit;
      const yAt = (val: number) => y0 - (val / U_MAX) * (ph * 0.5);

      for (let i = 0; i < N; i++) {
        const x = range.xMin + (range.span * i) / (N - 1);
        u[i] = breatherU(x, t, kin, st.x0);
        psi[i] = carrierPhase(x, t, kin, st.x0);
      }

      ctx.strokeStyle = "#2c2d32";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(left, y0);
      ctx.lineTo(w - right, y0);
      ctx.moveTo(left, top);
      ctx.lineTo(left, h - bottom);
      ctx.stroke();

      ctx.fillStyle = "#71717a";
      ctx.font = "10px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.textAlign = "center";
      const tick0 = Math.ceil(range.xMin);
      const tick1 = Math.floor(range.xMax);
      for (let k = tick0; k <= tick1; k++) {
        if (k % 2 !== 0) continue;
        const px = xAt(k);
        if (px < left || px > w - right) continue;
        ctx.strokeStyle = "#2c2d32";
        ctx.beginPath();
        ctx.moveTo(px, y0 - 3);
        ctx.lineTo(px, y0 + 3);
        ctx.stroke();
        ctx.fillText(String(k), px, h - 6);
      }
      ctx.textAlign = "left";

      ctx.lineCap = "round";
      ctx.lineWidth = 2.4;
      for (let i = 1; i < N; i++) {
        ctx.strokeStyle = phaseCss(psi[i] ?? 0);
        ctx.beginPath();
        ctx.moveTo(xAt(range.xMin + (range.span * (i - 1)) / (N - 1)), yAt(u[i - 1] ?? 0));
        ctx.lineTo(xAt(range.xMin + (range.span * i) / (N - 1)), yAt(u[i] ?? 0));
        ctx.stroke();
      }

      if (Math.abs(kin.vOverC) > 0.02) {
        const xs = equiPhaseXs(t, kin, st.x0, range.xMin, range.xMax, 64);
        ctx.save();
        ctx.setLineDash([]);
        ctx.lineCap = "butt";
        ctx.strokeStyle = "#f4f4f5";
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.95;
        const visible: number[] = [];
        for (const x of xs) {
          const px = Math.round(xAt(x)) + 0.5;
          if (px < left + 1 || px > w - right - 1) continue;
          visible.push(px);
          ctx.beginPath();
          ctx.moveTo(px, top);
          ctx.lineTo(px, h - bottom);
          ctx.stroke();
        }
        visible.sort((a, b) => a - b);
        if (visible.length >= 2) {
          const prefer = xAt(envelopeCenter(t, kin, st.x0));
          let i0 = 0;
          let best = Infinity;
          for (let i = 0; i < visible.length - 1; i++) {
            const mid = 0.5 * ((visible[i] ?? 0) + (visible[i + 1] ?? 0));
            const d = Math.abs(mid - prefer);
            if (d < best) {
              best = d;
              i0 = i;
            }
          }
          const a = visible[i0] ?? left;
          const b = visible[i0 + 1] ?? a + 20;
          const y = top + 11;
          ctx.globalAlpha = 1;
          ctx.strokeStyle = "#e4e4e7";
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(a, y);
          ctx.lineTo(b, y);
          ctx.moveTo(a, y - 4);
          ctx.lineTo(a, y + 4);
          ctx.moveTo(b, y - 4);
          ctx.lineTo(b, y + 4);
          ctx.stroke();
          ctx.fillStyle = "#f4f4f5";
          ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
          ctx.textAlign = "center";
          ctx.fillText("λ_dB", (a + b) / 2, y - 5);
          ctx.textAlign = "left";
        }
        ctx.restore();
      }

      const xc = envelopeCenter(t, kin, st.x0);
      const mx = xAt(xc);
      if (mx >= left && mx <= w - right) {
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = "#a1a1aa";
        ctx.lineWidth = 1;
        ctx.globalAlpha = 1;
        ctx.beginPath();
        ctx.moveTo(mx, top);
        ctx.lineTo(mx, h - bottom);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      ctx.globalAlpha = 1;
      ctx.fillStyle = "#a1a1aa";
      ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
      ctx.fillText("u(x)", 8, 14);
      ctx.fillText("x", w - 16, h - 6);
      ctx.fillText("0", 8, y0 + 4);
      if (Math.abs(kin.vOverC) > 0.02) {
        ctx.fillStyle = "#e4e4e7";
        ctx.fillText("v_dB = c²/v  ·  no transport", left + 6, 14);
      }

      raf = requestAnimationFrame(paint);
    };

    raf = requestAnimationFrame(paint);
    return () => cancelAnimationFrame(raf);
  }, [mode]);

  return <canvas ref={ref} className="block" aria-label={`${mode} u(x)`} />;
}
