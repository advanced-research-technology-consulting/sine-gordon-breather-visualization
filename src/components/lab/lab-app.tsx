import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { SignedIn, SignedOut, UserButton } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { BreatherCanvas } from "@/components/lab/breather-scene";
import { UxPlot } from "@/components/lab/ux-plot";
import {
  EquationsPanel,
  ObservablesPanel,
  ParameterPanel,
  PresetRow,
  TransportBar,
} from "@/components/lab/controls";
import { stepClock } from "@/lib/physics/sim-clock";
import { formatNum, kinematics } from "@/lib/physics/sine-gordon";
import { APP_DATE, APP_VERSION } from "@/lib/version";
import { useLabStore } from "@/stores/lab-store";

function AuthSlot() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <div className="h-8 w-20 animate-pulse rounded-sm bg-surface-2" />;
  return user ? (
    <UserButton />
  ) : (
    <SignedOut>
      <Link
        to="/login"
        className="text-xs text-muted underline-offset-4 hover:text-fg hover:underline"
      >
        Sign in
      </Link>
    </SignedOut>
  );
}

function SimTicker() {
  useEffect(() => {
    let id = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepClock(dt, useLabStore.getState().timeScale);
      id = requestAnimationFrame(loop);
    };
    id = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(id);
  }, []);
  return null;
}

function FrameLabel({ children }: { children: string }) {
  return (
    <div className="pointer-events-none absolute top-2 left-2 z-10 rounded-sm bg-bg/75 px-2 py-1 font-mono text-[10px] tracking-[0.16em] text-carrier uppercase">
      {children}
    </div>
  );
}

function PhaseFrontNote() {
  const params = useLabStore();
  const kin = kinematics(params, params);
  if (Math.abs(kin.vOverC) < 0.02) return null;
  return (
    <div className="shrink-0 border-t border-border bg-surface px-3 py-1.5 font-mono text-[11px] leading-snug text-carrier">
      Δx = λ_dB = 2π/k_dB = {formatNum(kin.lambdaDb)}
      <span className="mx-2 text-subtle">·</span>
      v_dB = c²/v = {formatNum(kin.vPhase)}
      <span className="ml-2 text-muted">phase fronts only — no energy, matter, or information</span>
    </div>
  );
}

export function LabApp() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div className="flex h-dvh min-h-0 flex-col overflow-hidden bg-bg text-fg">
      {mounted ? <SimTicker /> : null}

      <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5">
        <div className="min-w-0">
            <p className="font-mono text-xs tracking-[0.2em] text-subtle uppercase">
              v{APP_VERSION} · {APP_DATE}
            </p>
          <h1 className="font-display text-xl font-medium tracking-tight">Breather Lab</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <TransportBar />
          <div className="hidden h-6 w-px bg-border sm:block" />
          <AuthSlot />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col overflow-hidden xl:flex-row">
        <section className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="grid min-h-0 flex-1 grid-cols-2">
            <div className="relative min-h-0 border-r border-border">
              <FrameLabel>Follow · 3D</FrameLabel>
              {mounted ? (
                <div className="absolute inset-0">
                  <BreatherCanvas mode="follow" />
                </div>
              ) : null}
            </div>
            <div className="relative min-h-0">
              <FrameLabel>Lab flyby · 3D</FrameLabel>
              {mounted ? (
                <div className="absolute inset-0">
                  <BreatherCanvas mode="lab" />
                </div>
              ) : null}
            </div>
          </div>

          <PhaseFrontNote />

          <div className="grid h-44 shrink-0 grid-cols-2 border-t border-border sm:h-52">
            <div className="relative h-full overflow-hidden border-r border-border">
              <FrameLabel>Follow · u(x)</FrameLabel>
              {mounted ? (
                <div className="absolute inset-0">
                  <UxPlot mode="follow" />
                </div>
              ) : null}
            </div>
            <div className="relative h-full overflow-hidden">
              <FrameLabel>Lab · u(x)</FrameLabel>
              {mounted ? (
                <div className="absolute inset-0">
                  <UxPlot mode="lab" />
                </div>
              ) : null}
            </div>
          </div>
        </section>

        <aside className="max-h-[38vh] w-full shrink-0 overflow-y-auto border-t border-border bg-surface xl:max-h-none xl:h-full xl:w-80 xl:border-t-0 xl:border-l">
          <div className="space-y-6 p-4 sm:p-5">
            <div className="space-y-2">
              <h2 className="text-xs font-medium tracking-[0.14em] text-subtle uppercase">Presets</h2>
              <PresetRow />
            </div>
            <ParameterPanel />
            <EquationsPanel />
            <ObservablesPanel />
            <Notes />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Notes() {
  return (
    <details className="rounded-lg border border-border bg-bg p-3">
      <summary className="cursor-pointer text-xs font-medium tracking-[0.12em] text-subtle uppercase">
        From the 14 Aug paper
      </summary>
      <div className="mt-3 space-y-2 text-xs leading-relaxed text-muted">
        <p>
          u = 4 arctan[ η cos(α γ ω (t − v ξ / c²)) / (α cosh(γ η (ω/c) (ξ − v t))) ],
          ξ = x − V t. The Lorentz factor of the lump is
          γ = [1 − n² (Ẋ − V)² / c₀²]⁻½ with c = c₀/n and lab speed Ẋ = v + V.
        </p>
        <p>
          Drag v in the sidebar. Left column follows the envelope. Right column is the
          laboratory flyby of the same v. The lump wraps at the lab window edges.
        </p>
        <SignedIn>
          <p className="text-subtle">Signed in — presets and the lab are shared, not personal.</p>
        </SignedIn>
      </div>
    </details>
  );
}
