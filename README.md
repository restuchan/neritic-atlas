# Neritic — Marine Biodiversity Atlas

Neritic is an independent, bilingual marine atlas. Explore an interactive globe, browse curated species, compare field notes and learn about marine ecosystems. Indonesia is a featured collection within the global atlas.

## Local development

Node.js 20 or newer is required. The project has no third-party runtime dependencies.

~~~sh
npm run dev
npm run build
npm run preview
npm test
~~~

The development server runs at http://127.0.0.1:4173. Production files are written to `dist/`. Vercel uses the build settings in `vercel.json`.

## Explore the platform

- **Ocean Explorer** — rotate and zoom the globe, select a featured region, or open its regional brief.
- **Species Atlas** — search and filter eight curated organisms, open species notes and compare two entries.
- **Specimen viewer** — rotate and zoom original procedural coral illustrations. Other organisms use schematic illustrations.
- **Regions** — explore five study windows, including Raja Ampat and Wakatobi. View attributed OBIS samples or request a fresh sample.
- **Learn** — read field lessons, explore habitat relationships, take a short quiz and browse the glossary.
- **Languages** — English is the default. Indonesian can be selected and remembered on the device. No account is required.

## Data and methods

The globe uses Natural Earth 1:110m land polygons, distributed in the public domain. The globe's markers identify editorial region centers. Study windows are broad bounding boxes and do not represent legal or protected-area boundaries.

Regional samples are drawn from the OBIS occurrence API. Records are rounded to one decimal degree for display, deduplicated by species and limited to a small set with CC BY 4.0 or CC0 licenses. Each entry links to its OBIS dataset, record and license. A sample is not a measure of total biodiversity or a representative survey. Live refresh depends on the availability of the external service. Bundled samples are available without a live OBIS request.

To refresh the bundled samples from the project root on Windows, run `powershell -NoProfile -File scripts/refresh-obis.ps1`. The script writes `src/data/obis-samples.json`.

Scientific descriptions link to NOAA Fisheries, UNESCO, the Florida Museum, FishBase, WWF and Galápagos Conservancy. Illustrations are interpretive and are unsuitable for identification or measurement.

## Structure

~~~text
src/
  app.js                Navigation and interaction
  views.js              Page content
  i18n.js               English and Indonesian interface text
  globe.js              Globe rendering and interaction
  coral.js, viewer.js   Procedural coral viewer
  art.js                Original schematic illustrations
  learning.js           Lessons, ecosystem notes and quiz
  data/                 Curated content and attributed data
scripts/
  build.mjs, serve.mjs  Static build and local server
  refresh-obis.ps1      Refresh attributed OBIS samples
~~~

## Project roadmap

The initial platform covers the navigation, globe, catalog, regional samples, specimen viewer and learning experience. Future work can expand the curated collection, add more detailed anatomy annotations and build environmental time series from documented datasets. Community accounts are outside the current scope.

## License

The application is available under the [MIT License](LICENSE). Third-party data retains its respective license. See [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) and the linked OBIS datasets for attribution.
