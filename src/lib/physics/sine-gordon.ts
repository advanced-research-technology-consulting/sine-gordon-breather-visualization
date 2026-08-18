/**
 * Exact 1+1D sine-Gordon breather, following
 * Fulceri, “From 1D Sine–Gordon Energy Lumps to Geodesic Propagation
 * in an Effective Metric Induced by Substrate Inhomogeneity and Flow”,
 * v1.0, 14 August 2026.
 *
 * Lagrangian density (eq. SG-Lag-density):
 *   L = (ρ/2)(∂t u)² − (Θ/2)(∂x u)² − μ₀² (1 − cos u)
 *
 * Homogeneous scales:
 *   c₀ = √(Θ/ρ),   ω₀ = μ₀ / √ρ
 *
 * Impedance-matched refractive index n (ρ → ρ n, Θ → Θ/n):
 *   c = c₀ / n,    ω = ω₀ / √n
 *
 * Rest-frame breather (eq. breather-rest) and its Lorentz boost
 * (eq. breather-boosted). Substrate flow V is a Galilean drag:
 * the profile is evaluated in the co-moving frame ξ = x − V t.
 */

export type Constitutive = {
  rho: number;
  theta: number;
  mu0: number;
  n: number;
};

export type BoostState = {
  /** Breather speed relative to the substrate, in units of the local c. */
  vOverC: number;
  /** Substrate flow V, in units of the local c (lab-frame drag). */
  uFlowOverC: number;
  /** Internal-frequency parameter α ∈ (0,1). */
  alpha: number;
  /** Envelope centre at t = 0. */
  x0: number;
};

export type Scales = {
  c0: number;
  omega0: number;
  c: number;
  omega: number;
  rhoEff: number;
  thetaEff: number;
  mu0: number;
};

export type Kinematics = Scales & {
  vOverC: number;
  uOverC: number;
  alpha: number;
  eta: number;
  gamma: number;
  v: number;
  U: number;
  omegaCarrier: number;
  omegaClock: number;
  omegaProper: number;
  ell0: number;
  ell: number;
  kDb: number;
  lambdaDb: number;
  vPhase: number;
  E0: number;
  E: number;
  P: number;
};

const COSH_CAP = 40;

export function clamp(value: number, lo: number, hi: number): number {
  return Math.min(hi, Math.max(lo, value));
}

export function scales(p: Constitutive): Scales {
  const rho = Math.max(p.rho, 1e-8);
  const theta = Math.max(p.theta, 1e-8);
  const n = Math.max(p.n, 1e-8);
  const mu0 = p.mu0;
  const c0 = Math.sqrt(theta / rho);
  const omega0 = mu0 / Math.sqrt(rho);
  return {
    c0,
    omega0,
    c: c0 / n,
    omega: omega0 / Math.sqrt(n),
    rhoEff: rho * n,
    thetaEff: theta / n,
    mu0,
  };
}

export function kinematics(p: Constitutive, b: BoostState): Kinematics {
  const s = scales(p);
  const vOverC = clamp(b.vOverC, -0.97, 0.97);
  const uOverC = clamp(b.uFlowOverC, -0.9, 0.9);
  const alpha = clamp(b.alpha, 0.04, 0.985);
  const eta = Math.sqrt(1 - alpha * alpha);
  const gamma = 1 / Math.sqrt(1 - vOverC * vOverC);
  const v = vOverC * s.c;
  const U = uOverC * s.c;
  const omegaProper = alpha * s.omega;
  const omegaCarrier = omegaProper * gamma;
  const omegaClock = omegaProper / gamma;
  const ell0 = s.c / (s.omega * eta);
  const ell = ell0 / gamma;
  const kDb = v === 0 ? 0 : (omegaCarrier * v) / (s.c * s.c);
  const lambdaDb = kDb === 0 ? Number.POSITIVE_INFINITY : (2 * Math.PI) / Math.abs(kDb);
  const vPhase = v === 0 ? Number.POSITIVE_INFINITY : (s.c * s.c) / v;
  // E₀ = 16 μ₀² (c/ω) √(1−α²)  with impedance-matched (c,ω)
  const E0 = (16 * p.mu0 * Math.sqrt(Math.max(p.rho, 1e-8) * Math.max(p.theta, 1e-8)) * eta) / Math.sqrt(Math.max(p.n, 1e-8));
  const E = gamma * E0;
  const P = s.c === 0 ? 0 : (E * v) / (s.c * s.c);
  return {
    ...s,
    vOverC,
    uOverC,
    alpha,
    eta,
    gamma,
    v,
    U,
    omegaCarrier,
    omegaClock,
    omegaProper,
    ell0,
    ell,
    kDb,
    lambdaDb,
    vPhase,
    E0,
    E,
    P,
  };
}

/** Laboratory envelope centre, folded into the lab window (−L/2, L/2]. */
export function envelopeCenter(t: number, kin: Kinematics, x0: number): number {
  return wrapIntoLab(x0 + (kin.v + kin.U) * t);
}

function wrappedX0(t: number, kin: Kinematics, x0: number): number {
  const raw = x0 + (kin.v + kin.U) * t;
  return x0 + (wrapIntoLab(raw) - raw);
}

export const LAB_SPAN = 18;

/** Fold a laboratory x into the visible interval (−LAB_SPAN/2, LAB_SPAN/2]. */
export function wrapIntoLab(x: number): number {
  const span = LAB_SPAN;
  const half = span / 2;
  return ((((x + half) % span) + span) % span) - half;
}

export type CameraMode = "follow" | "lab";

/** Spatial window of the visible string. Same span in follow and lab — only the centre moves. */
export function viewRange(
  t: number,
  cameraMode: CameraMode,
  _viewWidth: number,
  kin: Kinematics,
  x0: number,
): { xMin: number; xMax: number; mid: number; span: number } {
  const span = LAB_SPAN;
  const half = span / 2;
  if (cameraMode === "lab") {
    return { xMin: -half, xMax: half, mid: 0, span };
  }
  const mid = envelopeCenter(t, kin, x0);
  return { xMin: mid - half, xMax: mid + half, mid, span };
}

type ProfileArgs = {
  x: number;
  t: number;
  kin: Kinematics;
  x0: number;
};

function profileArgs(x: number, t: number, kin: Kinematics, x0: number) {
  const xi = x - kin.U * t - wrappedX0(t, kin, x0);
  const psi = kin.omegaCarrier * (t - (kin.v * xi) / (kin.c * kin.c));
  const chi = kin.gamma * kin.eta * (kin.omega / kin.c) * (xi - kin.v * t);
  return { xi, psi, chi };
}

/** Exact boosted breather field u(x,t). */
export function breatherU(x: number, t: number, kin: Kinematics, x0: number): number {
  const { psi, chi } = profileArgs(x, t, kin, x0);
  const ch = Math.cosh(clamp(chi, -COSH_CAP, COSH_CAP));
  const w = (kin.eta * Math.cos(psi)) / (kin.alpha * ch);
  return 4 * Math.atan(w);
}

/** sech envelope (Lorentz-contracted), peak = 1. */
export function envelopeSech(x: number, t: number, kin: Kinematics, x0: number): number {
  const { chi } = profileArgs(x, t, kin, x0);
  const ch = Math.cosh(clamp(chi, -COSH_CAP, COSH_CAP));
  return 1 / ch;
}

/** Carrier / de Broglie phase ψ = ω_CARRIER (t − v ξ / c²). */
export function carrierPhase(x: number, t: number, kin: Kinematics, x0: number): number {
  return profileArgs(x, t, kin, x0).psi;
}

/**
 * Laboratory x of the surfaces ψ = n Δψ (equi-phase / de Broglie slices).
 * Empty when |v| is negligible. Default Δψ = π/2 so a visible comb
 * sits across the window; Δψ = 2π is one de Broglie wavelength.
 */
export function equiPhaseXs(
  t: number,
  kin: Kinematics,
  x0: number,
  xMin: number,
  xMax: number,
  maxCount = 48,
  phaseStep = Math.PI * 2,
): number[] {
  if (Math.abs(kin.vOverC) < 0.02 || Math.abs(kin.kDb) < 1e-8) return [];
  const k = kin.kDb;
  const step = Math.max(phaseStep, 1e-6);
  const nAt = (xi: number) => (kin.omegaCarrier * t - k * xi) / step;
  const xiMin = xMin - kin.U * t - x0;
  const xiMax = xMax - kin.U * t - x0;
  let n0 = Math.ceil(Math.min(nAt(xiMin), nAt(xiMax)) - 1e-9);
  let n1 = Math.floor(Math.max(nAt(xiMin), nAt(xiMax)) + 1e-9);
  if (!Number.isFinite(n0) || !Number.isFinite(n1) || n1 < n0) return [];
  if (n1 - n0 + 1 > maxCount) {
    const mid = Math.round((n0 + n1) / 2);
    n0 = mid - Math.floor(maxCount / 2);
    n1 = n0 + maxCount - 1;
  }
  const xs: number[] = [];
  for (let n = n0; n <= n1; n++) {
    const xi = (kin.omegaCarrier * t - n * step) / k;
    xs.push(xi + kin.U * t + x0);
  }
  return xs;
}

/**
 * Energy density in the impedance-matched, possibly flowing medium.
 * Kinetic term uses the material derivative D_t = ∂t + U ∂x.
 */
export function energyDensity(args: ProfileArgs): number {
  const { x, t, kin, x0 } = args;
  const epsX = 1e-4 * Math.max(kin.ell, 0.05);
  const epsT = 1e-4 / Math.max(kin.omega, 0.05);
  const u = breatherU(x, t, kin, x0);
  const ux = (breatherU(x + epsX, t, kin, x0) - breatherU(x - epsX, t, kin, x0)) / (2 * epsX);
  const ut = (breatherU(x, t + epsT, kin, x0) - breatherU(x, t - epsT, kin, x0)) / (2 * epsT);
  const Du = ut + kin.U * ux;
  return 0.5 * kin.rhoEff * Du * Du + 0.5 * kin.thetaEff * ux * ux + kin.mu0 * kin.mu0 * (1 - Math.cos(u));
}

/** Sample the field on a uniform grid. Writes into the provided arrays. */
export function sampleField(
  t: number,
  kin: Kinematics,
  x0: number,
  xMin: number,
  xMax: number,
  uOut: Float32Array,
  eOut?: Float32Array,
  phaseOut?: Float32Array,
): void {
  const n = uOut.length;
  const span = xMax - xMin;
  for (let i = 0; i < n; i++) {
    const x = xMin + (span * i) / Math.max(n - 1, 1);
    uOut[i] = breatherU(x, t, kin, x0);
    if (eOut) eOut[i] = energyDensity({ x, t, kin, x0 });
    if (phaseOut) phaseOut[i] = carrierPhase(x, t, kin, x0);
  }
}

export function formatNum(value: number, digits = 3): string {
  if (!Number.isFinite(value)) return "∞";
  if (Math.abs(value) >= 1000 || (Math.abs(value) > 0 && Math.abs(value) < 0.001)) {
    return value.toExponential(2);
  }
  return value.toFixed(digits);
}

/** Map carrier phase ψ to a hue in [0,1). */
export function phaseHue(psi: number): number {
  const twoPi = Math.PI * 2;
  return (((psi % twoPi) + twoPi) % twoPi) / twoPi;
}

const PHASE_S = 0.72;
const PHASE_L = 0.66;

function hue2rgb(p: number, q: number, t: number): number {
  let tt = t;
  if (tt < 0) tt += 1;
  if (tt > 1) tt -= 1;
  if (tt < 1 / 6) return p + (q - p) * 6 * tt;
  if (tt < 1 / 2) return q;
  if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
  return p;
}

/** Linear RGB in [0,1] — one palette for the u(x) stroke and the 3D bobs. */
export function phaseRgb(psi: number): { r: number; g: number; b: number } {
  const h = phaseHue(psi);
  const q = PHASE_L < 0.5 ? PHASE_L * (1 + PHASE_S) : PHASE_L + PHASE_S - PHASE_L * PHASE_S;
  const p = 2 * PHASE_L - q;
  return {
    r: hue2rgb(p, q, h + 1 / 3),
    g: hue2rgb(p, q, h),
    b: hue2rgb(p, q, h - 1 / 3),
  };
}

/** CSS color matching phaseRgb exactly. */
export function phaseCss(psi: number): string {
  const { r, g, b } = phaseRgb(psi);
  return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}
