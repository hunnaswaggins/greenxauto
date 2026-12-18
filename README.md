# GreenXAuto 3D lab | 2017–2023 Model 3 profile study R2

Staging patch for the existing FiveView R1 lab. Back up and replace garage3d.html and js/gx3d-model.js at the same paths. Keep your existing CSS, catalog, renderer and editor scripts. Hard refresh and select Tesla Model 3. The query string now requests profile-r2. Restore both backups to roll back. No 2D or checkout files are included.

The optional exporter runs with Node from the project root using node tools/export-gx3d-model.cjs tesla-model3-2017-2023-v1. The website loads the JS mesh directly. The GLB uses meters with Y up and the nose facing negative X. UVs are for projection previews only.

Original FiveView R1 lower shell revised with a newly drawn canopy, glass, wheels and trim. No third-party car mesh, drawing or texture embedded. The model is illustrative and has no commercial rights clearance or measured fitment guarantee. Some trim intersections, seams and fascia details remain approximate. Verified with the local software renderer only.

Visual references
https://drawcarz.com/how-to-draw-a-tesla-model-3/
https://www.drawingforall.net/how-to-draw-a-tesla-model-3/
https://www.tesla.com/ownersmanual/2017_2023_model3/en_us/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html
