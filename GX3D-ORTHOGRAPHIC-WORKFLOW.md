# GreenXAuto — orthographic vehicle workflow (experimental)

## Install
Apply over the V6 update. Upload the extracted files at the repository root. Do not replace Wrangler configuration, catalog, checkout or database files. Open garage3d.html, hard refresh, and choose Tesla Model 3 (2017–2023). Existing model ID remains the same.

## Input standard for the next vehicle
- Supply left, right, front, rear and overhead orthographic views of the same generation and trim, preferably 1600 px or more per angle, with no perspective distortion. A single side can be mirrored if symmetric.
- Use reference images you own or have permission to use for modeling. Keep any source attribution and license documentation. Do not ship reference images or OEM CAD. No badges, logos or OEM textures in the mesh.
- Supply length, width without mirrors, height, wheelbase and ideally track/tire dimensions in consistent units.
- Align common ground, centerline, axle centers and body extents. Check mismatches between drawings before fitting.
- Record silhouette stations, hood/deck, shoulder, rocker, roof cross sections, window boundaries, light and trim landmarks. Fit a surface using all orthographic views. Curvature hidden between views must be inferred; add oblique photos or actual measurements if accuracy matters.
- Project and integrate trim details into the actual mesh. Keep paint, glass, wheels and lights separated; no logos. Preserve model IDs and world-space decal projection.
- Inspect actual front, rear, side, overhead and orbit renders. Compare reference landmarks and fit, then test paint, decals, saved builds and exports before publishing.
- Store editable source, GLB, metadata, dimensions, reference provenance and validation results. A rights review is required before commercial licensing or distribution.

## This first experiment
The supplied screenshot contains four orthographic angles, not five; the opposite side is mirrored. The view coordinates were manually interpreted, not extracted as OEM CAD. The fitted surface is an original approximation and still has visible limitations in bumper curvature, body reflections, and detail definition. This is not an automatic arbitrary-five-view reconstruction tool, scan-grade asset or print-fitment guide. The 2D editor is not changed.

The nine generic models are byte-equivalent at mesh-data level to V6. The Model 3 uses a new station-driven mesh path; the optional V6 GLB import path is retained. The source image is not packaged.
