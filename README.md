# GreenXAuto Model 3 R3 | 2017–2023 visual draft

Use on a staging copy of the existing GreenXAuto 3D lab. Back up and replace garage3d.html and js/gx3d-model.js. Retain all other deployed files. Hard refresh and choose the Tesla Model 3. Restore both backups to roll back. The included page is based on the FiveView lab. If you have since edited the page, just replace the model JS and set its script query to ?v=fit-r3 instead. No checkout or 2D changes.

The optional tools/export-gx3d-model.cjs regenerates the standalone GLB with Node. Run node tools/export-gx3d-model.cjs tesla-model3-2017-2023-v1 in the project root. The browser reads its geometry directly from JS. Ten material groups, Y up, nose along negative X, in meters. Projected UVs are provisional.

The body, canopy, glass, panel lines, lamps and bumper surfaces follow manually measured sections from Tesla Model 3 Five-View Blueprint.png. R2 wheels were rescaled. The diagram's axle spacing is retained at about 2.925 m. The interpolated shell is for illustration only. It has opaque windows, no interior and some intersecting surface patches. No external car model or drawing texture is included. Commercial rights have not been established.

Software renders were aligned to the drawing using independent scales on each axis for each view. The masks use filled drawing outlines and rendered alpha, after three pixels of closing on the 1370-wide sheet. Intersection divided by union measures silhouette only. These are training references, not an independent test of physical shape. R3 left, right, top, front, rear scores were 97.96%, 97.85%, 98.73%, 96.27%, 95.89%. R2 scored 93.36%, 92.67%, 98.04%, 94.22%, 94.86%.

Checked the GLB buffers and normals, all five locked views and two oblique views in the software rasterizer, and the nine unchanged generic vehicles. Live deployment and hardware WebGL remain untested.
