# Breather Lab v1.0.0

Interactive WebGL lab (v1.0.0, 18 August 2026) for the 1+1D sine-Gordon breather of

> Fulceri, *From 1D Sine–Gordon Energy Lumps to Geodesic Propagation
> in an Effective Metric Induced by Substrate Inhomogeneity and Flow*,
> v1.0, 14 August 2026.

## What it shows

- Dual view: **Follow** (comoving with the lump) and **Lab flyby** (fixed string)
- 3D pendulum chain + 2D \(u(x)\) with the same spatial scale
- Continuous \(v\), substrate flow \(V\), refractive index \(n\), and \(\alpha\)
- Lorentz factor \(\gamma(n,V,\dot X)\), contracted size \(\ell=\ell_0/\gamma\)
- Equi-phase slices at \(\lambda_{\mathrm{dB}}=2\pi/|k_{\mathrm{dB}}|\), fronts at \(v_{\mathrm{dB}}=c^2/v\) (no transport)
- Lab window wrap: the lump re-enters at \(x_{\min}\) when it hits \(x_{\max}\)

## Run

```sh
npm run dev
```

Preview on port 8080.
