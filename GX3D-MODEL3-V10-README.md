# GreenXAuto Model 3 V10 — independent surface rebuild

Extract into existing repository root, retaining folders; overwrite only matching files. Commit and deploy using existing Cloudflare build. Hard refresh garage3d.html and select Tesla Model 3 (2017–2023). V10 replaces the Model 3 generator, not the editor or other models. No changes to checkout or 2D. Existing model ID, dimensions and projections retained; saved decals may need repositioning.

New dedicated hood/deck, side and bumper surfaces with shared boundaries, independently constructed cabin, material-integrated glass and roof rails, wraparound headlamps, wheel arches and surface-following details. Source in js/gx3d-model.js; regenerate GLB with node tools/export-gx3d-model.cjs tesla-model3-2017-2023-v1.

Verified all six camera views using recovered editor in local software rendering, nine generic geometry hashes unchanged, finite geometry and matching GLB export. 137,538 triangles, nine material groups. No live or hardware GPU, mobile, production catalog or checkout testing. Still an approximation: no verified 90% accuracy, actual fitment, seamless UV atlas, or commercial reference-rights clearance. Reference images not shipped.
