# GreenXAuto R16.1

Merge this mobile patch into the R16 **source root**, alongside your existing garage.html. Keep all subfolders intact. Rebuild with `node tools/build.cjs` and publish the Worker with the updated assets. The build also updates the private order model list. This patch has no database changes.

## Mobile access

Phones, tablets, touch-first devices without hover and browser windows up to 767 CSS pixels wide use Classic 2D. The other desktop layout starts in 3D and retains the 2D link. Orientation changes keep the open editor and its draft. The mode is picked on page load.

Both /garage.html and /garage3d.html forward mobile visits to /garage2d.html. The build inlines js/builder-mode.js before startup. Classic uses a matching nameplate or its 2D body style when available. Existing 3D orders can still be reviewed, downloaded and checked out on mobile. Editing 3D layers requires the desktop editor. The saved designs for the two editors remain separate.

After the build, run `node tools/check-mobile.cjs` to check the published entry points. Test a product page, an item in the cart and a direct builder link on a phone before publishing.

## New dedicated models

Use Find your car or open the corresponding /garage.html?vehicle= link below. The first view remains the generic sedan when no vehicle is specified. Each new body is generated from a small profile when selected. The website does not need the separate GLB exports.

| Model | Year and version | Link parameter |
|---|---|---|
| Ford F-150 | 2023 Lariat SuperCrew 4×4, 5.5 ft bed | f150 |
| Chevrolet Silverado 1500 | 2023 RST Crew Cab 4×4, short bed | silverado |
| Ford Mustang | 2024 GT Fastback | mustang |
| Dodge Challenger | 2023 R/T | challenger |
| Jeep Wrangler | 2023 Rubicon, two doors, hardtop | wrangler |
| Honda Civic | 2023 Sport Sedan | civic |
| Toyota Camry | 2023 SE | camry |
| Chevrolet Corvette | 2023 Stingray Coupe | corvette |

Each is an original, badge-free visualization. The length, wheelbase and height use nominal reference measurements. Panel lines, surfaces, overhang split, seating and trim are approximations. Check print boundaries and measurements on the real vehicle. Vents, glass, trim and the spare mask artwork. Engine graphics start over the hood, including the front luggage lid on the mid-engine Corvette.

The profiles live in tools/road-cars.cjs. The build inserts tools/coachwork.js and tools/forged.js into the geometry library. Keep the R15 js/gx3d-model.js source file. Only the build writes the browser version in dist.

## Studio and cart

Click a design to add it to the current view. In free orbit the closest of the five views opens for editing. Dropping on a paintable surface uses that spot. Engine graphics always start centered on the hood. Drag, rotate, flip or choose another panel immediately. Reset to hood center restores the starting position. The catalog print size and price stay the same.

Choose a design and use Add to cart above Layers, below the car or in the mobile toolbar. Update cart replaces the current 3D build. Each action sends all visible layers and five previews together.

Visualize in 3D opens the design attached to your cart. Edit in 3D selects the matching placement and camera. A catalog item’s View in 3D previews one copy. Extra quantities remain in the cart. Use My cart in the editor to place more graphics.

For a Classic 2D order, the 3D preview uses the closest available vehicle and maps the five views to the body. Review positions and lettering before saving. Engine graphics keep their original print size. If there are unsent changes, Open newer draft in 3D previews those instead. Your existing cart stays unchanged until you confirm replacing the 2D build. The Classic editor and separate 2D draft remain available. Legacy artwork and builds over 60 layers may require Classic 2D.

When updating Classic templates, keep data/classic-frames.json aligned with the original rendered silhouettes. Each array gives the left, top, width and height in the Classic 1000 by 600 canvas, followed by inches per pixel.

The 3D studio starts with a generic sedan seen from above. Resume draft loads the previous car and its artwork. Direct vehicle links and cart edits request the specific car they need. Double-click lettering on the body or in Layers to edit it. On touch screens, double-tap it or select Edit lettering. To recover a misplaced decal, select the row in Layers and choose Center on panel. Fixed engine decals have Reset to hood center.

Choose Find your car for the 520-entry directory. Search by make or model and choose Original or Highland under Tesla Model 3. Use Sub-models to switch generations later. The Generic Body Styles button opens only the 11 body styles. Add future variants in data/vehicle-variants.json and rebuild the site.

On desktop, the storefront opens the 3D studio at /garage.html. Existing /garage3d.html links retain their query and redirect there. Use 2D opens /garage2d.html. Each editor stores a separate draft in the browser. The cart accepts one editable build at a time, plus individual designs.

## Try the site locally

Extract the ZIP into a new folder. Use Node.js 24 for the included tools. No package installation is needed.

On Windows, run Preview-Windows.cmd. On other systems run `node tools/preview.mjs` from the extracted folder. The preview builds the site and serves it at [the local studio](http://127.0.0.1:8123/garage.html). Keep the terminal open. Press Ctrl+C to stop it.

Start at the catalog, add a design to the cart and use Visualize to place that item. The same decal in the cart and on the car counts once. A second placement counts as a second item. Choose an angle to edit. Drag empty space to rotate. Add to cart captures every angle. Click a preview for a larger view. Edit build returns to the matching studio.

If you have a newer draft, update the cart before submitting. Discarding the newer draft returns you to the attached copy. Removing the build leaves individual catalog selections and the editor draft in place. Download the editable file for a backup. Open 3D orders with Files → Import JSON.

The local server has no order endpoint. The separate Offline HTML is a single-file demo of the 3D editor and local cart. Use the full site to switch between 2D and 3D.

## Update the existing Cloudflare project

1. Keep a backup of the deployed version. Merge this source into a staging copy. Preserve any newer products or site-specific changes, the actual Wrangler configuration, database bindings and secrets. The example is supplied under a different filename so it cannot overwrite the working configuration.
2. Run `node tools/build.cjs`. It replaces dist, generates the browser catalog, writes 24 vehicle files loaded on demand and generates both server modules. Run `node tools/check-models.cjs` to verify the directory and compare every on-demand shape with its source geometry. Use `node tools/check-commerce.mjs` to exercise both kinds of order and mocked Stripe sessions against in-memory SQLite.
3. Serve only dist as public assets. Use server/worker.mjs as the Worker and deploy it with the new assets in the same release. Keep the ASSETS and ORDERS bindings, the API routing and the existing ADMIN_TOKEN. A static-only deployment supports the cart but cannot accept orders. Do not publish the project root or server files as static content.
4. Existing installations with orders, order_rate, stripe_checkouts and order_receipts need no schema change. For a fresh staging install, adapt wrangler.example.jsonc, bind a staging D1 database as ORDERS, apply server/schema.sql, server/stripe-migration.sql and server/receipt-migration.sql in order, and configure ADMIN_TOKEN as a secret of at least 32 characters. Leave credentials out of source control.
5. Check /api/orders/status for ready, receiptReady and build3d. Test a free preview and download its five views. Verify a Classic 2D build as well. For paid flow testing use only Stripe sandbox credentials and the existing webhook setup. Check stripeReady before testing. The Worker requires a test secret and webhook secret. No live payment support was enabled. Test email delivery remains restricted by the existing mail configuration.
6. Run the hosted editor on a phone and desktop. Check vehicle loading, the cart, browser back, export and order receipts before moving from staging to production.

## Scope

The directory has 520 named entries. Fourteen dedicated versions and eleven generic bodies provide 25 selectable models. Other nameplates use a labeled body reference. The 3D and 2D placement coordinates differ, so layers stay in their original editor. Hidden trailer or tractor layers stay in the local draft and are excluded from the order. Check real dimensions and fit before printing. Custom art and lettering are digital previews. The six existing fixed-size hood designs use catalog pricing. The remaining catalog includes free examples.

No subscriptions or access restrictions are active. For a future standalone version, allow free Classic 2D and use server-side plan checks for 3D access and assets. Hiding a button alone would leave public files accessible.

