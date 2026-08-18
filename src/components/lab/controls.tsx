import { Pause, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { formatNum, kinematics } from "@/lib/physics/sine-gordon";
import { simClock } from "@/lib/physics/sim-clock";
import { PRESETS, useLabStore, type PresetId } from "@/stores/lab-store";
import { useEffect, useState, type ReactNode } from "react";

function ParamSlider({
  label,
  symbol,
  value,
  min,
  max,
  step,
  unit,
  onChange,
}: {
  label: string;
  symbol: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-xs text-muted">
          <span className="font-medium text-fg">{symbol}</span>
          <span className="ml-2 text-subtle">{label}</span>
        </span>
        <span className="font-mono text-xs tabular text-carrier">
          {formatNum(value, step < 0.05 ? 2 : 2)}
          {unit ? <span className="ml-1 text-subtle">{unit}</span> : null}
        </span>
      </div>
      <Slider
        min={min}
        max={max}
        step={step}
        value={[value]}
        onValueChange={(v) => onChange(v[0] ?? value)}
      />
    </label>
  );
}

export function TransportBar() {
  const start = useLabStore((s) => s.start);
  const pause = useLabStore((s) => s.pause);
  const stop = useLabStore((s) => s.stop);
  const reset = useLabStore((s) => s.reset);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    const id = window.setInterval(() => setPlaying(simClock.playing), 120);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        if (simClock.playing) pause();
        else start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [pause, start]);

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button size="sm" onClick={start} disabled={playing} aria-label="Start">
        <Play />
        Start
      </Button>
      <Button size="sm" variant="outline" onClick={pause} disabled={!playing} aria-label="Pause">
        <Pause />
        Pause
      </Button>
      <Button size="sm" variant="outline" onClick={stop} aria-label="Stop">
        <Square />
        Stop
      </Button>
      <Button size="sm" variant="subtle" onClick={reset} aria-label="Reset">
        <RotateCcw />
        Reset
      </Button>
    </div>
  );
}

export function PresetRow() {
  const applyPreset = useLabStore((s) => s.applyPreset);
  return (
    <div className="flex flex-wrap gap-1.5">
      {(Object.keys(PRESETS) as PresetId[]).map((id) => (
        <button
          key={id}
          type="button"
          title={PRESETS[id].hint}
          onClick={() => applyPreset(id)}
          className="h-8 rounded-sm border border-border bg-surface px-2.5 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-fg"
        >
          {PRESETS[id].label}
        </button>
      ))}
    </div>
  );
}

export function ParameterPanel() {
  const s = useLabStore();
  return (
    <div className="space-y-5">
      <section className="space-y-3">
        <h2 className="text-xs font-medium tracking-[0.14em] text-subtle uppercase">Continuum</h2>
        <ParamSlider
          label="refractive index"
          symbol="n"
          value={s.n}
          min={0.4}
          max={4}
          step={0.05}
          onChange={(n) => s.setParams({ n })}
        />
        <ParamSlider
          label="substrate flow / c"
          symbol="V"
          value={s.uFlowOverC}
          min={-0.7}
          max={0.7}
          step={0.01}
          unit="c"
          onChange={(uFlowOverC) => s.setParams({ uFlowOverC })}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xs font-medium tracking-[0.14em] text-subtle uppercase">Breather speed</h2>
        <ParamSlider
          label="velocity / c"
          symbol="v"
          value={s.vOverC}
          min={-0.92}
          max={0.92}
          step={0.01}
          unit="c"
          onChange={(vOverC) => s.setParams({ vOverC })}
        />
        <ParamSlider
          label="internal parameter"
          symbol="α"
          value={s.alpha}
          min={0.15}
          max={0.92}
          step={0.01}
          onChange={(alpha) => s.setParams({ alpha })}
        />
        <ParamSlider
          label="integration"
          symbol="rate"
          value={s.timeScale}
          min={0.15}
          max={5}
          step={0.05}
          onChange={(timeScale) => s.setParams({ timeScale })}
        />
      </section>

      <section className="space-y-2.5">
        <h2 className="text-xs font-medium tracking-[0.14em] text-subtle uppercase">Display</h2>
        <ToggleRow label="Pendulum chain" checked={s.showPendula} onChange={(showPendula) => s.setParams({ showPendula })} />
        <ToggleRow label="Size bars  ℓ, ℓ₀" checked={s.showSize} onChange={(showSize) => s.setParams({ showSize })} />
        <ToggleRow label="de Broglie wave" checked={s.showDebroglie} onChange={(showDebroglie) => s.setParams({ showDebroglie })} />
      </section>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 text-sm text-muted">
      {label}
      <Switch checked={checked} onCheckedChange={onChange} />
    </label>
  );
}

export function ObservablesPanel() {
  const params = useLabStore();
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), 80);
    return () => window.clearInterval(id);
  }, []);

  const kin = kinematics(params, params);
  const boosted = Math.abs(kin.vOverC) > 0.02;
  void tick;

  return (
    <div className="space-y-3">
      <h2 className="text-xs font-medium tracking-[0.14em] text-subtle uppercase">Observables</h2>
      <dl className="grid grid-cols-2 gap-x-3 gap-y-2 font-mono text-xs tabular">
        <Obs k="c" v={formatNum(kin.c)} hint="√(Θ/ρ) / n" />
        <Obs k="ω" v={formatNum(kin.omega)} hint="μ₀ / √(ρ n)" />
        <Obs k="γ" v={formatNum(kin.gamma)} hint="Lorentz factor" />
        <Obs k="t" v={formatNum(simClock.t, 2)} hint="lab time" />
        <Obs k="ω_CARRIER" v={formatNum(kin.omegaCarrier)} hint="α γ ω  ~ E" accent />
        <Obs k="ω_CLOCK" v={formatNum(kin.omegaClock)} hint="α ω / γ" />
        <Obs k="ℓ" v={formatNum(kin.ell)} hint="ℓ₀ / γ" />
        <Obs k="ℓ₀" v={formatNum(kin.ell0)} hint="c / (ω η)" />
        <Obs k="k_dB" v={formatNum(kin.kDb)} hint="ω_C v / c²" />
        <Obs k="λ_dB" v={formatNum(kin.lambdaDb)} hint="2π / k_dB — inter-surface distance" />
        <Obs k="v_dB" v={Number.isFinite(kin.vPhase) ? formatNum(kin.vPhase) : "∞"} hint="c²/v — phase-front speed" />
        <Obs k="E" v={formatNum(kin.E)} hint="γ E₀" />
        <Obs k="P" v={formatNum(kin.P)} hint="E v / c²" />
      </dl>
      <p className="text-xs leading-relaxed text-muted">
        {boosted ? (
          <>
            Moving lump: size contracts by <span className="text-fg">1/γ = {formatNum(1 / kin.gamma)}</span>.
            The white planes / vertical lines are equi-phase surfaces. Their spacing is exactly{" "}
            <span className="text-fg">λ_dB = 2π / k_dB</span>; they travel at{" "}
            <span className="text-fg">v_dB = c² / v = {formatNum(kin.vPhase)}</span>. That speed carries no
            energy, matter, or information — the lump itself moves at v, with energy E = γ E₀.
          </>
        ) : Math.abs(kin.U) > 0.02 * kin.c ? (
          <>
            At rest in the substrate (v = 0) so γ = 1. Flow V only drags the envelope at lab speed V — no
            contraction, no desynchronization.
          </>
        ) : (
          <>
            Rest frame: ω_CARRIER = ω_CLOCK = α ω. No de Broglie modulation, no phase desynchronization.
            Raise v to see the locally Lorentz-invariant structure — follow on the left, lab flyby on the right.
          </>
        )}
      </p>
    </div>
  );
}

function Obs({ k, v, hint, accent }: { k: string; v: string; hint: string; accent?: boolean }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs tracking-wide text-subtle">{k}</dt>
      <dd className={accent ? "truncate text-carrier" : "truncate text-fg"} title={hint}>
        {v}
      </dd>
    </div>
  );
}

export function EquationsPanel() {
  const params = useLabStore();
  const kin = kinematics(params, params);
  const labSpeed = kin.v + kin.U;

  return (
    <section className="space-y-3">
      <h2 className="text-xs font-medium tracking-[0.14em] text-subtle uppercase">Equations</h2>
      <div className="space-y-3 font-mono text-[11px] leading-relaxed text-fg">
        <EqBlock title="breather ansatz">
          u(x, t) = 4 arctan[ η cos ψ / (α cosh χ) ]
          <br />
          ψ = α γ ω (t − v ξ / c²)
          <br />
          χ = γ η (ω / c) (ξ − v t)
          <br />
          ξ = x − V t ,&nbsp; η = √(1 − α²)
        </EqBlock>
        <EqBlock title="de Broglie phase fronts">
          k_dB = ω_CARRIER v / c²
          <br />
          λ_dB = 2π / |k_dB| &nbsp;=&nbsp; inter-surface distance
          <br />
          v_dB = c² / v &nbsp;=&nbsp; phase-front speed
          <br />
          <span className="text-carrier">
            λ_dB = {formatNum(kin.lambdaDb)} &nbsp;·&nbsp; v_dB ={" "}
            {Number.isFinite(kin.vPhase) ? formatNum(kin.vPhase) : "∞"}
          </span>
          <br />
          <span className="font-sans text-muted">
            v_dB is not a transport velocity — no energy, matter, or information rides the fronts.
          </span>
        </EqBlock>
        <EqBlock title="local Lorentz factor">
          γ(n, V, Ẋ) = [ 1 − n² (Ẋ − V)² / c₀² ]⁻½
          <br />
          c = c₀ / n ,&nbsp; Ẋ = v + V
          <br />
          <span className="text-carrier">
            γ = {formatNum(kin.gamma)} &nbsp;·&nbsp; c = {formatNum(kin.c)} &nbsp;·&nbsp; Ẋ ={" "}
            {formatNum(labSpeed)}
          </span>
        </EqBlock>
      </div>
    </section>
  );
}

function EqBlock({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="rounded-md border border-border bg-bg px-3 py-2">
      <p className="mb-1.5 font-sans text-xs tracking-[0.12em] text-subtle uppercase">{title}</p>
      {children}
    </div>
  );
}
