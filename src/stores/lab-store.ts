import { create } from "zustand";
import { resetClock, simClock } from "@/lib/physics/sim-clock";
import { envelopeCenter, kinematics, LAB_SPAN } from "@/lib/physics/sine-gordon";

export type LabParams = {
  rho: number;
  theta: number;
  mu0: number;
  n: number;
  vOverC: number;
  uFlowOverC: number;
  alpha: number;
  x0: number;
  timeScale: number;
  showDebroglie: boolean;
  showSize: boolean;
  showPendula: boolean;
  viewWidth: number;
};

export const DEFAULT_PARAMS: LabParams = {
  rho: 1,
  theta: 1,
  mu0: 1,
  n: 1,
  vOverC: 0,
  uFlowOverC: 0,
  alpha: 0.55,
  x0: 0,
  timeScale: 1.6,
  showDebroglie: true,
  showSize: true,
  showPendula: true,
  viewWidth: 18,
};

export type PresetId = "rest" | "boost06" | "boost085" | "flow" | "dense";

function incomingX0(vOverC: number, flowOverC: number): number {
  const lab = vOverC + flowOverC;
  if (Math.abs(lab) < 0.02) return 0;
  return -Math.sign(lab) * LAB_SPAN * 0.34;
}

export const PRESETS: Record<PresetId, { label: string; hint: string; patch: Partial<LabParams> }> = {
  rest: {
    label: "Rest",
    hint: "v = 0, V = 0 — clock and carrier coincide",
    patch: { vOverC: 0, uFlowOverC: 0, n: 1, alpha: 0.55, x0: 0 },
  },
  boost06: {
    label: "v = 0.60c",
    hint: "Lorentz contraction, dilated clock, blue-shifted carrier",
    patch: { vOverC: 0.6, uFlowOverC: 0, n: 1, x0: incomingX0(0.6, 0) },
  },
  boost085: {
    label: "v = 0.85c",
    hint: "Strong γ — phase desynchronization is obvious",
    patch: { vOverC: 0.85, uFlowOverC: 0, n: 1, x0: incomingX0(0.85, 0) },
  },
  flow: {
    label: "Flow V = 0.35c",
    hint: "Dragged by the substrate, still at rest in the medium (γ = 1)",
    patch: { vOverC: 0, uFlowOverC: 0.35, n: 1, x0: incomingX0(0, 0.35) },
  },
  dense: {
    label: "n = 2.25",
    hint: "Refractive scaling of length and time (size ~ 1/√n)",
    patch: { n: 2.25, vOverC: 0, uFlowOverC: 0, x0: 0 },
  },
};

type LabStore = LabParams & {
  setParams: (patch: Partial<LabParams>) => void;
  start: () => void;
  pause: () => void;
  stop: () => void;
  reset: () => void;
  applyPreset: (id: PresetId) => void;
};

export const useLabStore = create<LabStore>((set, get) => ({
  ...DEFAULT_PARAMS,
  setParams: (patch) => {
    if ("vOverC" in patch || "uFlowOverC" in patch) {
      const st = get();
      const next = { ...st, ...patch };
      const oldX = envelopeCenter(simClock.t, kinematics(st, st), st.x0);
      const kin = kinematics(next, next);
      next.x0 = oldX - (kin.v + kin.U) * simClock.t;
      set(next);
      return;
    }
    set(patch);
  },
  start: () => {
    simClock.playing = true;
    set({});
  },
  pause: () => {
    simClock.playing = false;
    set({});
  },
  stop: () => {
    simClock.playing = false;
    resetClock();
    set({});
  },
  reset: () => {
    resetClock();
    simClock.playing = true;
    set({ ...DEFAULT_PARAMS });
  },
  applyPreset: (id) => {
    resetClock();
    simClock.playing = true;
    set({ ...DEFAULT_PARAMS, ...PRESETS[id].patch });
  },
}));
