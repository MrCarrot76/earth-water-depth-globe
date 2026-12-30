# Earth's water depth

A rotatable 3D globe coloured by ocean depth. Click anywhere to read the water depth, or the land elevation, at that spot.

Static site: open `index.html` through any web server (for example GitHub Pages). No build step.

- `globe.js`: the globe, compiled from the original page source
- `kit.js`, `style.css`: small standalone replacements for the page layout and controls
- `vendor/`: React and ReactDOM 18.3.1 (MIT licence)
- `depth-tile-*.webp`: NOAA ETOPO 2022 elevation at 2 arc-minutes, with land and lake classes from Natural Earth 1:10m, stored losslessly

Data: NOAA NCEI ETOPO 2022 Global Relief Model; Natural Earth.

Former dry land estimates use the global sea-level curve in Table S3 of Lambeck et al. 2014, https://doi.org/10.1073/pnas.1411762111. They do not account for local uplift or sinking, sediment, or ice-sheet loading.
