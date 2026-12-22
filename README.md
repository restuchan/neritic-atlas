# Neritic — Marine Biodiversity Atlas

Neritic is an independent, bilingual marine atlas. Explore an interactive globe, browse curated species, compare field notes and learn about marine ecosystems. Indonesia is a featured collection within the global atlas.

The production atlas is available at [neritic.vercel.app](https://neritic.vercel.app/).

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
- **Species Atlas** — search and filter 16 curated organisms by group and habitat, open species notes, discover related entries and compare two species. The field collection includes original schematic illustrations.
- **3D Biology Museum** — rotate and zoom original procedural illustrations for all 16 species. Compare two specimens, choose camera views and play movement where appropriate. Species pages include bilingual anatomy guides and coral colony diagrams. Models are interpretive and displayed at normalized sizes.
- **Interactive Biology Lab** — adjust a conceptual heat-exposure exercise, explore feeding links, answer habitat questions and practice reading rounded OBIS coordinates. The heat exercise does not calculate NOAA Degree Heating Weeks or predict bleaching.
- **Regions** — explore 20 study windows, including six in Indonesia. Locate attributed OBIS samples on a coordinate map or request a fresh sample. Sample availability varies by region. Sanganeb has no bundled reusable samples.
- **Learn** — read six sourced field lessons, track completed lessons, explore habitats, take a scored quiz and browse the glossary.
- **Ocean insights** — compare NOAA Coral Reef Watch regional virtual stations over 12 or 24 months. Select a measure, inspect monthly tables and download the displayed series as CSV.
- **Field notebook** — bookmark species, write notes and export the collection as Markdown. Notes and lesson progress stay in the current browser.
- **Languages** — English is the default. Indonesian can be selected and remembered on the device. No account is required.

## Data and methods

The globe uses Natural Earth 1:110m land polygons, distributed in the public domain. The globe's markers identify editorial region centers. Study windows are broad bounding boxes and do not represent legal or protected-area boundaries.

Regional samples are drawn from the OBIS occurrence API. Records are rounded to one decimal degree for display, deduplicated by species and limited to a small set with CC BY 4.0 or CC0 licenses. Each entry links to its OBIS dataset, record and license. The regional map groups records sharing rounded coordinates. A sample is not a measure of total biodiversity or a representative survey. Live refresh depends on the availability of the external service. Bundled samples are available without a live OBIS request.

To refresh the bundled samples from the project root on Windows, run `powershell -NoProfile -File scripts/refresh-obis.ps1`. The script writes `src/data/obis-samples.json`. To refresh one or more regions while preserving the others, run `./scripts/refresh-obis.ps1 -RegionIds banda-islands,malpelo`.

Ocean insights uses NOAA Coral Reef Watch 5 km Regional Virtual Station files for West Papua, South East Sulawesi, Central GBR and Northwestern Cuba. The bundled series ends on 8 May 2026. Monthly temperature is the mean of daily SST values at the regional 90th-percentile HotSpot. Monthly heat stress is the maximum daily Degree Heating Weeks value. The current month may be partial. Stations cover broad regions and cannot establish conditions at an individual reef. Comparisons align calendar months and leave gaps for missing observations. See the [NOAA station description](https://coralreefwatch.noaa.gov/product/vs/description.php) and the source link for each station in the app.

Run `powershell -NoProfile -File scripts/refresh-noaa.ps1` to refresh the series. An optional `-ThroughDate YYYY-MM-DD` limits the last included day.

Scientific descriptions link to NOAA Fisheries, UNESCO, the Florida Museum, FishBase, WWF and Galápagos Conservancy. Illustrations are interpretive and are unsuitable for identification or measurement.

## Structure

~~~text
src/
  app.js                Navigation and interaction
  views.js              Page content
  i18n.js               English and Indonesian interface text
  globe.js              Globe rendering and interaction
  coral.js, viewer.js   WebGL rendering and specimen controls
  marine-models.js      Procedural marine specimen meshes
  museum.js             Museum comparison and anatomy guides
  lab.js                Conceptual ecology exercises and field records
  art.js                Original schematic illustrations
  field-art.js          Additional species illustrations
  learning.js           Lessons, ecosystem notes and quiz
  learning-state.js     Lesson and quiz progress
  insights.js, series.js Regional NOAA charts, tables and CSV
  record-map.js         Regional occurrence maps
  notebook.js, notebook-state.js Field notes and Markdown export
  specimen-guide.js     Interactive coral morphology diagrams
  data/                 Curated content and attributed data
scripts/
  build.mjs, serve.mjs  Static build and local server
  refresh-obis.ps1      Refresh attributed OBIS samples
  refresh-noaa.ps1      Refresh NOAA monthly series
~~~

## Project roadmap

Future work can expand the curated collection, add artist-authored anatomical assets and incorporate additional documented environmental datasets. Community accounts are outside the current scope. Browser storage can be cleared by the device owner or browser, so export important notebook entries.

## License

The application is available under the [MIT License](LICENSE). Third-party data retains its respective license. See [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) and the linked OBIS datasets for attribution.
