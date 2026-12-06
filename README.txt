GREENXAUTO — LAUNCH PACKAGE / SIMULATED BUILD V2
=================================

DEPLOY
Upload the contents of this package to the root of the GreenXAuto GitHub repository, keeping all folders intact. Do not upload the ZIP itself. If you have not created the repository, create a private repository named greenxauto first. In Cloudflare Workers & Pages, connect the repository and select main as the production branch.

Build command:
node tools/build.cjs

Deploy command:
npx wrangler deploy

The included wrangler.jsonc config sets the Worker name to greenxauto, the compatibility date, public dist directory and workers.dev route. Keep the Worker name identical in the Cloudflare dashboard. Use the free Workers plan. Enable the workers.dev address after deployment if needed. The build script creates a clean dist folder containing only approved website files and catalog assets. Do not deploy the whole repository root.

LOCAL USE
Extract the archive and open garage.html in a browser. For a complete generated catalog, run node tools/build.cjs and serve dist using a local static server (for instance, python -m http.server --directory dist 8000). A separate single-file demo is also available in the chat. The demo embeds assets and is not the production package.

ADDING DESIGNS IN BULK
The existing 20 category directories are under decals/<collection>/<category>/. Keep example.svg in every category. Drop new PNG, SVG, WebP or JPG files into the appropriate folder. During every Cloudflare build, tools/build.cjs discovers these files automatically. Use transparent PNG, WebP or SVG for clean overlays. Use unique, descriptive filenames within each category. No code changes are necessary for new art within existing categories.

Optional per-design metadata: for hood-engine-v8.png add hood-engine-v8.json in the same directory, containing for example:
{"name":"V8 Engine Window","estimatedValue":99,"tintable":false,"preferredView":"top"}
Estimated values are provisional physical decal prices only, not real charges. The digital mockup is always $0. Without metadata, designs are free previews and are not recolored. Only recolorable monochrome graphics should have tintable=true. An SVG should be self-contained, with no external dependencies. New category definitions can be added in js/catalog.js with unique IDs and asset paths.

All existing examples are $0. The QR is a decorative illustration, not a functional QR code. Names and logos are illustrative, not custom lettering editors. There is no payment, actual order transmission, or shipment. Customers can download a PNG of the current view and/or a JSON build containing all view layouts. Uploaded decal art stays in the browser unless the user exports the build themselves. Browser saves are local to the browser/device; use JSON export for portable saves. The eight supplied vehicle types use four angles (left, right, rear, overhead); overhead is rotated to fit the existing landscape canvas. Paint tinting approximates white body pixels; bright trim can tint as well. All vehicles are generic 2D mockups; dimensions, perspective and body-panel fitment are not guaranteed.

V1 saves with no front/photo decals can be imported (Side becomes Left, Sports car becomes 2-door sedan); recheck positioning on the new templates. V1 builds containing front/photo decals must be opened in V1. The existing garage.html URL remains valid.
