# GreenXAuto Model 3 V9 — surface and trim refinement

Install over V8 or V7 by extracting to the existing repository root, preserving paths. Retains existing model ID, dimensions, projections, and all nine generic meshes. The site renders the procedural JS; the GLB is a matching standalone asset. No changes to production 2D or commerce, Wrangler, or build configuration. Hard-refresh /garage3d.html after deploy.

## Changes
- Continuous diagonal-projected swept headlamp assemblies, revised body shoulder cross section, tapered front and rear face curvature and valances.
- Defined roof rails/A and rear pillars, adjusted glass boundaries, revised mirror housings, door seams and reflectors.
- Dominant-axis provisional GLB UVs and independent paint/glass/trim/rubber/alloy/light materials. World-space decals still use the existing five projection maps.

## Verified
Local software-rendered editor harness: six camera modes, body paint and lettering projected on the surface in orbit. Nine generic meshes match V8 hashes. GLB loaded successfully with 9 materials and 154,800 triangles; all vertex, normal and UV arrays finite. Actual render previews supplied separately.

## Limits
No live deployment, hardware GPU, mobile or saved build/export regression tests in this revision. Local harness used recovered editor files without production catalog. Still stylized, especially rear light shapes, bumper curvature, windshield boundaries and panel seam rendering. No verified 90% accuracy, no exact fitment, no seamless print-wrap UVs. Rights review before commercialization or asset distribution; reference source is not included. Use earlier model ID for save compatibility, but surface positions can change with revisions.
