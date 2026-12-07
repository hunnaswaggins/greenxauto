GREENXAUTO — VEHICLE LIBRARY UPDATE

Upload the contents of the ZIP to the existing greenxauto GitHub repository root. Preserve folders. Do not delete existing files. Cloudflare build remains node tools/build.cjs.

520 curated vehicle nameplates across 52 makes. This is a coverage-oriented directory, not a verified sales/registration ranking. The original 8 generic templates remain. Model 3 2017–2023 and 2024+ refresh have original simplified, debadged illustrations. Their dimensions are based on Tesla owner manuals (184.8 / 185.8 in length, 72.8 in body width). All artwork and dimensions are estimates; trim/market variation is not represented. No affiliation with vehicle manufacturers.

HOW TO ADD A DEDICATED GENERATION
1. Make a directory vehicles/<make-slug>/<model-slug>/<generation-slug>/.
2. Add left.png, right.png, front.png, rear.png, top.png and matching -mask.png for each. Use 1600 x 1600 transparent PNGs, centered in the same frame as the existing assets. Top is vertical, nose up (rotated by the editor). Masks must contain opaque white only where decals are allowed, with transparent surroundings and wheels.
3. Copy a Model 3 vehicle.json as a starting point. Set id equal to the nested directory path after vehicles/, make and model to the directory entry's display names, generation to a label, yearStart/yearEnd to the supported years (null end means open-ended), body to one of the existing eight generic IDs, lengthIn and widthIn to representative body measurements. spanPx records the silhouette length or width in the 900-pixel render frame, not the raw 1600-pixel image: multiply the measured source silhouette span by 900/1600. For top use raw vertical span; front/rear use horizontal body span; side views use horizontal length.
4. The build automatically discovers complete dedicated generations and copies their assets into dist. New make/model entries are automatically added to the generated lookup, even if they are not in data/vehicle-library.json. For generic-only entries, add records in data/vehicle-library.json with unique id (make/model slugs), make, model and body.
5. Test all five views, paint recolor, placement, masks, sizing, checkout and saved builds before release. Existing saved builds preserve the actual template they were made with rather than switching geometry silently.

Sources for Tesla reference dimensions:
https://www.tesla.com/ownersmanual/2017_2023_model3/en_us/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html
https://www.tesla.com/ownersmanual/model3/en_us/GUID-56562137-FC31-4110-A13C-9A9FC6657BF0.html
