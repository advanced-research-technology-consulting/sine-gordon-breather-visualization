import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid, Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  breatherU,
  carrierPhase,
  envelopeCenter,
  envelopeSech,
  equiPhaseXs,
  kinematics,
  LAB_SPAN,
  phaseCss,
  viewRange,
  type CameraMode,
} from "@/lib/physics/sine-gordon";
import { simClock } from "@/lib/physics/sim-clock";
import { useLabStore } from "@/stores/lab-store";

const N = 200;
const ROD_LEN = 1.45;
/** Substrate lattice spacing. Pendula are material points ξ = n a. */
const LATTICE = 0.2;
const dummy = new THREE.Object3D();
const color = new THREE.Color();
const _up = new THREE.Vector3(0, 1, 0);
const _axis = new THREE.Vector3();
const _quat = new THREE.Quaternion();

const ViewModeContext = createContext<CameraMode>("follow");

function useViewMode(): CameraMode {
  return useContext(ViewModeContext);
}

function finite(n: number, fallback = 0): number {
  return Number.isFinite(n) ? n : fallback;
}

const LAB_TARGET = new THREE.Vector3(0, -0.45, 0);
const CAM_OFFSET = new THREE.Vector3(4.6, 2.8, 6.2);
const CAM_FOV = 38;

function CameraRig({ mode }: { mode: CameraMode }) {
  const { camera } = useThree();
  const followOffsetX = useRef(CAM_OFFSET.x);

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.1);
    const st = useLabStore.getState();
    const controls = state.controls as unknown as { target: THREE.Vector3 } | undefined;
    if (!controls?.target) return;
    const persp = camera as THREE.PerspectiveCamera;
    if (mode === "lab") return;
    const kin = kinematics(st, st);
    const center = envelopeCenter(simClock.t, kin, st.x0);
    if (Math.abs(center - controls.target.x) > LAB_SPAN * 0.4) {
      controls.target.x = center;
    } else {
      controls.target.x += (center - controls.target.x) * (1 - Math.exp(-4.2 * d));
    }
    persp.position.x = controls.target.x + followOffsetX.current;
  });
  return null;
}

function writeRibbon(positions: THREE.BufferAttribute, t: number, mode: CameraMode) {
  const st = useLabStore.getState();
  const kin = kinematics(st, st);
  const range = viewRange(t, mode, st.viewWidth, kin, st.x0);
  const n = positions.count;
  for (let i = 0; i < n; i++) {
    const x = range.xMin + (range.span * i) / Math.max(n - 1, 1);
    const u = finite(breatherU(x, t, kin, st.x0));
    positions.setXYZ(i, x, -ROD_LEN * Math.cos(u), ROD_LEN * Math.sin(u));
  }
  positions.needsUpdate = true;
}

function FieldRibbon() {
  const mode = useViewMode();
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const obj = new THREE.Line(
      geo,
      new THREE.LineBasicMaterial({ color: 0xd7dde6, transparent: true, opacity: 0.85 }),
    );
    obj.frustumCulled = false;
    return obj;
  }, []);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  useFrame(() => {
    writeRibbon(line.geometry.getAttribute("position") as THREE.BufferAttribute, simClock.t, mode);
  });

  return <primitive object={line} />;
}

function applyPendula(rods: THREE.InstancedMesh, bobs: THREE.InstancedMesh, mode: CameraMode) {
  const st = useLabStore.getState();
  const kin = kinematics(st, st);
  const t = simClock.t;
  const range = viewRange(t, mode, st.viewWidth, kin, st.x0);
  // Material coordinate ξ = x − V t. Sites ξ = n a ride the substrate;
  // in the follow frame they stream past at −v.
  const nStart = Math.ceil((range.xMin - kin.U * t) / LATTICE - 1e-9);

  for (let i = 0; i < N; i++) {
    const n = nStart + i;
    const slot = ((n % N) + N) % N;
    const xi = n * LATTICE;
    const x = xi + kin.U * t;
    if (x > range.xMax + LATTICE) {
      dummy.position.set(0, -40, 0);
      dummy.scale.setScalar(0);
      dummy.quaternion.identity();
      dummy.updateMatrix();
      rods.setMatrixAt(slot, dummy.matrix);
      bobs.setMatrixAt(slot, dummy.matrix);
      continue;
    }

    const u = finite(breatherU(x, t, kin, st.x0));
    const psi = finite(carrierPhase(x, t, kin, st.x0));

    _axis.set(0, Math.cos(u), -Math.sin(u)).normalize();
    _quat.setFromUnitVectors(_up, _axis);
    dummy.position.set(x, -0.5 * ROD_LEN * Math.cos(u), 0.5 * ROD_LEN * Math.sin(u));
    dummy.quaternion.copy(_quat);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    rods.setMatrixAt(slot, dummy.matrix);

    dummy.position.set(x, -ROD_LEN * Math.cos(u), ROD_LEN * Math.sin(u));
    dummy.quaternion.identity();
    dummy.updateMatrix();
    bobs.setMatrixAt(slot, dummy.matrix);

    color.setStyle(phaseCss(psi));
    bobs.setColorAt(slot, color);
  }
  rods.instanceMatrix.needsUpdate = true;
  bobs.instanceMatrix.needsUpdate = true;
  if (bobs.instanceColor) bobs.instanceColor.needsUpdate = true;
}

function Pendula() {
  const mode = useViewMode();
  const rods = useRef<THREE.InstancedMesh>(null);
  const bobs = useRef<THREE.InstancedMesh>(null);
  const show = useLabStore((s) => s.showPendula);

  useLayoutEffect(() => {
    if (rods.current && bobs.current) applyPendula(rods.current, bobs.current, mode);
  }, [show, mode]);

  useFrame(() => {
    if (!show || !rods.current || !bobs.current) return;
    applyPendula(rods.current, bobs.current, mode);
  });

  if (!show) return null;

  return (
    <group>
      <instancedMesh ref={rods} args={[undefined, undefined, N]} frustumCulled={false}>
        <cylinderGeometry args={[0.034, 0.034, ROD_LEN, 8]} />
        <meshStandardMaterial color="#9aa0a8" metalness={0.45} roughness={0.4} />
      </instancedMesh>
      <instancedMesh ref={bobs} args={[undefined, undefined, N]} frustumCulled={false}>
        <sphereGeometry args={[0.12, 16, 14]} />
        <meshBasicMaterial toneMapped={false} fog={false} />
      </instancedMesh>
    </group>
  );
}

function Rail() {
  const mode = useViewMode();
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!mesh.current) return;
    const st = useLabStore.getState();
    const kin = kinematics(st, st);
    const range = viewRange(simClock.t, mode, st.viewWidth, kin, st.x0);
    mesh.current.position.x = range.mid;
    mesh.current.scale.x = range.span + 1.5;
  });
  return (
    <mesh ref={mesh}>
      <boxGeometry args={[1, 0.055, 0.055]} />
      <meshStandardMaterial color="#4b4e55" metalness={0.65} roughness={0.32} />
    </mesh>
  );
}

function writeBracket(geo: THREE.BufferGeometry, c: number, half: number, y: number) {
  const p = geo.getAttribute("position") as THREE.BufferAttribute;
  const L = c - half;
  const R = c + half;
  const h = 0.18;
  p.setXYZ(0, L, y - h, 0);
  p.setXYZ(1, L, y + h, 0);
  p.setXYZ(2, L, y, 0);
  p.setXYZ(3, R, y, 0);
  p.setXYZ(4, R, y - h, 0);
  p.setXYZ(5, R, y + h, 0);
  p.needsUpdate = true;
}

function SizeBracket() {
  const show = useLabStore((s) => s.showSize);
  const label = useRef<THREE.Group>(null);
  const rest = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(18), 3));
    const obj = new THREE.LineSegments(
      geo,
      new THREE.LineBasicMaterial({ color: 0x6b7280, transparent: true, opacity: 0.7 }),
    );
    obj.frustumCulled = false;
    return obj;
  }, []);
  const live = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(18), 3));
    const obj = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xe8eaee }));
    obj.frustumCulled = false;
    return obj;
  }, []);

  useEffect(
    () => () => {
      rest.geometry.dispose();
      (rest.material as THREE.Material).dispose();
      live.geometry.dispose();
      (live.material as THREE.Material).dispose();
    },
    [rest, live],
  );

  useFrame(() => {
    if (!show) return;
    const st = useLabStore.getState();
    const kin = kinematics(st, st);
    const c = envelopeCenter(simClock.t, kin, st.x0);
    writeBracket(rest.geometry, c, kin.ell0, -ROD_LEN - 0.9);
    writeBracket(live.geometry, c, kin.ell, -ROD_LEN - 0.62);
    if (label.current) label.current.position.set(c, -ROD_LEN - 0.55, 0);
  });

  if (!show) return null;
  return (
    <group>
      <primitive object={rest} />
      <primitive object={live} />
      <group ref={label}>
        <Html center distanceFactor={14} style={{ pointerEvents: "none" }}>
          <div className="font-mono text-[10px] tracking-wide whitespace-nowrap text-carrier">ℓ = ℓ₀ / γ</div>
        </Html>
      </group>
    </group>
  );
}

function DebroglieWave() {
  const mode = useViewMode();
  const show = useLabStore((s) => s.showDebroglie);
  const line = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(new Float32Array(N * 3), 3));
    const obj = new THREE.Line(geo, new THREE.LineBasicMaterial({ color: 0xb7c2cc }));
    obj.frustumCulled = false;
    return obj;
  }, []);

  useEffect(
    () => () => {
      line.geometry.dispose();
      (line.material as THREE.Material).dispose();
    },
    [line],
  );

  useFrame(() => {
    const st = useLabStore.getState();
    const kin = kinematics(st, st);
    line.visible = st.showDebroglie && Math.abs(kin.vOverC) > 0.02;
    if (!line.visible) return;
    const t = simClock.t;
    const { xMin, span } = viewRange(t, mode, st.viewWidth, kin, st.x0);
    const pos = line.geometry.getAttribute("position") as THREE.BufferAttribute;
    for (let i = 0; i < N; i++) {
      const x = xMin + (span * i) / (N - 1);
      const env = finite(envelopeSech(x, t, kin, st.x0));
      const phase = finite(carrierPhase(x, t, kin, st.x0));
      pos.setXYZ(i, x, 0.62 * Math.cos(phase) * env - ROD_LEN - 0.95, 0.35);
    }
    pos.needsUpdate = true;
  });

  if (!show) return null;
  return <primitive object={line} />;
}

const PLANE_MAX = 40;

function EquiphasePlanes() {
  const mode = useViewMode();
  const mesh = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    if (mesh.current) mesh.current.count = 0;
  }, []);

  useFrame(() => {
    const inst = mesh.current;
    if (!inst) return;
    const st = useLabStore.getState();
    const kin = kinematics(st, st);
    if (Math.abs(kin.vOverC) < 0.02) {
      inst.count = 0;
      inst.instanceMatrix.needsUpdate = true;
      return;
    }
    const range = viewRange(simClock.t, mode, st.viewWidth, kin, st.x0);
    const xs = equiPhaseXs(simClock.t, kin, st.x0, range.xMin, range.xMax, PLANE_MAX);
    dummy.quaternion.identity();
    dummy.rotation.set(0, Math.PI / 2, 0);
    dummy.scale.setScalar(1);
    for (let i = 0; i < xs.length; i++) {
      dummy.position.set(xs[i] ?? 0, -ROD_LEN * 0.45, 0);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.count = xs.length;
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, PLANE_MAX]} frustumCulled={false}>
      <planeGeometry args={[2.6, 2.6]} />
      <meshBasicMaterial
        color="#c5ccd4"
        transparent
        opacity={0.14}
        depthWrite={false}
        side={THREE.DoubleSide}
        toneMapped={false}
      />
    </instancedMesh>
  );
}

export function BreatherCanvas({ mode }: { mode: CameraMode }) {
  const follow = mode === "follow";
  return (
    <ViewModeContext.Provider value={mode}>
      <Canvas
        camera={{
          position: [CAM_OFFSET.x, CAM_OFFSET.y, CAM_OFFSET.z],
          fov: CAM_FOV,
          near: 0.08,
          far: 120,
        }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: false, preserveDrawingBuffer: true, powerPreference: "high-performance" }}
        className="h-full w-full touch-none bg-bg"
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.12;
        }}
      >
        <color attach="background" args={["#0a0a0b"]} />
        <fog attach="fog" args={["#0a0a0b", 32, 78]} />
        <ambientLight intensity={0.55} />
        <directionalLight position={[7, 11, 8]} intensity={1.35} color="#f4f4f5" />
        <directionalLight position={[-6, 4, -4]} intensity={0.35} color="#a7b0b8" />
        <CameraRig mode={mode} />
        <Rail />
        <FieldRibbon />
        <Pendula />
        <SizeBracket />
        <DebroglieWave />
        <EquiphasePlanes />
        <Grid
          args={[60, 20]}
          position={[0, -ROD_LEN - 1.85, 0]}
          cellSize={1}
          cellThickness={0.6}
          cellColor="#1c1d21"
          sectionSize={4}
          sectionThickness={1}
          sectionColor="#2a2b30"
          fadeDistance={36}
          fadeStrength={1.4}
          infiniteGrid
        />
        <OrbitControls
          makeDefault
          enablePan
          enableDamping
          dampingFactor={0.08}
          minDistance={3.2}
          maxDistance={24}
          maxPolarAngle={Math.PI * 0.495}
          target={follow ? [0, -0.45, 0] : [LAB_TARGET.x, LAB_TARGET.y, LAB_TARGET.z]}
        />
      </Canvas>
    </ViewModeContext.Provider>
  );
}
