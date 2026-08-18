import { o as __toESM } from "../_runtime.mjs";
import { o as require_jsx_runtime, s as require_react } from "../_libs/@radix-ui/react-collection+[...].mjs";
import { _ as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as useFrame, c as BufferGeometry, d as Line, f as LineBasicMaterial, g as Vector3, h as Quaternion, i as Canvas, l as Color, m as Object3D, n as OrbitControls, o as useThree, p as LineSegments, r as Html, t as Grid, u as Float32BufferAttribute } from "../_libs/@react-three/drei+[...].mjs";
import { a as Pause, i as Play, n as Square, r as RotateCcw } from "../_libs/lucide-react.mjs";
import { o as APP_VERSION, s as PAPER_DATE } from "./router-QKpadHgq.mjs";
import { a as signOut, n as authClient, r as cn, t as Button } from "./button-DttlXxTk.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { i as SliderTrack, n as SliderRange, r as SliderThumb, t as Slider$1 } from "../_libs/@radix-ui/react-slider+[...].mjs";
import { n as SwitchThumb, t as Switch$1 } from "../_libs/radix-ui__react-switch.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-DiIPnF7o.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/**
* Current user + loading state. Same behavior in live preview and when deployed:
*   - Auth enabled (default) -> the real signed-in user; `user` is `null` while
*                            the session resolves (`isPending: true`) and when
*                            signed out (`isPending: false`). Session comes from
*                            Better Auth `useSession()` → `/api/auth/get-session`
*                            (cookie when deployed; bearer in live preview).
*   - Auth disabled (`VITE_AUTH_ENABLED=false`) -> `DEV_USER`, never pending.
*
* Protect a route by waiting out `isPending` before acting on `user` —
* redirecting on `user: null` alone bounces signed-in visitors to sign-in on
* every hard reload:
*
*   import { RedirectToSignIn } from "@/lib/auth/gates";
*   const { user, isPending } = useCurrentUserState();
*   if (isPending) return null;              // still resolving — don't redirect yet
*   if (!user) return <RedirectToSignIn />;  // definitely signed out
*
* `authEnabled` is a module-level constant fixed at load, so the guarded hook
* call keeps a stable hook order across every render of a given component.
*/
function useCurrentUserState() {
	const { data, isPending } = authClient.useSession();
	const user = data?.user;
	return {
		user: user ? {
			id: user.id,
			displayName: user.name ?? null,
			primaryEmail: user.email ?? null,
			profileImageUrl: user.image ?? null,
			isDevFallback: false
		} : null,
		isPending
	};
}
/**
* Convenience view of `useCurrentUserState().user` for display (e.g.
* `user?.displayName ?? "Guest"`). NOTE: `null` means *loading OR signed out* —
* for redirects/guards use `useCurrentUserState()` and check `isPending`.
*/
function useCurrentUser() {
	return useCurrentUserState().user;
}
/** Render children only when a user is present (real session, or the disabled-auth dev user). */
function SignedIn({ children }) {
	const { user } = useCurrentUserState();
	return user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children }) : null;
}
/**
* Render children only once we KNOW the visitor is signed out (`isPending` has
* cleared and there is no user). Hidden while the session is still loading.
*/
function SignedOut({ children }) {
	const { user, isPending } = useCurrentUserState();
	if (isPending || user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
/**
* Minimal signed-in identity chip + sign-out. Restyle freely (see the
* `design-ui` skill). Sign-out is only shown when auth is enabled (the
* disabled-auth dev user has nothing to sign out of).
*/
function UserButton() {
	const user = useCurrentUser();
	if (!user) return null;
	const label = user.displayName ?? user.primaryEmail ?? "Account";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2",
		children: [
			user.profileImageUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: user.profileImageUrl,
				alt: "",
				className: "h-8 w-8 rounded-full object-cover"
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid h-8 w-8 place-items-center rounded-full bg-black/10 text-sm font-medium dark:bg-white/20",
				children: label.charAt(0).toUpperCase()
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-sm font-medium",
				children: label
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				onClick: () => void signOut(),
				className: "cursor-pointer text-sm underline-offset-4 opacity-70 hover:underline",
				children: "Sign out"
			})
		]
	});
}
var COSH_CAP = 40;
function clamp(value, lo, hi) {
	return Math.min(hi, Math.max(lo, value));
}
function scales(p) {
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
		mu0
	};
}
function kinematics(p, b) {
	const s = scales(p);
	const vOverC = clamp(b.vOverC, -.97, .97);
	const uOverC = clamp(b.uFlowOverC, -.9, .9);
	const alpha = clamp(b.alpha, .04, .985);
	const eta = Math.sqrt(1 - alpha * alpha);
	const gamma = 1 / Math.sqrt(1 - vOverC * vOverC);
	const v = vOverC * s.c;
	const U = uOverC * s.c;
	const omegaProper = alpha * s.omega;
	const omegaCarrier = omegaProper * gamma;
	const omegaClock = omegaProper / gamma;
	const ell0 = s.c / (s.omega * eta);
	const ell = ell0 / gamma;
	const kDb = v === 0 ? 0 : omegaCarrier * v / (s.c * s.c);
	const lambdaDb = kDb === 0 ? Number.POSITIVE_INFINITY : 2 * Math.PI / Math.abs(kDb);
	const vPhase = v === 0 ? Number.POSITIVE_INFINITY : s.c * s.c / v;
	const E0 = 16 * p.mu0 * Math.sqrt(Math.max(p.rho, 1e-8) * Math.max(p.theta, 1e-8)) * eta / Math.sqrt(Math.max(p.n, 1e-8));
	const E = gamma * E0;
	const P = s.c === 0 ? 0 : E * v / (s.c * s.c);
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
		P
	};
}
/** Laboratory envelope centre, folded into the lab window (−L/2, L/2]. */
function envelopeCenter(t, kin, x0) {
	return wrapIntoLab(x0 + (kin.v + kin.U) * t);
}
function wrappedX0(t, kin, x0) {
	const raw = x0 + (kin.v + kin.U) * t;
	return x0 + (wrapIntoLab(raw) - raw);
}
/** Fold a laboratory x into the visible interval (−LAB_SPAN/2, LAB_SPAN/2]. */
function wrapIntoLab(x) {
	const span = 18;
	const half = span / 2;
	return ((x + half) % span + span) % span - half;
}
/** Spatial window of the visible string. Same span in follow and lab — only the centre moves. */
function viewRange(t, cameraMode, _viewWidth, kin, x0) {
	const span = 18;
	const half = span / 2;
	if (cameraMode === "lab") return {
		xMin: -9,
		xMax: half,
		mid: 0,
		span
	};
	const mid = envelopeCenter(t, kin, x0);
	return {
		xMin: mid - half,
		xMax: mid + half,
		mid,
		span
	};
}
function profileArgs(x, t, kin, x0) {
	const xi = x - kin.U * t - wrappedX0(t, kin, x0);
	return {
		xi,
		psi: kin.omegaCarrier * (t - kin.v * xi / (kin.c * kin.c)),
		chi: kin.gamma * kin.eta * (kin.omega / kin.c) * (xi - kin.v * t)
	};
}
/** Exact boosted breather field u(x,t). */
function breatherU(x, t, kin, x0) {
	const { psi, chi } = profileArgs(x, t, kin, x0);
	const ch = Math.cosh(clamp(chi, -40, COSH_CAP));
	const w = kin.eta * Math.cos(psi) / (kin.alpha * ch);
	return 4 * Math.atan(w);
}
/** sech envelope (Lorentz-contracted), peak = 1. */
function envelopeSech(x, t, kin, x0) {
	const { chi } = profileArgs(x, t, kin, x0);
	return 1 / Math.cosh(clamp(chi, -40, COSH_CAP));
}
/** Carrier / de Broglie phase ψ = ω_CARRIER (t − v ξ / c²). */
function carrierPhase(x, t, kin, x0) {
	return profileArgs(x, t, kin, x0).psi;
}
/**
* Laboratory x of the surfaces ψ = n Δψ (equi-phase / de Broglie slices).
* Empty when |v| is negligible. Default Δψ = π/2 so a visible comb
* sits across the window; Δψ = 2π is one de Broglie wavelength.
*/
function equiPhaseXs(t, kin, x0, xMin, xMax, maxCount = 48, phaseStep = Math.PI * 2) {
	if (Math.abs(kin.vOverC) < .02 || Math.abs(kin.kDb) < 1e-8) return [];
	const k = kin.kDb;
	const step = Math.max(phaseStep, 1e-6);
	const nAt = (xi) => (kin.omegaCarrier * t - k * xi) / step;
	const xiMin = xMin - kin.U * t - x0;
	const xiMax = xMax - kin.U * t - x0;
	let n0 = Math.ceil(Math.min(nAt(xiMin), nAt(xiMax)) - 1e-9);
	let n1 = Math.floor(Math.max(nAt(xiMin), nAt(xiMax)) + 1e-9);
	if (!Number.isFinite(n0) || !Number.isFinite(n1) || n1 < n0) return [];
	if (n1 - n0 + 1 > maxCount) {
		n0 = Math.round((n0 + n1) / 2) - Math.floor(maxCount / 2);
		n1 = n0 + maxCount - 1;
	}
	const xs = [];
	for (let n = n0; n <= n1; n++) {
		const xi = (kin.omegaCarrier * t - n * step) / k;
		xs.push(xi + kin.U * t + x0);
	}
	return xs;
}
function formatNum(value, digits = 3) {
	if (!Number.isFinite(value)) return "∞";
	if (Math.abs(value) >= 1e3 || Math.abs(value) > 0 && Math.abs(value) < .001) return value.toExponential(2);
	return value.toFixed(digits);
}
/** Map carrier phase ψ to a hue in [0,1). */
function phaseHue(psi) {
	const twoPi = Math.PI * 2;
	return (psi % twoPi + twoPi) % twoPi / twoPi;
}
var PHASE_S = .72;
var PHASE_L = .66;
function hue2rgb(p, q, t) {
	let tt = t;
	if (tt < 0) tt += 1;
	if (tt > 1) tt -= 1;
	if (tt < 1 / 6) return p + (q - p) * 6 * tt;
	if (tt < 1 / 2) return q;
	if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
	return p;
}
/** Linear RGB in [0,1] — one palette for the u(x) stroke and the 3D bobs. */
function phaseRgb(psi) {
	const h = phaseHue(psi);
	const q = 1.38 - PHASE_L * PHASE_S;
	const p = 2 * PHASE_L - q;
	return {
		r: hue2rgb(p, q, h + 1 / 3),
		g: hue2rgb(p, q, h),
		b: hue2rgb(p, q, h - 1 / 3)
	};
}
/** CSS color matching phaseRgb exactly. */
function phaseCss(psi) {
	const { r, g, b } = phaseRgb(psi);
	return `rgb(${Math.round(r * 255)}, ${Math.round(g * 255)}, ${Math.round(b * 255)})`;
}
/** Mutable simulation clock — read every frame, not via React state. */
var simClock = {
	t: 0,
	playing: true
};
function resetClock() {
	simClock.t = 0;
}
function stepClock(dt, timeScale) {
	if (!simClock.playing) return;
	simClock.t += Math.min(dt, .08) * timeScale;
}
var DEFAULT_PARAMS = {
	rho: 1,
	theta: 1,
	mu0: 1,
	n: 1,
	vOverC: 0,
	uFlowOverC: 0,
	alpha: .55,
	x0: 0,
	timeScale: 1.6,
	showDebroglie: true,
	showSize: true,
	showPendula: true,
	viewWidth: 18
};
function incomingX0(vOverC, flowOverC) {
	const lab = vOverC + flowOverC;
	if (Math.abs(lab) < .02) return 0;
	return -Math.sign(lab) * 18 * .34;
}
var PRESETS = {
	rest: {
		label: "Rest",
		hint: "v = 0, V = 0 — clock and carrier coincide",
		patch: {
			vOverC: 0,
			uFlowOverC: 0,
			n: 1,
			alpha: .55,
			x0: 0
		}
	},
	boost06: {
		label: "v = 0.60c",
		hint: "Lorentz contraction, dilated clock, blue-shifted carrier",
		patch: {
			vOverC: .6,
			uFlowOverC: 0,
			n: 1,
			x0: incomingX0(.6, 0)
		}
	},
	boost085: {
		label: "v = 0.85c",
		hint: "Strong γ — phase desynchronization is obvious",
		patch: {
			vOverC: .85,
			uFlowOverC: 0,
			n: 1,
			x0: incomingX0(.85, 0)
		}
	},
	flow: {
		label: "Flow V = 0.35c",
		hint: "Dragged by the substrate, still at rest in the medium (γ = 1)",
		patch: {
			vOverC: 0,
			uFlowOverC: .35,
			n: 1,
			x0: incomingX0(0, .35)
		}
	},
	dense: {
		label: "n = 2.25",
		hint: "Refractive scaling of length and time (size ~ 1/√n)",
		patch: {
			n: 2.25,
			vOverC: 0,
			uFlowOverC: 0,
			x0: 0
		}
	}
};
var useLabStore = create((set, get) => ({
	...DEFAULT_PARAMS,
	setParams: (patch) => {
		if ("vOverC" in patch || "uFlowOverC" in patch) {
			const st = get();
			const next = {
				...st,
				...patch
			};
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
		set({
			...DEFAULT_PARAMS,
			...PRESETS[id].patch
		});
	}
}));
var N$1 = 200;
var ROD_LEN = 1.45;
/** Substrate lattice spacing. Pendula are material points ξ = n a. */
var LATTICE = .2;
var dummy = new Object3D();
var color = new Color();
var _up = new Vector3(0, 1, 0);
var _axis = new Vector3();
var _quat = new Quaternion();
var ViewModeContext = (0, import_react.createContext)("follow");
function useViewMode() {
	return (0, import_react.useContext)(ViewModeContext);
}
function finite(n, fallback = 0) {
	return Number.isFinite(n) ? n : fallback;
}
var LAB_TARGET = new Vector3(0, -.45, 0);
var CAM_OFFSET = new Vector3(4.6, 2.8, 6.2);
var CAM_FOV = 38;
function CameraRig({ mode }) {
	const { camera } = useThree();
	const followOffsetX = (0, import_react.useRef)(CAM_OFFSET.x);
	useFrame((state, dt) => {
		const d = Math.min(dt, .1);
		const st = useLabStore.getState();
		const controls = state.controls;
		if (!controls?.target) return;
		const persp = camera;
		if (mode === "lab") return;
		const kin = kinematics(st, st);
		const center = envelopeCenter(simClock.t, kin, st.x0);
		if (Math.abs(center - controls.target.x) > 7.2) controls.target.x = center;
		else controls.target.x += (center - controls.target.x) * (1 - Math.exp(-4.2 * d));
		persp.position.x = controls.target.x + followOffsetX.current;
	});
	return null;
}
function writeRibbon(positions, t, mode) {
	const st = useLabStore.getState();
	const kin = kinematics(st, st);
	const range = viewRange(t, mode, st.viewWidth, kin, st.x0);
	const n = positions.count;
	for (let i = 0; i < n; i++) {
		const x = range.xMin + range.span * i / Math.max(n - 1, 1);
		const u = finite(breatherU(x, t, kin, st.x0));
		positions.setXYZ(i, x, -1.45 * Math.cos(u), ROD_LEN * Math.sin(u));
	}
	positions.needsUpdate = true;
}
function FieldRibbon() {
	const mode = useViewMode();
	const line = (0, import_react.useMemo)(() => {
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(/* @__PURE__ */ new Float32Array(600), 3));
		const obj = new Line(geo, new LineBasicMaterial({
			color: 14147046,
			transparent: true,
			opacity: .85
		}));
		obj.frustumCulled = false;
		return obj;
	}, []);
	(0, import_react.useEffect)(() => () => {
		line.geometry.dispose();
		line.material.dispose();
	}, [line]);
	useFrame(() => {
		writeRibbon(line.geometry.getAttribute("position"), simClock.t, mode);
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("primitive", { object: line });
}
function applyPendula(rods, bobs, mode) {
	const st = useLabStore.getState();
	const kin = kinematics(st, st);
	const t = simClock.t;
	const range = viewRange(t, mode, st.viewWidth, kin, st.x0);
	const nStart = Math.ceil((range.xMin - kin.U * t) / LATTICE - 1e-9);
	for (let i = 0; i < N$1; i++) {
		const n = nStart + i;
		const slot = (n % N$1 + N$1) % N$1;
		const x = n * LATTICE + kin.U * t;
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
		dummy.position.set(x, -.5 * ROD_LEN * Math.cos(u), .5 * ROD_LEN * Math.sin(u));
		dummy.quaternion.copy(_quat);
		dummy.scale.setScalar(1);
		dummy.updateMatrix();
		rods.setMatrixAt(slot, dummy.matrix);
		dummy.position.set(x, -1.45 * Math.cos(u), ROD_LEN * Math.sin(u));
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
	const rods = (0, import_react.useRef)(null);
	const bobs = (0, import_react.useRef)(null);
	const show = useLabStore((s) => s.showPendula);
	(0, import_react.useLayoutEffect)(() => {
		if (rods.current && bobs.current) applyPendula(rods.current, bobs.current, mode);
	}, [show, mode]);
	useFrame(() => {
		if (!show || !rods.current || !bobs.current) return;
		applyPendula(rods.current, bobs.current, mode);
	});
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("instancedMesh", {
		ref: rods,
		args: [
			void 0,
			void 0,
			N$1
		],
		frustumCulled: false,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("cylinderGeometry", { args: [
			.034,
			.034,
			ROD_LEN,
			8
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshStandardMaterial", {
			color: "#9aa0a8",
			metalness: .45,
			roughness: .4
		})]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("instancedMesh", {
		ref: bobs,
		args: [
			void 0,
			void 0,
			N$1
		],
		frustumCulled: false,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("sphereGeometry", { args: [
			.12,
			16,
			14
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
			toneMapped: false,
			fog: false
		})]
	})] });
}
function Rail() {
	const mode = useViewMode();
	const mesh = (0, import_react.useRef)(null);
	useFrame(() => {
		if (!mesh.current) return;
		const st = useLabStore.getState();
		const kin = kinematics(st, st);
		const range = viewRange(simClock.t, mode, st.viewWidth, kin, st.x0);
		mesh.current.position.x = range.mid;
		mesh.current.scale.x = range.span + 1.5;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("mesh", {
		ref: mesh,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("boxGeometry", { args: [
			1,
			.055,
			.055
		] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshStandardMaterial", {
			color: "#4b4e55",
			metalness: .65,
			roughness: .32
		})]
	});
}
function writeBracket(geo, c, half, y) {
	const p = geo.getAttribute("position");
	const L = c - half;
	const R = c + half;
	const h = .18;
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
	const label = (0, import_react.useRef)(null);
	const rest = (0, import_react.useMemo)(() => {
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(/* @__PURE__ */ new Float32Array(18), 3));
		const obj = new LineSegments(geo, new LineBasicMaterial({
			color: 7041664,
			transparent: true,
			opacity: .7
		}));
		obj.frustumCulled = false;
		return obj;
	}, []);
	const live = (0, import_react.useMemo)(() => {
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(/* @__PURE__ */ new Float32Array(18), 3));
		const obj = new LineSegments(geo, new LineBasicMaterial({ color: 15264494 }));
		obj.frustumCulled = false;
		return obj;
	}, []);
	(0, import_react.useEffect)(() => () => {
		rest.geometry.dispose();
		rest.material.dispose();
		live.geometry.dispose();
		live.material.dispose();
	}, [rest, live]);
	useFrame(() => {
		if (!show) return;
		const st = useLabStore.getState();
		const kin = kinematics(st, st);
		const c = envelopeCenter(simClock.t, kin, st.x0);
		writeBracket(rest.geometry, c, kin.ell0, -2.35);
		writeBracket(live.geometry, c, kin.ell, -2.07);
		if (label.current) label.current.position.set(c, -2, 0);
	});
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("group", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("primitive", { object: rest }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("primitive", { object: live }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("group", {
			ref: label,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Html, {
				center: true,
				distanceFactor: 14,
				style: { pointerEvents: "none" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "font-mono text-[10px] tracking-wide whitespace-nowrap text-carrier",
					children: "ℓ = ℓ₀ / γ"
				})
			})
		})
	] });
}
function DebroglieWave() {
	const mode = useViewMode();
	const show = useLabStore((s) => s.showDebroglie);
	const line = (0, import_react.useMemo)(() => {
		const geo = new BufferGeometry();
		geo.setAttribute("position", new Float32BufferAttribute(/* @__PURE__ */ new Float32Array(600), 3));
		const obj = new Line(geo, new LineBasicMaterial({ color: 12042956 }));
		obj.frustumCulled = false;
		return obj;
	}, []);
	(0, import_react.useEffect)(() => () => {
		line.geometry.dispose();
		line.material.dispose();
	}, [line]);
	useFrame(() => {
		const st = useLabStore.getState();
		const kin = kinematics(st, st);
		line.visible = st.showDebroglie && Math.abs(kin.vOverC) > .02;
		if (!line.visible) return;
		const t = simClock.t;
		const { xMin, span } = viewRange(t, mode, st.viewWidth, kin, st.x0);
		const pos = line.geometry.getAttribute("position");
		for (let i = 0; i < N$1; i++) {
			const x = xMin + span * i / 199;
			const env = finite(envelopeSech(x, t, kin, st.x0));
			const phase = finite(carrierPhase(x, t, kin, st.x0));
			pos.setXYZ(i, x, .62 * Math.cos(phase) * env - ROD_LEN - .95, .35);
		}
		pos.needsUpdate = true;
	});
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("primitive", { object: line });
}
var PLANE_MAX = 40;
function EquiphasePlanes() {
	const mode = useViewMode();
	const mesh = (0, import_react.useRef)(null);
	(0, import_react.useLayoutEffect)(() => {
		if (mesh.current) mesh.current.count = 0;
	}, []);
	useFrame(() => {
		const inst = mesh.current;
		if (!inst) return;
		const st = useLabStore.getState();
		const kin = kinematics(st, st);
		if (Math.abs(kin.vOverC) < .02) {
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
			dummy.position.set(xs[i] ?? 0, -.6525, 0);
			dummy.updateMatrix();
			inst.setMatrixAt(i, dummy.matrix);
		}
		inst.count = xs.length;
		inst.instanceMatrix.needsUpdate = true;
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("instancedMesh", {
		ref: mesh,
		args: [
			void 0,
			void 0,
			PLANE_MAX
		],
		frustumCulled: false,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("planeGeometry", { args: [2.6, 2.6] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("meshBasicMaterial", {
			color: "#c5ccd4",
			transparent: true,
			opacity: .14,
			depthWrite: false,
			side: 2,
			toneMapped: false
		})]
	});
}
function BreatherCanvas({ mode }) {
	const follow = mode === "follow";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ViewModeContext.Provider, {
		value: mode,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Canvas, {
			camera: {
				position: [
					CAM_OFFSET.x,
					CAM_OFFSET.y,
					CAM_OFFSET.z
				],
				fov: CAM_FOV,
				near: .08,
				far: 120
			},
			dpr: [1, 1.5],
			gl: {
				antialias: true,
				alpha: false,
				preserveDrawingBuffer: true,
				powerPreference: "high-performance"
			},
			className: "h-full w-full touch-none bg-bg",
			onCreated: ({ gl }) => {
				gl.toneMapping = 4;
				gl.toneMappingExposure = 1.12;
			},
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("color", {
					attach: "background",
					args: ["#0a0a0b"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("fog", {
					attach: "fog",
					args: [
						"#0a0a0b",
						32,
						78
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ambientLight", { intensity: .55 }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("directionalLight", {
					position: [
						7,
						11,
						8
					],
					intensity: 1.35,
					color: "#f4f4f5"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("directionalLight", {
					position: [
						-6,
						4,
						-4
					],
					intensity: .35,
					color: "#a7b0b8"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CameraRig, { mode }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Rail, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FieldRibbon, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pendula, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SizeBracket, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DebroglieWave, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EquiphasePlanes, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid, {
					args: [60, 20],
					position: [
						0,
						-3.3,
						0
					],
					cellSize: 1,
					cellThickness: .6,
					cellColor: "#1c1d21",
					sectionSize: 4,
					sectionThickness: 1,
					sectionColor: "#2a2b30",
					fadeDistance: 36,
					fadeStrength: 1.4,
					infiniteGrid: true
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OrbitControls, {
					makeDefault: true,
					enablePan: true,
					enableDamping: true,
					dampingFactor: .08,
					minDistance: 3.2,
					maxDistance: 24,
					maxPolarAngle: Math.PI * .495,
					target: follow ? [
						0,
						-.45,
						0
					] : [
						LAB_TARGET.x,
						LAB_TARGET.y,
						LAB_TARGET.z
					]
				})
			]
		})
	});
}
var N = 360;
var U_MAX = 4.2;
function UxPlot({ mode }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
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
			const span = 18;
			const range = {
				xMin: mid - span / 2,
				xMax: mid + span / 2,
				mid,
				span
			};
			const left = 36;
			const right = 12;
			const top = 18;
			const bottom = 20;
			const pw = Math.max(8, w - left - right);
			const ph = Math.max(8, h - top - bottom);
			const y0 = top + ph / 2;
			const pxPerUnit = pw / 18;
			const xAt = (x) => left + (x - range.xMin) * pxPerUnit;
			const yAt = (val) => y0 - val / U_MAX * (ph * .5);
			for (let i = 0; i < N; i++) {
				const x = range.xMin + range.span * i / 359;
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
				ctx.moveTo(xAt(range.xMin + range.span * (i - 1) / 359), yAt(u[i - 1] ?? 0));
				ctx.lineTo(xAt(range.xMin + range.span * i / 359), yAt(u[i] ?? 0));
				ctx.stroke();
			}
			if (Math.abs(kin.vOverC) > .02) {
				const xs = equiPhaseXs(t, kin, st.x0, range.xMin, range.xMax, 64);
				ctx.save();
				ctx.setLineDash([]);
				ctx.lineCap = "butt";
				ctx.strokeStyle = "#f4f4f5";
				ctx.lineWidth = 2.5;
				ctx.globalAlpha = .95;
				const visible = [];
				for (const x of xs) {
					const px = Math.round(xAt(x)) + .5;
					if (px < 37 || px > w - right - 1) continue;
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
						const mid = .5 * ((visible[i] ?? 0) + (visible[i + 1] ?? 0));
						const d = Math.abs(mid - prefer);
						if (d < best) {
							best = d;
							i0 = i;
						}
					}
					const a = visible[i0] ?? left;
					const b = visible[i0 + 1] ?? a + 20;
					const y = 29;
					ctx.globalAlpha = 1;
					ctx.strokeStyle = "#e4e4e7";
					ctx.lineWidth = 1.2;
					ctx.beginPath();
					ctx.moveTo(a, y);
					ctx.lineTo(b, y);
					ctx.moveTo(a, 25);
					ctx.lineTo(a, 33);
					ctx.moveTo(b, 25);
					ctx.lineTo(b, 33);
					ctx.stroke();
					ctx.fillStyle = "#f4f4f5";
					ctx.font = "11px 'IBM Plex Mono', ui-monospace, monospace";
					ctx.textAlign = "center";
					ctx.fillText("λ_dB", (a + b) / 2, 24);
					ctx.textAlign = "left";
				}
				ctx.restore();
			}
			const mx = xAt(envelopeCenter(t, kin, st.x0));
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
			if (Math.abs(kin.vOverC) > .02) {
				ctx.fillStyle = "#e4e4e7";
				ctx.fillText("v_dB = c²/v  ·  no transport", 42, 14);
			}
			raf = requestAnimationFrame(paint);
		};
		raf = requestAnimationFrame(paint);
		return () => cancelAnimationFrame(raf);
	}, [mode]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("canvas", {
		ref,
		className: "block",
		"aria-label": `${mode} u(x)`
	});
}
function Slider({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Slider$1, {
		className: cn("relative flex w-full touch-none items-center select-none", className),
		...props,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderTrack, {
			className: "relative h-1.5 w-full grow overflow-hidden rounded-full bg-border",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderRange, { className: "absolute h-full bg-carrier" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SliderThumb, { className: "block size-4 rounded-full border border-border bg-fg shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40" })]
	});
}
function Switch({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
		className: cn("peer inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-border bg-surface-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/40 data-[state=checked]:bg-accent", className),
		...props,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SwitchThumb, { className: "pointer-events-none block size-3.5 translate-x-0.5 rounded-full bg-fg transition-transform data-[state=checked]:translate-x-[16px] data-[state=checked]:bg-accent-fg" })
	});
}
function ParamSlider({ label, symbol, value, min, max, step, unit, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block space-y-1.5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-baseline justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "text-xs text-muted",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-medium text-fg",
					children: symbol
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-2 text-subtle",
					children: label
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "font-mono text-xs tabular text-carrier",
				children: [formatNum(value, step < .05 ? 2 : 2), unit ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "ml-1 text-subtle",
					children: unit
				}) : null]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Slider, {
			min,
			max,
			step,
			value: [value],
			onValueChange: (v) => onChange(v[0] ?? value)
		})]
	});
}
function TransportBar() {
	const start = useLabStore((s) => s.start);
	const pause = useLabStore((s) => s.pause);
	const stop = useLabStore((s) => s.stop);
	const reset = useLabStore((s) => s.reset);
	const [playing, setPlaying] = (0, import_react.useState)(true);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setPlaying(simClock.playing), 120);
		return () => window.clearInterval(id);
	}, []);
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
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
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-wrap items-center gap-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				onClick: start,
				disabled: playing,
				"aria-label": "Start",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, {}), "Start"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				onClick: pause,
				disabled: !playing,
				"aria-label": "Pause",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pause, {}), "Pause"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				onClick: stop,
				"aria-label": "Stop",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Square, {}), "Stop"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "subtle",
				onClick: reset,
				"aria-label": "Reset",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, {}), "Reset"]
			})
		]
	});
}
function PresetRow() {
	const applyPreset = useLabStore((s) => s.applyPreset);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap gap-1.5",
		children: Object.keys(PRESETS).map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			title: PRESETS[id].hint,
			onClick: () => applyPreset(id),
			className: "h-8 rounded-sm border border-border bg-surface px-2.5 text-xs text-muted transition-colors hover:bg-surface-2 hover:text-fg",
			children: PRESETS[id].label
		}, id))
	});
}
function ParameterPanel() {
	const s = useLabStore();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs font-medium tracking-[0.14em] text-subtle uppercase",
						children: "Continuum"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamSlider, {
						label: "refractive index",
						symbol: "n",
						value: s.n,
						min: .4,
						max: 4,
						step: .05,
						onChange: (n) => s.setParams({ n })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamSlider, {
						label: "substrate flow / c",
						symbol: "V",
						value: s.uFlowOverC,
						min: -.7,
						max: .7,
						step: .01,
						unit: "c",
						onChange: (uFlowOverC) => s.setParams({ uFlowOverC })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs font-medium tracking-[0.14em] text-subtle uppercase",
						children: "Breather speed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamSlider, {
						label: "velocity / c",
						symbol: "v",
						value: s.vOverC,
						min: -.92,
						max: .92,
						step: .01,
						unit: "c",
						onChange: (vOverC) => s.setParams({ vOverC })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamSlider, {
						label: "internal parameter",
						symbol: "α",
						value: s.alpha,
						min: .15,
						max: .92,
						step: .01,
						onChange: (alpha) => s.setParams({ alpha })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParamSlider, {
						label: "integration",
						symbol: "rate",
						value: s.timeScale,
						min: .15,
						max: 5,
						step: .05,
						onChange: (timeScale) => s.setParams({ timeScale })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2.5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "text-xs font-medium tracking-[0.14em] text-subtle uppercase",
						children: "Display"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
						label: "Pendulum chain",
						checked: s.showPendula,
						onChange: (showPendula) => s.setParams({ showPendula })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
						label: "Size bars  ℓ, ℓ₀",
						checked: s.showSize,
						onChange: (showSize) => s.setParams({ showSize })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToggleRow, {
						label: "de Broglie wave",
						checked: s.showDebroglie,
						onChange: (showDebroglie) => s.setParams({ showDebroglie })
					})
				]
			})
		]
	});
}
function ToggleRow({ label, checked, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "flex items-center justify-between gap-3 text-sm text-muted",
		children: [label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
			checked,
			onCheckedChange: onChange
		})]
	});
}
function ObservablesPanel() {
	const params = useLabStore();
	const [tick, setTick] = (0, import_react.useState)(0);
	(0, import_react.useEffect)(() => {
		const id = window.setInterval(() => setTick((n) => n + 1), 80);
		return () => window.clearInterval(id);
	}, []);
	const kin = kinematics(params, params);
	const boosted = Math.abs(kin.vOverC) > .02;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-xs font-medium tracking-[0.14em] text-subtle uppercase",
				children: "Observables"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("dl", {
				className: "grid grid-cols-2 gap-x-3 gap-y-2 font-mono text-xs tabular",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "c",
						v: formatNum(kin.c),
						hint: "√(Θ/ρ) / n"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "ω",
						v: formatNum(kin.omega),
						hint: "μ₀ / √(ρ n)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "γ",
						v: formatNum(kin.gamma),
						hint: "Lorentz factor"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "t",
						v: formatNum(simClock.t, 2),
						hint: "lab time"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "ω_CARRIER",
						v: formatNum(kin.omegaCarrier),
						hint: "α γ ω  ~ E",
						accent: true
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "ω_CLOCK",
						v: formatNum(kin.omegaClock),
						hint: "α ω / γ"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "ℓ",
						v: formatNum(kin.ell),
						hint: "ℓ₀ / γ"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "ℓ₀",
						v: formatNum(kin.ell0),
						hint: "c / (ω η)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "k_dB",
						v: formatNum(kin.kDb),
						hint: "ω_C v / c²"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "λ_dB",
						v: formatNum(kin.lambdaDb),
						hint: "2π / k_dB — inter-surface distance"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "v_dB",
						v: Number.isFinite(kin.vPhase) ? formatNum(kin.vPhase) : "∞",
						hint: "c²/v — phase-front speed"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "E",
						v: formatNum(kin.E),
						hint: "γ E₀"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Obs, {
						k: "P",
						v: formatNum(kin.P),
						hint: "E v / c²"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs leading-relaxed text-muted",
				children: boosted ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Moving lump: size contracts by ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-fg",
						children: ["1/γ = ", formatNum(1 / kin.gamma)]
					}),
					". The white planes / vertical lines are equi-phase surfaces. Their spacing is exactly",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-fg",
						children: "λ_dB = 2π / k_dB"
					}),
					"; they travel at",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "text-fg",
						children: ["v_dB = c² / v = ", formatNum(kin.vPhase)]
					}),
					". That speed carries no energy, matter, or information — the lump itself moves at v, with energy E = γ E₀."
				] }) : Math.abs(kin.U) > .02 * kin.c ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "At rest in the substrate (v = 0) so γ = 1. Flow V only drags the envelope at lab speed V — no contraction, no desynchronization." }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: "Rest frame: ω_CARRIER = ω_CLOCK = α ω. No de Broglie modulation, no phase desynchronization. Raise v to see the locally Lorentz-invariant structure — follow on the left, lab flyby on the right." })
			})
		]
	});
}
function Obs({ k, v, hint, accent }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("dt", {
			className: "text-xs tracking-wide text-subtle",
			children: k
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("dd", {
			className: accent ? "truncate text-carrier" : "truncate text-fg",
			title: hint,
			children: v
		})]
	});
}
function EquationsPanel() {
	const params = useLabStore();
	const kin = kinematics(params, params);
	const labSpeed = kin.v + kin.U;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
			className: "text-xs font-medium tracking-[0.14em] text-subtle uppercase",
			children: "Equations"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-3 font-mono text-[11px] leading-relaxed text-fg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqBlock, {
					title: "breather ansatz",
					children: [
						"u(x, t) = 4 arctan[ η cos ψ / (α cosh χ) ]",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"ψ = α γ ω (t − v ξ / c²)",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"χ = γ η (ω / c) (ξ − v t)",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"ξ = x − V t ,\xA0 η = √(1 − α²)"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqBlock, {
					title: "de Broglie phase fronts",
					children: [
						"k_dB = ω_CARRIER v / c²",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"λ_dB = 2π / |k_dB| \xA0=\xA0 inter-surface distance",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"v_dB = c² / v \xA0=\xA0 phase-front speed",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-carrier",
							children: [
								"λ_dB = ",
								formatNum(kin.lambdaDb),
								" \xA0·\xA0 v_dB =",
								" ",
								Number.isFinite(kin.vPhase) ? formatNum(kin.vPhase) : "∞"
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-sans text-muted",
							children: "v_dB is not a transport velocity — no energy, matter, or information rides the fronts."
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(EqBlock, {
					title: "local Lorentz factor",
					children: [
						"γ(n, V, Ẋ) = [ 1 − n² (Ẋ − V)² / c₀² ]⁻½",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						"c = c₀ / n ,\xA0 Ẋ = v + V",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-carrier",
							children: [
								"γ = ",
								formatNum(kin.gamma),
								" \xA0·\xA0 c = ",
								formatNum(kin.c),
								" \xA0·\xA0 Ẋ =",
								" ",
								formatNum(labSpeed)
							]
						})
					]
				})
			]
		})]
	});
}
function EqBlock({ title, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-md border border-border bg-bg px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-1.5 font-sans text-xs tracking-[0.12em] text-subtle uppercase",
			children: title
		}), children]
	});
}
function AuthSlot() {
	const { user, isPending } = useCurrentUserState();
	if (isPending) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-20 animate-pulse rounded-sm bg-surface-2" });
	return user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserButton, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedOut, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
		to: "/login",
		className: "text-xs text-muted underline-offset-4 hover:text-fg hover:underline",
		children: "Sign in"
	}) });
}
function SimTicker() {
	(0, import_react.useEffect)(() => {
		let id = 0;
		let last = performance.now();
		const loop = (now) => {
			const dt = Math.min(.05, (now - last) / 1e3);
			last = now;
			stepClock(dt, useLabStore.getState().timeScale);
			id = requestAnimationFrame(loop);
		};
		id = requestAnimationFrame(loop);
		return () => cancelAnimationFrame(id);
	}, []);
	return null;
}
function FrameLabel({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "pointer-events-none absolute top-2 left-2 z-10 rounded-sm bg-bg/75 px-2 py-1 font-mono text-[10px] tracking-[0.16em] text-carrier uppercase",
		children
	});
}
function PhaseFrontNote() {
	const params = useLabStore();
	const kin = kinematics(params, params);
	if (Math.abs(kin.vOverC) < .02) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "shrink-0 border-t border-border bg-surface px-3 py-1.5 font-mono text-[11px] leading-snug text-carrier",
		children: [
			"Δx = λ_dB = 2π/k_dB = ",
			formatNum(kin.lambdaDb),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mx-2 text-subtle",
				children: "·"
			}),
			"v_dB = c²/v = ",
			formatNum(kin.vPhase),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-2 text-muted",
				children: "phase fronts only — no energy, matter, or information"
			})
		]
	});
}
function LabApp() {
	const [mounted, setMounted] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => setMounted(true), []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex h-dvh min-h-0 flex-col overflow-hidden bg-bg text-fg",
		children: [
			mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SimTicker, {}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 sm:px-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "font-mono text-xs tracking-[0.2em] text-subtle uppercase",
						children: [
							"v",
							APP_VERSION,
							" · ",
							PAPER_DATE
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "font-display text-xl font-medium tracking-tight",
						children: "Breather Lab"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TransportBar, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "hidden h-6 w-px bg-border sm:block" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthSlot, {})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex min-h-0 flex-1 flex-col overflow-hidden xl:flex-row",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "flex min-h-0 min-w-0 flex-1 flex-col",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid min-h-0 flex-1 grid-cols-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative min-h-0 border-r border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameLabel, { children: "Follow · 3D" }), mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreatherCanvas, { mode: "follow" })
								}) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative min-h-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameLabel, { children: "Lab flyby · 3D" }), mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreatherCanvas, { mode: "lab" })
								}) : null]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PhaseFrontNote, {}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "grid h-44 shrink-0 grid-cols-2 border-t border-border sm:h-52",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-full overflow-hidden border-r border-border",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameLabel, { children: "Follow · u(x)" }), mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UxPlot, { mode: "follow" })
								}) : null]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-full overflow-hidden",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FrameLabel, { children: "Lab · u(x)" }), mounted ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "absolute inset-0",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UxPlot, { mode: "lab" })
								}) : null]
							})]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
					className: "max-h-[38vh] w-full shrink-0 overflow-y-auto border-t border-border bg-surface xl:max-h-none xl:h-full xl:w-80 xl:border-t-0 xl:border-l",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-6 p-4 sm:p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-xs font-medium tracking-[0.14em] text-subtle uppercase",
									children: "Presets"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PresetRow, {})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ParameterPanel, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(EquationsPanel, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ObservablesPanel, {}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Notes, {})
						]
					})
				})]
			})
		]
	});
}
function Notes() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
		className: "rounded-lg border border-border bg-bg p-3",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
			className: "cursor-pointer text-xs font-medium tracking-[0.12em] text-subtle uppercase",
			children: "From the 14 Aug paper"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-3 space-y-2 text-xs leading-relaxed text-muted",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "u = 4 arctan[ η cos(α γ ω (t − v ξ / c²)) / (α cosh(γ η (ω/c) (ξ − v t))) ], ξ = x − V t. The Lorentz factor of the lump is γ = [1 − n² (Ẋ − V)² / c₀²]⁻½ with c = c₀/n and lab speed Ẋ = v + V." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: "Drag v in the sidebar. Left column follows the envelope. Right column is the laboratory flyby of the same v. The lump wraps at the lab window edges." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SignedIn, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-subtle",
					children: "Signed in — presets and the lab are shared, not personal."
				}) })
			]
		})]
	});
}
function LabPage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LabApp, {});
}
//#endregion
export { LabPage as component };
