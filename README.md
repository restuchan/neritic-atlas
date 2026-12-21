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
- **Species Atlas** — search and filter eight curated organisms, open species notes and compare two entries.
- **Specimen viewer** — rotate and zoom original procedural coral illustrations. Interactive colony guides explain selected features using separate, simplified diagrams. Other organisms use schematic illustrations.
- **Regions** — explore five study windows, including Raja Ampat and Wakatobi. View attributed OBIS samples or request a fresh sample.
- **Learn** — read field lessons, explore habitat relationships, take a short quiz and browse the glossary.
- **Ocean insights** — compare 24 months of NOAA Coral Reef Watch regional virtual-station data, with selectable measures and an accessible data table.
- **Languages** — English is the default. Indonesian can be selected and remembered on the device. No account is required.

## Data and methods

The globe uses Natural Earth 1:110m land polygons, distributed in the public domain. The globe's markers identify editorial region centers. Study windows are broad bounding boxes and do not represent legal or protected-area boundaries.

Regional samples are drawn from the OBIS occurrence API. Records are rounded to one decimal degree for display, deduplicated by species and limited to a small set with CC BY 4.0 or CC0 licenses. Each entry links to its OBIS dataset, record and license. A sample is not a measure of total biodiversity or a representative survey. Live refresh depends on the availability of the external service. Bundled samples are available without a live OBIS request.

To refresh the bundled samples from the project root on Windows, run `powershell -NoProfile -File scripts/refresh-obis.ps1`. The script writes `src/data/obis-samples.json`.

Ocean insights uses NOAA Coral Reef Watch 5 km Regional Virtual Station files for West Papua, South East Sulawesi, Central GBR and Northwestern Cuba. The bundled series ends on 8 May 2026. Monthly temperature is the mean of daily SST values at the regional 90th-percentile HotSpot. Monthly heat stress is the maximum daily Degree Heating Weeks value. The current month may be partial. Stations cover broad regions and cannot establish conditions at an individual reef. See the [NOAA station description](https://coralreefwatch.noaa.gov/product/vs/description.php) and the source link for each station in the app.

Run `powershell -NoProfile -File scripts/refresh-noaa.ps1` to refresh the series. An optional `-ThroughDate YYYY-MM-DD` limits the last included day.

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
  insights.js           Regional NOAA charts and data tables
  specimen-guide.js     Interactive coral morphology diagrams
  data/                 Curated content and attributed data
scripts/
  build.mjs, serve.mjs  Static build and local server
  refresh-obis.ps1      Refresh attributed OBIS samples
  refresh-noaa.ps1      Refresh NOAA monthly series
~~~

## Project roadmap

The initial platform covers navigation, the globe, catalog, regional samples, specimen viewer, learning experience and regional heat series. Future work can expand the curated collection, add more detailed anatomy annotations and incorporate additional documented environmental datasets. Community accounts are outside the current scope.

## License

The application is available under the [MIT License](LICENSE). Third-party data retains its respective license. See [Natural Earth terms](https://www.naturalearthdata.com/about/terms-of-use/) and the linked OBIS datasets for attribution.
