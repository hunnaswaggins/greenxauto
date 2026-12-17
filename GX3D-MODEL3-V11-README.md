# GreenXAuto Model 3 V11 — surface and detailing update

Apply over V10 (or a compatible V6–V10 installation). Extract this ZIP to the existing repository root, retaining directories. Commit and deploy with your existing Cloudflare configuration. Hard-refresh /garage3d.html and select Tesla Model 3 (2017–2023). No checkout, D1, catalog, or 2D changes. The existing model ID and five projection coordinate systems are unchanged; old artwork may need slight repositioning.

## What changed
- Sculpted hood, side door profiles, fender shoulders and bumper recesses.
- Layered headlamp optics, continuous corner-wrap rear lamp housings, trunk detailing and lower grilles.
- Shaped mirror shells with distinct rear glass surfaces, flush handles, detailed wheels, brake calipers and lug nuts.
- Refined cabin, rear glass taper, pillars, roof and trim.
- Tesla-only reflective studio shading and increased resolution in the CPU fallback; all other vehicle geometry is unchanged. Existing WebGL renderer is untouched.

Original editable generator: js/gx3d-model.js. Regenerate GLB with `node tools/export-gx3d-model.cjs tesla-model3-2017-2023-v1`. The standalone GLB uses the same mesh as the site, with ten separated materials and provisional UVs (not a seamless print-wrap atlas).

## Validation and limits
All six camera views and green paint plus projected text rendered locally using the recovered V6 editor, latest recovered software fallback, and an empty test catalog. Geometry positions, normals and UVs finite; normal lengths checked; nine other vehicles' geometry and metadata hash-identical to V10. Actual WebGL hardware, live deployment, mobile performance, full catalog, save/load/export UI and checkout not tested. Model is still an illustrative approximation, not a scan, no quantified 90% accuracy, and not an exact-fit wrap template. Reference rights not independently verified; no reference pixels, OEM mesh or logo shipped.
