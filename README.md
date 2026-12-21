# Neritic — The Living Reef Atlas

[Live atlas](https://neritic-atlas.vercel.app) · [GitHub repository](https://github.com/restuchan/neritic-atlas)

An interactive natural history atlas of three Caribbean reef-building corals. Explore original procedural 3D illustrations, compare colony forms, and read short, sourced field notes in English or Indonesian.

## Run locally

Requires Node.js 20 or newer.

~~~sh
npm run dev
~~~

Open http://127.0.0.1:4173. No package installation is required.

~~~sh
npm run build
npm run preview
~~~

The build is written to `dist/`. Vercel can deploy it using the included `vercel.json` configuration.

## Explore

- Drag the model or focus it and use the arrow keys to rotate.
- Select a specimen to change its illustration and field description.
- Pause automatic motion using the control on the illustration. Reduced-motion preferences are respected.
- Switch between English and Indonesian with the language control.

## Project structure

~~~text
src/
  index.html     Page structure and field notes
  styles.css     Responsive editorial interface
  app.js         Interaction, translations, and specimen data
  coral.js       Procedural geometry and WebGL renderer
  mark.svg       Atlas mark
scripts/
  build.mjs      Static production build
  serve.mjs      Local development and preview server
~~~

The models are interpretive illustrations of growth forms. They are unsuitable for measuring or identifying specimens. WebGL is used for the interactive models, with a static illustration shown when WebGL is unavailable.

## Scientific references

- [NOAA Fisheries — Staghorn coral](https://www.fisheries.noaa.gov/species/staghorn-coral)
- [NOAA Fisheries — Elkhorn coral](https://www.fisheries.noaa.gov/species/elkhorn-coral)
- [Florida Museum — Coral species profiles](https://www.floridamuseum.ufl.edu/southflorida/habitats/corals/species-profiles/)
- [NOAA — What makes a coral reef?](https://coralreef.noaa.gov/digital-corals/visual-media/infographics/what-makes-coral-reef)
- [NOAA — Coral and zooxanthellae](https://oceanservice.noaa.gov/education/tutorial_corals/coral02_zooxanthellae.html)

## License

The project is available under the [MIT License](LICENSE). External scientific references remain the property of their respective publishers.
