(() => {
  var __require = /* @__PURE__ */ ((x) => typeof require !== "undefined" ? require : typeof Proxy !== "undefined" ? new Proxy(x, {
    get: (a, b) => (typeof require !== "undefined" ? require : a)[b]
  }) : x)(function(x) {
    if (typeof require !== "undefined") return require.apply(this, arguments);
    throw Error('Dynamic require of "' + x + '" is not supported');
  });

  // ../../tmp/site_hist.tsx
  var import_canvas = globalThis.Kit;
  var GW = 10800;
  var GH = 5400;
  var GCELL = 1 / 30;
  var TW = 2700;
  var TH = 1350;
  var TILE_KEYS = [];
  for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) TILE_KEYS.push("depth-tile-" + j + i);
  var DW = 5400;
  var DH = 2700;
  var FT = 3.280839895;
  var RAD = Math.PI / 180;
  function fmtInt(n) {
    const s = Math.round(Math.abs(n)).toString();
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  }
  function fmtLL(lat, lon) {
    return Math.abs(lat).toFixed(3) + "\xB0" + (lat >= 0 ? "N" : "S") + ", " + Math.abs(lon).toFixed(3) + "\xB0" + (lon >= 0 ? "E" : "W");
  }
  function clampN(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function isClean(img) {
    try {
      const c = document.createElement("canvas");
      c.width = 1;
      c.height = 1;
      const x = c.getContext("2d");
      if (!x) return false;
      x.drawImage(img, 0, 0, 1, 1);
      x.getImageData(0, 0, 1, 1);
      return true;
    } catch (err) {
      return false;
    }
  }
  function loadSrc(src, cors) {
    return new Promise((resolve) => {
      const im = new window.Image();
      if (cors) im.crossOrigin = "anonymous";
      im.onload = () => resolve(im);
      im.onerror = () => resolve(null);
      im.src = src;
    });
  }
  async function findClean(host, w) {
    if (!host) return "wait";
    const imgs = host.querySelectorAll("img");
    let img = null;
    for (let i = 0; i < imgs.length; i++) {
      const m = imgs[i];
      if (m.complete && m.naturalWidth === w) img = m;
    }
    if (!img) {
      const all = host.querySelectorAll("*");
      for (let i = 0; i < all.length && !img; i++) {
        const bg = window.getComputedStyle(all[i]).backgroundImage;
        const m = bg && bg.match(/url\(["']?([^"')]+)["']?\)/);
        if (m) {
          const im = await loadSrc(m[1], false);
          if (im && im.naturalWidth === w) img = im;
        }
      }
    }
    if (!img) return "wait";
    if (isClean(img)) return img;
    const im2 = await loadSrc(img.src, true);
    return im2 && isClean(im2) ? im2 : null;
  }
  function readRGBA(img) {
    const c = document.createElement("canvas");
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const x = c.getContext("2d", { willReadFrequently: true });
    if (!x) return null;
    x.drawImage(img, 0, 0);
    try {
      return x.getImageData(0, 0, c.width, c.height).data;
    } catch (err) {
      return null;
    }
  }
  function cellAt(g, x, y) {
    x = (x % GW + GW) % GW;
    y = clampN(y, 0, GH - 1);
    return g.elev[y * GW + x];
  }
  function classAt(g, lat, lon) {
    const x = Math.floor((lon + 180) / GCELL), y = Math.floor((90 - lat) / GCELL);
    return g.cls[clampN(y, 0, GH - 1) * GW + (x % GW + GW) % GW];
  }
  function elevAt(g, lat, lon) {
    const fx = (lon + 180) / GCELL - 0.5, fy = (90 - lat) / GCELL - 0.5;
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0;
    const a = cellAt(g, x0, y0), b = cellAt(g, x0 + 1, y0), c = cellAt(g, x0, y0 + 1), d = cellAt(g, x0 + 1, y0 + 1);
    return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
  }
  function distKm(lat1, lon1, lat2, lon2) {
    const p1 = lat1 * RAD, p2 = lat2 * RAD, dl = (lon2 - lon1) * RAD, dp = p2 - p1;
    const h = Math.sin(dp / 2) ** 2 + Math.cos(p1) * Math.cos(p2) * Math.sin(dl / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
  }
  var FEATURES = [
    ["Challenger Deep, Mariana Trench", 11.373, 142.592, 160, 10935],
    ["Mariana Trench", 15, 147.5, 900, 0],
    ["Horizon Deep, Tonga Trench", -23.26, -174.73, 160, 10800],
    ["Tonga Trench", -20, -173.3, 700, 0],
    ["Kermadec Trench", -31.9, -177.3, 600, 0],
    ["Philippine Trench (Galathea Deep)", 10.3, 126.7, 500, 0],
    ["Kuril\u2013Kamchatka Trench", 46, 153, 900, 0],
    ["Japan Trench", 38, 144.2, 500, 0],
    ["Izu\u2013Bonin Trench", 29, 142.8, 500, 0],
    ["Puerto Rico Trench (Milwaukee Deep)", 19.75, -66.5, 350, 8400],
    ["Java (Sunda) Trench", -10.3, 110.5, 900, 0],
    ["Peru\u2013Chile Trench", -23.3, -71.3, 1200, 0],
    ["Aleutian Trench", 51, -175, 1200, 0],
    ["South Sandwich Trench (Meteor Deep)", -55.4, -26.2, 500, 0],
    ["Middle America Trench", 14, -94, 900, 0],
    ["Romanche Trench", -0.2, -18.5, 250, 0],
    ["Mid-Atlantic Ridge", 25, -45, 700, 0],
    ["Mid-Atlantic Ridge", 0, -25, 700, 0],
    ["Mid-Atlantic Ridge", 0, -18, 500, 0],
    ["Mid-Atlantic Ridge", -20, -12, 700, 0],
    ["Mid-Atlantic Ridge", 55, -34.5, 600, 0],
    ["East Pacific Rise", -15, -112.5, 900, 0],
    ["Hawaiian Islands", 20.5, -157, 500, 0],
    ["Emperor Seamounts", 40, 170.5, 700, 0],
    ["Dogger Bank, North Sea", 54.75, 2.3, 150, 0],
    ["Grand Banks", 45, -51, 350, 0],
    ["Great Barrier Reef", -18, 147.5, 600, 0]
  ];
  var SEAS = [
    ["Caspian Sea", 36.5, 47.2, 46.6, 54.8],
    ["Black Sea", 40.8, 47.4, 27.3, 41.9],
    ["Sea of Azov", 45.2, 47.3, 34.8, 39.4],
    ["Sea of Marmara", 40.3, 41.1, 26.6, 30],
    ["Red Sea", 12.4, 28.2, 32.3, 43.6],
    ["Persian Gulf", 23.8, 30.5, 47.7, 56.6],
    ["Gulf of Oman", 22, 26.6, 56.4, 61.8],
    ["Adriatic Sea", 39.7, 45.9, 12.1, 20.1],
    ["Aegean Sea", 35, 41, 22.8, 27.6],
    ["Baltic Sea", 53.3, 66, 9.3, 30.3],
    ["North Sea", 51, 61, -3.5, 9],
    ["English Channel", 48.6, 51.2, -5.8, 1.6],
    ["Irish Sea", 51.6, 55.1, -6.4, -2.9],
    ["Mediterranean Sea", 30.1, 45.9, -5.7, 36.3],
    ["Gulf of Mexico", 18, 30.7, -97.9, -80.5],
    ["Caribbean Sea", 8.8, 22, -88.8, -60],
    ["Hudson Bay", 51, 64, -95, -77],
    ["Gulf of California", 22.8, 31.9, -115, -108],
    ["Bering Sea", 51.5, 66, 162, 180],
    ["Bering Sea", 51.5, 66, -180, -157],
    ["Sea of Okhotsk", 44, 62.5, 135, 157],
    ["Sea of Japan", 34.5, 51.8, 127.3, 142.2],
    ["Yellow Sea", 31.7, 39.9, 119.2, 126.6],
    ["East China Sea", 24.5, 33.2, 120, 129.5],
    ["South China Sea", 3, 23.5, 105.5, 121],
    ["Gulf of Thailand", 6, 13.5, 99.3, 104.9],
    ["Sulu Sea", 5, 12, 117, 123],
    ["Celebes Sea", 0, 7.5, 118, 126],
    ["Java Sea", -7, -3, 106, 116],
    ["Banda Sea", -8, -3, 124, 131],
    ["Arafura Sea", -11, -6, 132, 141],
    ["Coral Sea", -25, -10, 146, 160],
    ["Tasman Sea", -45, -30, 150, 170],
    ["Bay of Bengal", 5, 22.3, 80, 95],
    ["Arabian Sea", 5, 25.3, 56, 77.5],
    ["Andaman Sea", 5, 16.5, 92, 98.8],
    ["Gulf of Alaska", 52, 60.5, -155, -132],
    ["Labrador Sea", 52, 66, -64, -44],
    ["Norwegian Sea", 62, 75, -10, 16],
    ["Greenland Sea", 68, 80, -22, 10],
    ["Barents Sea", 68, 81, 16, 60],
    ["Mozambique Channel", -26, -11, 35, 47],
    ["Scotia Sea", -62, -53, -60, -25],
    ["Weddell Sea", -78, -62, -60, -20],
    ["Ross Sea", -78.5, -70, 160, 180],
    ["Ross Sea", -78.5, -70, -180, -155]
  ];
  function inBox(b, lat, lon) {
    return lat >= b[1] && lat <= b[2] && lon >= b[3] && lon <= b[4];
  }
  function oceanName(lat, lon) {
    for (const s of SEAS) if (inBox(s, lat, lon)) return s[0];
    if (lat >= 66.5) return "Arctic Ocean";
    if (lat <= -60) return "Southern Ocean";
    if (lon >= 20 && lon <= 147 && lat <= 30 && !(lon < 147 && lat > 0 && lon > 100)) return "Indian Ocean";
    if (lon >= 20 && lon < 100 && lat < 30) return "Indian Ocean";
    if (lon >= -70 && lon <= 20) return "Atlantic Ocean";
    if (lon >= -82 && lon < -70 && lat >= 8 && lat <= 36) return "Atlantic Ocean";
    return "Pacific Ocean";
  }
  function nearestFeature(lat, lon) {
    let best = null;
    for (const f of FEATURES) {
      const d = distKm(lat, lon, f[1], f[2]);
      if (d <= f[3] && (!best || d / f[3] < best.km)) best = { name: f[0], km: d / f[3], pub: f[4] };
    }
    return best ? { name: best.name, km: 0, pub: best.pub } : null;
  }
  function readPoint(g, lat, lon) {
    const elev = elevAt(g, lat, lon);
    const cls = classAt(g, lat, lon);
    let place = "";
    let pub = 0;
    if (cls === 0) {
      const f = nearestFeature(lat, lon);
      const sea = oceanName(lat, lon);
      if (f) {
        place = f.name + (sea && !f.name.includes(sea) ? " \xB7 " + sea : "");
        pub = f.pub;
      } else place = sea;
    } else if (cls === 2) {
      const sea = oceanName(lat, lon);
      place = sea === "Caspian Sea" ? "Caspian Sea (inland sea)" : "Lake or inland water";
    }
    return { lat, lon, elev, cls, place, pub };
  }
  var OCEAN_STOPS = [
    [0, [176, 226, 245]],
    [200, [110, 190, 232]],
    [1e3, [56, 146, 208]],
    [2e3, [30, 106, 176]],
    [3e3, [20, 76, 146]],
    [4e3, [14, 54, 116]],
    [5e3, [10, 38, 90]],
    [6e3, [7, 26, 66]],
    [8e3, [4, 15, 42]],
    [11e3, [2, 6, 20]]
  ];
  var LAND_STOPS = [
    [-450, [150, 156, 132]],
    [0, [176, 184, 150]],
    [300, [190, 192, 156]],
    [1e3, [196, 184, 150]],
    [2e3, [184, 164, 134]],
    [3500, [166, 146, 124]],
    [5e3, [196, 190, 184]],
    [6500, [236, 236, 236]],
    [9e3, [255, 255, 255]]
  ];
  function ramp(stops, v) {
    if (v <= stops[0][0]) return stops[0][1];
    for (let i = 1; i < stops.length; i++) {
      if (v <= stops[i][0]) {
        const t = (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]);
        const a = stops[i - 1][1], b = stops[i][1];
        return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
      }
    }
    return stops[stops.length - 1][1];
  }
  function buildDisplay(g, exag) {
    const out = new Uint8Array(DW * DH * 4);
    const E = g.elev, C = g.cls;
    const shadeK = exag ? 2.6 : 1;
    for (let y = 0; y < DH; y++) {
      const lat = 90 - (y + 0.5) * (180 / DH);
      const cosl = Math.max(0.08, Math.cos(lat * RAD));
      const y0 = y * 2, y1 = y * 2 + 1;
      const yu = Math.max(0, y0 - 2), yd = Math.min(GH - 1, y1 + 2);
      for (let x = 0; x < DW; x++) {
        const x0 = x * 2, x1 = x * 2 + 1;
        const i00 = y0 * GW + x0, i01 = y0 * GW + x1, i10 = y1 * GW + x0, i11 = y1 * GW + x1;
        const e = (E[i00] + E[i01] + E[i10] + E[i11]) / 4;
        let c0 = 0, c1 = 0, c2 = 0;
        const cs = [C[i00], C[i01], C[i10], C[i11]];
        for (let k2 = 0; k2 < 4; k2++) {
          if (cs[k2] === 0) c0++;
          else if (cs[k2] === 1) c1++;
          else c2++;
        }
        const cls = c1 >= c0 && c1 >= c2 ? 1 : c2 > c0 ? 2 : 0;
        let col;
        if (cls === 1) col = ramp(LAND_STOPS, e);
        else if (cls === 2) {
          const b = ramp(OCEAN_STOPS, Math.max(0, -e) * 0.6);
          col = [b[0] * 0.55 + 120 * 0.45, b[1] * 0.55 + 170 * 0.45, b[2] * 0.55 + 185 * 0.45];
        } else col = ramp(OCEAN_STOPS, Math.max(0, -e));
        const xl = (x0 - 2 + GW) % GW, xr = (x1 + 2) % GW;
        const hl = (E[y0 * GW + xl] + E[y1 * GW + xl]) / 2, hr = (E[y0 * GW + xr] + E[y1 * GW + xr]) / 2;
        const hu = (E[yu * GW + x0] + E[yu * GW + x1]) / 2, hd = (E[yd * GW + x0] + E[yd * GW + x1]) / 2;
        const cellM = 3700 * 2;
        const dzdx = (hr - hl) / (2 * cellM * cosl), dzdy = (hu - hd) / (2 * cellM);
        const k = (cls === 1 ? 1.4 : 2.2) * shadeK;
        const nx = -dzdx * k, ny = -dzdy * k;
        const nl = Math.sqrt(nx * nx + ny * ny + 1);
        const lx = -0.5, ly = 0.5, lz = 0.7071;
        const lam = (nx * lx + ny * ly + lz) / nl;
        let s = 1 + (lam - 0.7071) * (exag ? 1.5 : 1.1);
        s = clampN(s, exag ? 0.35 : 0.55, exag ? 1.6 : 1.35);
        const o = (y * DW + x) * 4;
        out[o] = clampN(col[0] * s, 0, 255);
        out[o + 1] = clampN(col[1] * s, 0, 255);
        out[o + 2] = clampN(col[2] * s, 0, 255);
        out[o + 3] = 255;
      }
    }
    return out;
  }
  function buildHeight(g) {
    const out = new Uint8Array(DW * DH * 4);
    const E = g.elev;
    for (let y = 0; y < DH; y++) for (let x = 0; x < DW; x++) {
      const e = (E[y * 2 * GW + x * 2] + E[y * 2 * GW + x * 2 + 1] + E[(y * 2 + 1) * GW + x * 2] + E[(y * 2 + 1) * GW + x * 2 + 1]) / 4;
      const v = Math.round(clampN((e + 11e3) / 2e4, 0, 1) * 255);
      const o = (y * DW + x) * 4;
      const ids = [y * 2 * GW + x * 2, y * 2 * GW + x * 2 + 1, (y * 2 + 1) * GW + x * 2, (y * 2 + 1) * GW + x * 2 + 1];
      let ocean = 0;
      for (const id of ids) if (g.cls[id] === 0) ocean++;
      const former = ocean >= 3 && e < 0 && e > LGM_LOWSTAND;
      out[o] = v;
      out[o + 1] = former ? 255 : 0;
      out[o + 2] = v;
      out[o + 3] = 255;
    }
    return out;
  }
  var SPOTS = [
    { name: "Challenger Deep", lat: 11.383, lon: 142.583, alt: 1.9 },
    { name: "Puerto Rico Trench", lat: 19.75, lon: -66.483, alt: 1.9 },
    { name: "Tonga Trench", lat: -23.217, lon: -174.717, alt: 1.9 },
    { name: "Java Trench", lat: -11.117, lon: 114.95, alt: 1.9 },
    { name: "Mid-Atlantic Ridge", lat: 0, lon: -25, alt: 2.2 },
    { name: "Dogger Bank (shallow shelf)", lat: 54.75, lon: 2, alt: 1.9 }
  ];
  var ERAS = [
    { id: "exploration", label: "Columbus era / Age of Exploration", color: "#ffd166" },
    { id: "wwi", label: "World War I", color: "#ff9f43" },
    { id: "wwii", label: "World War II", color: "#ff4d4d" },
    { id: "other", label: "Other", color: "#f0f0ff" }
  ];
  var PUBLISHED_DEPTHS = {
    titanic: { m: "~3,800 m", ft: "12,500 ft", water: "North Atlantic Ocean" },
    britannic: { m: "~120 m", ft: "400 ft", water: "Aegean Sea, Kea Channel" },
    bismarck: { m: "~4,791 m", ft: "15,719 ft", water: "North Atlantic Ocean" },
    indianapolis: { m: "~5,500 m", ft: "18,000 ft", water: "Philippine Sea" },
    arizona: { m: "~12 m", ft: "38 ft", water: "Pearl Harbor, Hawaii" },
    fitzgerald: { m: "~162 m", ft: "530 ft", water: "Lake Superior" },
    "yamato": { "m": "~340 m", "ft": "1,115 ft", "water": "East China Sea" },
    "musashi": { "m": "~1,000 m", "ft": "3,281 ft", "water": "Sibuyan Sea" },
    "hood": { "m": "~2,800 m", "ft": "9,186 ft", "water": "Denmark Strait" },
    "lexington": { "m": "~3,000 m", "ft": "9,843 ft", "water": "Coral Sea" },
    "yorktown": { "m": "~5,000 m", "ft": "16,404 ft", "water": "Central Pacific Ocean, near Midway" },
    "akagi": { "m": "~5,490 m", "ft": "18,011 ft", "water": "Central Pacific Ocean, near Midway" },
    "kaga": { "m": "~5,400 m", "ft": "17,717 ft", "water": "Central Pacific Ocean, near Midway" },
    "pow": { "m": "~68 m", "ft": "223 ft", "water": "South China Sea" },
    "repulse": { "m": "~56 m", "ft": "183 ft", "water": "South China Sea" },
    "gustloff": { "m": "~44 m", "ft": "144 ft", "water": "Baltic Sea" },
    "johnston": { "m": "~6,456 m", "ft": "21,180 ft", "water": "Philippine Sea, off Samar" },
    "scharnhorst": { "m": "~290 m", "ft": "951 ft", "water": "Barents Sea, off North Cape" },
    "tirpitz": { "m": "~5 m", "ft": "16 ft", "water": "H\xE5k\xF8ya, near Troms\xF8, Norway" },
    "lancastria": { "m": "~26 m", "ft": "85 ft", "water": "Bay of Biscay, off Saint-Nazaire" },
    "juneau": { "m": "~4,200 m", "ft": "13,780 ft", "water": "Pacific Ocean, Solomon Islands" },
    "lusitania": { "m": "~93 m", "ft": "305 ft", "water": "Celtic Sea, off Kinsale, Ireland" },
    "sms-scharnhorst": { "m": "~1,610 m", "ft": "5,282 ft", "water": "South Atlantic Ocean, southeast of the Falkland Islands" },
    "invincible": { "m": "~55 m", "ft": "180 ft", "water": "North Sea" },
    "queenmary": { "m": "~60 m", "ft": "197 ft", "water": "North Sea" },
    "mendi": { "m": "~36 m", "ft": "118 ft", "water": "English Channel, south of the Isle of Wight" },
    "hampshire": { "m": "~62 m", "ft": "203 ft", "water": "North Sea, off Orkney" },
    "scapa": { "m": "Up to 47 m", "ft": "154 ft", "water": "Scapa Flow, Orkney" },
    "santamaria": { "m": "Unknown", "ft": "", "water": "North coast of Hispaniola, near Cap-Ha\xEFtien" },
    "columbus1503": { "m": "Unknown", "ft": "", "water": "St. Ann's Bay, Jamaica" },
    "maryrose": { "m": "~11 m", "ft": "36 ft", "water": "The Solent, England" },
    "sanjose": { "m": "~600 m", "ft": "1,969 ft", "water": "Caribbean Sea, southwest of Cartagena" },
    "atocha": { "m": "~17 m", "ft": "56 ft", "water": "Florida Keys" },
    "labelle": { "m": "Up to 4 m", "ft": "12 ft", "water": "Matagorda Bay, Texas" },
    "vasa": { "m": "~32 m", "ft": "105 ft", "water": "Stockholm harbour, Sweden" },
    earhart: { m: "~5,000\u20135,500 m", ft: "16,400\u201318,000 ft", water: "Central Pacific Ocean, near Howland Island" }
  };
  var WRECKS = [
    {
      id: "titanic",
      name: "RMS Titanic",
      short: "Titanic",
      lat: 41.72556,
      lon: -49.94694,
      date: "Sank 15 April 1912",
      story: "The White Star liner struck an iceberg on her maiden voyage and sank in the North Atlantic with about 1,500 lives lost; Robert Ballard found the wreck in 1985.",
      depth: "about 3,800 m (12,500 ft)",
      note: "Coordinates mark the centre of the boiler field between the bow and stern sections.",
      dist: 1.7
    },
    {
      id: "britannic",
      name: "HMHS Britannic (Titanic's sister ship)",
      short: "Britannic",
      lat: 37.70139,
      lon: 24.28389,
      date: "Sank 21 November 1916",
      story: "Titanic's younger sister, serving as a hospital ship, struck a mine in the Kea Channel, Greece, and sank in under an hour; Jacques Cousteau found the wreck in 1975.",
      depth: "about 120 m (400 ft)",
      note: "The third sister, RMS Olympic, was never wrecked: she was retired in 1935 and scrapped at Jarrow, England, in 1935\u201337.",
      dist: 1.5
    },
    {
      id: "bismarck",
      name: "German battleship Bismarck",
      short: "Bismarck",
      lat: 48.167,
      lon: -16.2,
      date: "Sank 27 May 1941",
      story: "After sinking HMS Hood, Bismarck was crippled by the Royal Navy and scuttled by her crew; Robert Ballard found the wreck in 1989.",
      depth: "about 4,791 m (15,719 ft)",
      note: "",
      dist: 1.7
    },
    {
      id: "indianapolis",
      name: "USS Indianapolis (CA-35)",
      short: "Indianapolis",
      lat: 12.0333,
      lon: 134.8,
      date: "Sank 30 July 1945",
      story: "Torpedoed by a Japanese submarine in the Philippine Sea after delivering atomic-bomb components; only 317 of 1,196 crew survived. Paul Allen's team on RV Petrel found the wreck in 2017.",
      depth: "about 5,500 m (18,000 ft)",
      note: "Approximate published position; the exact location has not been officially released.",
      dist: 1.7
    },
    {
      id: "arizona",
      name: "USS Arizona (BB-39)",
      short: "Arizona",
      lat: 21.365,
      lon: -157.95,
      date: "Sank 7 December 1941",
      story: "Sunk at her mooring on Battleship Row during the attack on Pearl Harbor, with 1,177 crew lost. The wreck is a war grave and memorial.",
      depth: "about 12 m (38 ft)",
      note: "The USS Arizona Memorial spans the sunken battleship.",
      dist: 1.35
    },
    {
      id: "fitzgerald",
      name: "SS Edmund Fitzgerald",
      short: "Edmund Fitzgerald",
      lat: 46 + 59.9 / 60,
      lon: -(85 + 6.6 / 60),
      date: "Sank 10 November 1975",
      story: "The Great Lakes freighter sank in a severe storm in eastern Lake Superior, about 17 miles north-west of Whitefish Point, with the loss of all 29 crew; no distress call was received.",
      depth: "about 162 m (530 ft)",
      note: "The wreck lies in two large pieces in Canadian waters of Lake Superior and is protected as a grave site.",
      dist: 1.5
    },
    { "id": "yamato", "era": "wwii", "name": "Japanese battleship Yamato", "short": "Yamato", "lat": 30.36667, "lon": 128.06667, "date": "Sank 7 April 1945", "story": "The largest battleship ever built was sunk by waves of American carrier aircraft during her final sortie toward Okinawa.", "depth": "~340 m", "note": "The wreck lies in two main pieces.", "dist": 1.6, "source": { "title": "Wikipedia, Japanese battleship Yamato", "url": "https://en.wikipedia.org/wiki/Japanese_battleship_Yamato" } },
    { "id": "musashi", "era": "wwii", "name": "Japanese battleship Musashi", "short": "Musashi", "lat": 13.11667, "lon": 122.53333, "date": "Sank 24 October 1944", "story": "Yamato's sister ship was sunk by American carrier aircraft during the Battle of Leyte Gulf; Paul Allen's team found the wreck in 2015.", "depth": "~1,000 m", "note": "Approximate position, based on the published sinking location; historical sources give slightly different positions. Published depth of the wreck is about 900\u20131,000 m.", "dist": 1.6, "source": { "title": "Wikipedia, Japanese battleship Musashi", "url": "https://en.wikipedia.org/wiki/Japanese_battleship_Musashi" }, "approx": true },
    { "id": "hood", "era": "wwii", "name": "HMS Hood", "short": "HMS Hood", "lat": 63.40412, "lon": -32.0645, "date": "Sank 24 May 1941", "story": "The famous British battlecruiser exploded after being hit by Bismarck; only three of her 1,418 crew survived.", "depth": "~2,800 m", "note": "The wreck is a protected war grave.", "dist": 1.6, "source": { "title": "Wikipedia, HMS Hood", "url": "https://en.wikipedia.org/wiki/HMS_Hood" } },
    { "id": "lexington", "era": "wwii", "name": "USS Lexington (CV-2)", "short": "USS Lexington", "lat": -15.3333, "lon": 155.5, "date": "Scuttled 8 May 1942", "story": "The American aircraft carrier was abandoned after catching fire at the Battle of the Coral Sea and was scuttled; RV Petrel found the wreck in 2018.", "depth": "~3,000 m", "note": "Approximate published position.", "dist": 1.6, "source": { "title": "Wikipedia, USS Lexington (CV-2)", "url": "https://en.wikipedia.org/wiki/USS_Lexington_(CV-2)" }, "approx": true },
    { "id": "yorktown", "era": "wwii", "name": "USS Yorktown (CV-5)", "short": "USS Yorktown", "lat": 30.59972, "lon": -176.56778, "date": "Sank 7 June 1942", "story": "Damaged by Japanese aircraft at the Battle of Midway, the carrier was finished off by a Japanese submarine torpedo; Robert Ballard's expedition found her upright in 1998.", "depth": "~5,000 m", "note": "", "dist": 1.6, "source": { "title": "Wikipedia, USS Yorktown (CV-5)", "url": "https://en.wikipedia.org/wiki/USS_Yorktown_(CV-5)" } },
    { "id": "akagi", "era": "wwii", "name": "Japanese aircraft carrier Akagi", "short": "Akagi", "lat": 30.5, "lon": -178.66667, "date": "Sank 5 June 1942", "story": "The flagship of Japan's carrier fleet was set ablaze by American dive bombers at Midway and scuttled the next day; RV Petrel found the wreck in 2019.", "depth": "~5,490 m", "note": "Approximate position; the marker shows the published position of the sinking.", "dist": 1.35, "source": { "title": "Wikipedia, Japanese aircraft carrier Akagi", "url": "https://en.wikipedia.org/wiki/Japanese_aircraft_carrier_Akagi" }, "approx": true },
    { "id": "kaga", "era": "wwii", "name": "Japanese aircraft carrier Kaga", "short": "Kaga", "lat": 30.38333, "lon": -179.28333, "date": "Sank 4 June 1942", "story": "American dive bombers from USS Enterprise struck the carrier at the Battle of Midway; RV Petrel found the wreck standing upright in 2019.", "depth": "~5,400 m", "note": "Approximate position; the marker shows the published position of the sinking.", "dist": 1.35, "source": { "title": "Wikipedia, Japanese aircraft carrier Kaga", "url": "https://en.wikipedia.org/wiki/Japanese_aircraft_carrier_Kaga" }, "approx": true },
    { "id": "pow", "era": "wwii", "name": "HMS Prince of Wales", "short": "HMS Prince of Wales", "lat": 3.56, "lon": 104.47833, "date": "Sank 10 December 1941", "story": "Japanese aircraft sank the British battleship off Malaya, together with HMS Repulse, showing the vulnerability of battleships to air attack.", "depth": "~68 m", "note": "Protected war grave; parts of the wreck have been damaged by illegal salvage.", "dist": 1.35, "source": { "title": "Wikipedia, HMS Prince of Wales (53)", "url": "https://en.wikipedia.org/wiki/HMS_Prince_of_Wales_(53)" } },
    { "id": "repulse", "era": "wwii", "name": "HMS Repulse", "short": "HMS Repulse", "lat": 3.61667, "lon": 104.33333, "date": "Sank 10 December 1941", "story": "The British battlecruiser was sunk by Japanese bombers and torpedo planes off Malaya on the same day as HMS Prince of Wales.", "depth": "~56 m", "note": "Protected war grave; parts of the wreck have been damaged by illegal salvage.", "dist": 1.35, "source": { "title": "Wikipedia, HMS Repulse (1916)", "url": "https://en.wikipedia.org/wiki/HMS_Repulse_(1916)" } },
    { "id": "gustloff", "era": "wwii", "name": "MV Wilhelm Gustloff", "short": "Wilhelm Gustloff", "lat": 55.0729, "lon": 17.4213, "date": "Sank 30 January 1945", "story": "A Soviet submarine torpedoed the German ship while it was evacuating civilians and soldiers; an estimated 9,000 people died, the greatest loss of life in the sinking of a single ship.", "depth": "~44 m", "note": "The wreck is a war grave, and diving and fishing are forbidden within 500 m of it.", "dist": 1.6, "source": { "title": "Wikipedia, MV Wilhelm Gustloff", "url": "https://en.wikipedia.org/wiki/MV_Wilhelm_Gustloff" } },
    { "id": "johnston", "era": "wwii", "name": "USS Johnston (DD-557)", "short": "USS Johnston", "lat": 11.77, "lon": 126.15, "date": "Sank 25 October 1944", "story": "The destroyer charged a far larger Japanese fleet at the Battle off Samar and was sunk; Victor Vescovo's team confirmed the wreck in 2021.", "depth": "~6,456 m", "note": "Approximate published position. It was the deepest shipwreck ever surveyed until USS Samuel B. Roberts was found in 2022.", "dist": 1.6, "source": { "title": "Wikipedia, USS Johnston (DD-557)", "url": "https://en.wikipedia.org/wiki/USS_Johnston_(DD-557)" }, "approx": true },
    { "id": "scharnhorst", "era": "wwii", "name": "German battleship Scharnhorst", "short": "Scharnhorst", "lat": 72.26667, "lon": 28.68333, "date": "Sank 26 December 1943", "story": "The Royal Navy sank the German battleship at the Battle of the North Cape as she tried to attack an Arctic convoy; 36 of nearly 2,000 crew survived.", "depth": "~290 m", "note": "", "dist": 1.6, "source": { "title": "Wikipedia, German battleship Scharnhorst", "url": "https://en.wikipedia.org/wiki/German_battleship_Scharnhorst" } },
    { "id": "tirpitz", "era": "wwii", "name": "German battleship Tirpitz (salvage site)", "short": "Tirpitz (mostly scrapped)", "lat": 69.6469, "lon": 18.8075, "date": "Sank 12 November 1944", "story": "RAF bombers using Tallboy bombs capsized Bismarck's sister ship at her mooring near Troms\xF8.", "depth": "~5 m", "note": "Most of the wreck was broken up between 1948 and 1957. Only fragments and salvage debris remain in shallow water.", "dist": 1.6, "source": { "title": "Wikipedia, German battleship Tirpitz", "url": "https://en.wikipedia.org/wiki/German_battleship_Tirpitz" }, "approx": true, "depthTitle": "Water depth of the remaining debris" },
    { "id": "lancastria", "era": "wwii", "name": "HMT Lancastria", "short": "Lancastria", "lat": 47.17389, "lon": -2.32083, "date": "Sank 17 June 1940", "story": "German bombers sank the Cunard liner while it was evacuating British troops and civilians from France; several thousand people died.", "depth": "~26 m", "note": "Protected as a war grave by France since 2006.", "dist": 1.6, "source": { "title": "Wikipedia, RMS Lancastria", "url": "https://en.wikipedia.org/wiki/RMS_Lancastria" } },
    { "id": "juneau", "era": "wwii", "name": "USS Juneau (CL-52)", "short": "USS Juneau", "lat": -10.56667, "lon": 161.06667, "date": "Sank 13 November 1942", "story": "A Japanese submarine sank the light cruiser during the Naval Battle of Guadalcanal; the five Sullivan brothers were among the dead. RV Petrel found the wreck in 2018.", "depth": "~4,200 m", "note": "Approximate location of the sinking.", "dist": 1.6, "source": { "title": "Wikipedia, USS Juneau (CL-52)", "url": "https://en.wikipedia.org/wiki/USS_Juneau_(CL-52)" }, "approx": true },
    { "id": "lusitania", "era": "wwi", "name": "RMS Lusitania", "short": "Lusitania", "lat": 51.4125, "lon": -8.54778, "date": "Sank 7 May 1915", "story": "A German U-boat torpedoed the British passenger liner off Ireland; 1,198 people died, and the sinking turned American opinion against Germany.", "depth": "~93 m", "note": "The wreck lies on her starboard side.", "dist": 1.6, "source": { "title": "Wikipedia, RMS Lusitania", "url": "https://en.wikipedia.org/wiki/RMS_Lusitania" } },
    { "id": "sms-scharnhorst", "era": "wwi", "name": "SMS Scharnhorst", "short": "SMS Scharnhorst", "lat": -52.89694, "lon": -56.01639, "date": "Sank 8 December 1914", "story": "The German armoured cruiser, flagship of Admiral von Spee, sank with all hands at the Battle of the Falkland Islands; Mensun Bound's expedition found her in 2019.", "depth": "~1,610 m", "note": "", "dist": 1.6, "source": { "title": "Wikipedia, SMS Scharnhorst", "url": "https://en.wikipedia.org/wiki/SMS_Scharnhorst" } },
    { "id": "invincible", "era": "wwi", "name": "HMS Invincible", "short": "HMS Invincible", "lat": 57.04444, "lon": 6.12083, "date": "Sank 31 May 1916", "story": "The British battlecruiser broke in two after a magazine explosion at the Battle of Jutland; only six crew survived.", "depth": "~55 m", "note": "", "dist": 1.35, "source": { "title": "Wikipedia, HMS Invincible (1907)", "url": "https://en.wikipedia.org/wiki/HMS_Invincible_(1907)" } },
    { "id": "queenmary", "era": "wwi", "name": "HMS Queen Mary", "short": "HMS Queen Mary", "lat": 56.7, "lon": 5.9, "date": "Sank 31 May 1916", "story": "German shells detonated the battlecruiser's magazines at the Battle of Jutland, killing 1,266 of her crew; the wreck was discovered in 1991.", "depth": "~60 m", "note": "Approximate position, based on the published position of the sinking.", "dist": 1.35, "source": { "title": "Wikipedia, HMS Queen Mary", "url": "https://en.wikipedia.org/wiki/HMS_Queen_Mary" }, "approx": true },
    { "id": "mendi", "era": "wwi", "name": "SS Mendi", "short": "SS Mendi", "lat": 50.45828, "lon": -1.33413, "date": "Sank 21 February 1917", "story": "The troopship sank after a collision in fog; almost 650 people died, most of them members of the South African Native Labour Corps.", "depth": "~36 m", "note": "", "dist": 1.6, "source": { "title": "Wikipedia, SS Mendi", "url": "https://en.wikipedia.org/wiki/SS_Mendi" } },
    { "id": "hampshire", "era": "wwi", "name": "HMS Hampshire", "short": "HMS Hampshire", "lat": 59.11775, "lon": -3.39738, "date": "Sank 5 June 1916", "story": "The British armoured cruiser struck a German mine off Orkney; Lord Kitchener, Britain's Secretary of State for War, was among those lost.", "depth": "~62 m", "note": "The wreck lies upside down in about 55\u201370 m of water. It is a controlled war grave, and diving requires a licence.", "dist": 1.6, "source": { "title": "Wikipedia, HMS Hampshire (1903)", "url": "https://en.wikipedia.org/wiki/HMS_Hampshire_(1903)" } },
    { "id": "scapa", "era": "wwi", "name": "German High Seas Fleet at Scapa Flow", "short": "Scapa Flow fleet", "lat": 58.89124, "lon": -3.16687, "date": "Scuttled 21 June 1919", "story": "German crews scuttled 52 of their interned warships at Scapa Flow to keep them out of Allied hands.", "depth": "~47 m", "note": "The marker is at the battleship SMS Markgraf. Seven ships remain underwater, in depths of up to 47 m; most of the fleet was salvaged.", "dist": 1.35, "source": { "title": "Wikipedia, SMS Markgraf", "url": "https://en.wikipedia.org/wiki/SMS_Markgraf" } },
    { "id": "santamaria", "era": "exploration", "name": "Santa Mar\xEDa (unconfirmed)", "short": "Santa Mar\xEDa (unconfirmed)", "lat": 19.77, "lon": -72.06, "date": "Wrecked 24\u201325 December 1492", "story": "Columbus's flagship ran aground on Christmas Eve during his first voyage, and her timbers were used to build the fort of La Navidad.", "depth": "Unknown", "note": "Wreck never confirmed. UNESCO rejected a 2014 claim that a wreck near Cap-Ha\xEFtien was the Santa Mar\xEDa. The marker and dashed circle show only the general area.", "dist": 1.6, "source": { "title": "Wikipedia, Santa Mar\xEDa (ship)", "url": "https://en.wikipedia.org/wiki/Santa_Mar%C3%ADa_(ship)" }, "approx": true, "unconfirmed": true, "depthTitle": "Wreck depth (wreck not found)" },
    { "id": "columbus1503", "era": "exploration", "name": "Columbus's Capitana and Santiago de Palos (unconfirmed)", "short": "Columbus's ships (unconfirmed)", "lat": 18.47, "lon": -77.18, "date": "Beached June 1503", "story": "On his fourth voyage, Columbus ran his last two sinking ships aground at St. Ann's Bay, where his crew remained stranded for about a year until rescued in 1504.", "depth": "Unknown", "note": "Wrecks never confirmed. The marker and dashed circle show the approximate area of the bay.", "dist": 1.6, "source": { "title": "Wikipedia, Fourth voyage of Columbus", "url": "https://en.wikipedia.org/wiki/Fourth_voyage_of_Columbus" }, "approx": true, "unconfirmed": true, "depthTitle": "Wreck depth (wreck not found)" },
    { "id": "maryrose", "era": "exploration", "name": "Mary Rose (sinking site)", "short": "Mary Rose (raised)", "lat": 50.76667, "lon": -1.1, "date": "Sank 19 July 1545", "story": "Henry VIII's warship sank during the Battle of the Solent against a French fleet.", "depth": "~11 m", "note": "Most of the surviving hull was raised in 1982 and is displayed at the Mary Rose Museum in Portsmouth. The depth is that recorded at the wreck site at low tide; some remains are still on the seabed.", "dist": 1.6, "source": { "title": "Wikipedia, Mary Rose", "url": "https://en.wikipedia.org/wiki/Mary_Rose" }, "depthTitle": "Water depth where the ship sank" },
    { "id": "sanjose", "era": "exploration", "name": "Spanish galleon San Jos\xE9", "short": "San Jos\xE9", "lat": 9.5833, "lon": -76.2569, "date": "Sank 8 June 1708", "story": "The Spanish treasure galleon exploded and sank while fighting a British squadron; Colombia announced the discovery of the wreck in 2015.", "depth": "~600 m", "note": "Approximate position. The Colombian government keeps the exact coordinates secret.", "dist": 1.6, "source": { "title": "Wikipedia, Spanish galleon San Jos\xE9", "url": "https://en.wikipedia.org/wiki/Spanish_galleon_San_Jos%C3%A9" }, "approx": true },
    { "id": "atocha", "era": "exploration", "name": "Nuestra Se\xF1ora de Atocha", "short": "Atocha", "lat": 24.5314, "lon": -82.8306, "date": "Sank 6 September 1622", "story": "The Spanish treasure galleon sank in a hurricane; Mel Fisher's team found the main wreck in 1985 after many years of searching.", "depth": "~17 m", "note": "Much of her silver, gold and emeralds was recovered after the discovery.", "dist": 1.6, "source": { "title": "Wikipedia, Nuestra Se\xF1ora de Atocha", "url": "https://en.wikipedia.org/wiki/Nuestra_Se%C3%B1ora_de_Atocha" } },
    { "id": "labelle", "era": "exploration", "name": "La Belle (sinking site)", "short": "La Belle", "lat": 28.4481, "lon": -96.3222, "date": "Sank 1686", "story": "La Salle's ship sank in a storm during his failed attempt to establish a French colony in Texas; archaeologists found the wreck in 1995.", "depth": "Up to 4 m", "note": "The waters were no more than about 12 ft (4 m) deep. The wreck was excavated from a cofferdam in 1996\u201397.", "dist": 1.6, "source": { "title": "Wikipedia, La Belle (ship)", "url": "https://en.wikipedia.org/wiki/La_Belle_(ship)" }, "depthTitle": "Water depth at the sinking site" },
    { "id": "vasa", "era": "exploration", "name": "Vasa (sinking area)", "short": "Vasa (raised)", "lat": 59.3225, "lon": 18.099, "date": "Sank 10 August 1628", "story": "The Swedish warship capsized and sank on her maiden voyage, less than two kilometres into the journey.", "depth": "~32 m", "note": "Approximate area of the sinking near Beckholmen. Vasa was raised in 1961 and is now displayed at the Vasa Museum in Stockholm; she is no longer on the seabed.", "dist": 1.6, "source": { "title": "Wikipedia, Vasa (ship)", "url": "https://en.wikipedia.org/wiki/Vasa_(ship)" }, "approx": true, "depthTitle": "Water depth where the ship sank" },
    {
      id: "earhart",
      name: "Amelia Earhart last reported location",
      short: "Earhart last reported location (estimate)",
      lat: 0.8072,
      lon: -176.6165,
      date: "Last radio message: 2 July 1937, 08:43 local time",
      story: "Last message: \u201CWe are on the line 157 337\u2026\u201D. A following transmission, logged as questionable, read \u201CWe are running on line north and south.\u201D Earhart and Fred Noonan appear to have believed they were near Howland Island.",
      depth: "surrounding sea about 5,000\u20135,500 m",
      note: "Estimated location only: the radio message gave no exact position. The marker is placed at Howland Island, the point the reported 157\xB0/337\xB0 line of position was planned to pass through. The pink dashed line shows that line of position, not the aircraft's known track. The depth shown is the typical depth of the surrounding sea in the ETOPO 2022 grid.",
      dist: 1.6
    }
  ];
  var EXISTING_ERAS = { titanic: "other", britannic: "wwi", bismarck: "wwii", indianapolis: "wwii", arizona: "wwii", fitzgerald: "other" };
  var EXISTING_SOURCES = { titanic: "Wreck of the Titanic", britannic: "HMHS Britannic", bismarck: "German battleship Bismarck", indianapolis: "USS Indianapolis (CA-35)", arizona: "USS Arizona Memorial", fitzgerald: "SS Edmund Fitzgerald" };
  for (const wk of WRECKS) {
    if (!wk.era) wk.era = EXISTING_ERAS[wk.id];
    const t = EXISTING_SOURCES[wk.id];
    if (t && !wk.source) wk.source = { title: "Wikipedia, " + t, url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(t.replace(/ /g, "_")) };
  }
  function eraColor(wk) {
    if (wk.id === "earhart") return "#ff8ad8";
    const e = ERAS.find((q) => q.id === wk.era);
    return e ? e.color : "#ff3b30";
  }
  function landmarkVisible(wk, wrecks, missing, eras) {
    return wk.id === "earhart" ? wrecks || missing : wrecks && (!eras || !wk.era || eras[wk.era]);
  }
  function positionLinePoint(bearing, km) {
    const lat = 0.8072 * Math.PI / 180, lon = -176.6165 * Math.PI / 180;
    const d = km / 6371, b = bearing * Math.PI / 180;
    const p2 = Math.asin(Math.sin(lat) * Math.cos(d) + Math.cos(lat) * Math.sin(d) * Math.cos(b));
    const l2 = lon + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(lat), Math.cos(d) - Math.sin(lat) * Math.sin(p2));
    return [p2 * 180 / Math.PI, l2 * 180 / Math.PI];
  }
  var MH_ATSB = [[[-33.57, 94.46], [-32.72, 95.47], [-32.96, 95.78], [-34.84, 93.57], [-34.92, 93.6], [-35, 93.51], [-36.26, 91.79], [-36.33, 91.74], [-36.27, 91.87], [-36.34, 91.77], [-36.3, 91.85], [-36.38, 91.82], [-35.18, 93.47], [-36.33, 91.92], [-36.44, 91.88], [-35.56, 93.14], [-36.46, 91.91], [-36.47, 91.99], [-36.52, 91.98], [-36.49, 92.06], [-36.58, 91.98], [-36.6, 92.04], [-38.23, 89.56], [-39.25, 87.72], [-40.08, 86.04], [-40.05, 85.98], [-40.01, 86.01], [-40, 85.92], [-39.88, 86.12], [-39.94, 85.93], [-39.8, 86.04], [-39.82, 85.74], [-39.77, 85.8], [-39.78, 85.69], [-39.74, 85.72], [-39.74, 85.66], [-39.66, 85.64], [-39.68, 85.58], [-39.64, 85.62], [-39.52, 85.47], [-39.49, 85.52], [-39.5, 85.44], [-39.46, 85.49], [-39.5, 85.37], [-39.45, 85.46], [-39.46, 85.41], [-39.42, 85.44], [-39.43, 85.4], [-39.29, 85.26], [-39.21, 85.34], [-39.25, 85.22], [-39.18, 85.3], [-39.2, 85.19], [-39.11, 85.39], [-39.15, 85.28], [-39.06, 85.32], [-39.13, 85.12], [-38.3, 86.75], [-38.52, 86.17], [-36.92, 89.06], [-35.65, 91.01], [-35.73, 91.18], [-35.77, 91.15], [-35.8, 91.21], [-34.33, 93.24], [-34.84, 92.63], [-34.34, 93.34], [-34.42, 93.35], [-34.54, 93.21], [-34.46, 93.4], [-33.57, 94.46]]];
  var MH_2018 = [[[-32.1, 95.48], [-32.37, 95.28], [-34.11, 93.27], [-34.37, 92.78], [-34.84, 92.18], [-34.98, 92.08], [-35.02, 91.9], [-35.2, 91.75], [-35.65, 91.08], [-35.72, 91.08], [-35.78, 91.2], [-35.24, 91.99], [-35.1, 92.11], [-35.08, 92.3], [-34.92, 92.38], [-34.71, 92.65], [-34.66, 92.79], [-34.73, 92.94], [-34.59, 93.09], [-34.47, 93.4], [-32.77, 95.42], [-32.95, 95.73], [-33.12, 95.66], [-33.52, 95.13], [-33.67, 95.04], [-33.95, 94.6], [-34.46, 94.11], [-34.57, 93.8], [-34.67, 93.84], [-34.8, 93.6], [-35.01, 93.53], [-36.23, 91.83], [-36.31, 91.73], [-36.4, 91.73], [-36.52, 91.89], [-36.34, 91.98], [-36.33, 92.08], [-36.12, 92.3], [-36.07, 92.44], [-36.01, 92.44], [-35.98, 92.57], [-35.83, 92.69], [-35.49, 93.22], [-35.41, 93.24], [-35.31, 93.46], [-35.24, 93.48], [-35.04, 93.79], [-34.96, 93.76], [-34.96, 93.84], [-34.26, 94.7], [-32.78, 96.33], [-32.1, 95.48]], [[-31.46, 96.43], [-32.08, 95.5], [-32.51, 96.35], [-31.92, 97.26], [-31.46, 96.43]], [[-28.32, 99.06], [-29.93, 97.73], [-31.23, 96.49], [-31.71, 97.1], [-30.8, 98.03], [-28.75, 99.74], [-28.32, 99.06]], [[-26.61, 100.34], [-28.27, 99.1], [-28.42, 99.25], [-28.71, 99.75], [-27.04, 101.01], [-26.61, 100.34]], [[-26.36, 100.82], [-26.35, 100.98], [-26.24, 100.99], [-26.17, 101.08], [-26.18, 101.2], [-26.28, 101.28], [-26.09, 101.48], [-25.03, 102.08], [-24.97, 102.22], [-25.01, 102.38], [-25.27, 102.4], [-25.42, 102.26], [-25.62, 102.23], [-25.87, 101.98], [-26.45, 101.67], [-26.66, 101.47], [-26.67, 101.23], [-26.43, 101.11], [-26.6, 101.04], [-26.61, 100.78], [-26.5, 100.7], [-26.36, 100.82]]];
  var MH_ARC = [[-24.5, 102.2], [-24.7, 102.08], [-24.9, 101.96], [-25.1, 101.83], [-25.3, 101.71], [-25.5, 101.58], [-25.7, 101.45], [-25.9, 101.32], [-26.1, 101.19], [-26.3, 101.05], [-26.5, 100.91], [-26.7, 100.78], [-26.9, 100.64], [-27.1, 100.49], [-27.3, 100.35], [-27.5, 100.2], [-27.7, 100.06], [-27.9, 99.91], [-28.1, 99.75], [-28.3, 99.6], [-28.5, 99.44], [-28.7, 99.29], [-28.9, 99.12], [-29.1, 98.96], [-29.3, 98.8], [-29.5, 98.63], [-29.7, 98.46], [-29.9, 98.28], [-30.1, 98.11], [-30.3, 97.93], [-30.5, 97.75], [-30.7, 97.57], [-30.9, 97.38], [-31.1, 97.19], [-31.3, 97], [-31.5, 96.81], [-31.7, 96.61], [-31.9, 96.41], [-32.1, 96.21], [-32.3, 96], [-32.5, 95.79], [-32.7, 95.58], [-32.9, 95.36], [-33.1, 95.14], [-33.3, 94.92], [-33.5, 94.69], [-33.7, 94.46], [-33.9, 94.22], [-34.1, 93.98], [-34.3, 93.74], [-34.5, 93.49], [-34.7, 93.24], [-34.9, 92.98], [-35.1, 92.72], [-35.3, 92.45], [-35.5, 92.18], [-35.7, 91.9], [-35.9, 91.62], [-36.1, 91.33], [-36.3, 91.04], [-36.5, 90.74], [-36.7, 90.44], [-36.9, 90.12], [-37.1, 89.81], [-37.3, 89.48], [-37.5, 89.15], [-37.7, 88.81], [-37.9, 88.46], [-38.1, 88.1], [-38.3, 87.74], [-38.5, 87.36], [-38.7, 86.98], [-38.9, 86.58], [-39.1, 86.18], [-39.3, 85.76], [-39.5, 85.33], [-39.7, 84.89], [-39.9, 84.43]];
  var ZONES = [
    {
      id: "mh-atsb",
      group: "mh370",
      name: "MH370 \xB7 underwater search area, 2014\u20132017",
      polys: MH_ATSB,
      circles: [],
      line: MH_ARC,
      lat: -36.5,
      lon: 91,
      dist: 2.3,
      color: "#ff8a3d",
      text: "Malaysia Airlines Flight 370 disappeared on 8 March 2014. Satellite data place its last contact on the '7th arc' (thin dashed line) in the southern Indian Ocean. Australia, Malaysia and China searched about 120,000 km\xB2 of seabed along the arc from 2014 to 2017 without finding the aircraft.",
      depth: "mostly about 3,000\u20134,500 m in the globe data"
    },
    {
      id: "mh-2018",
      group: "mh370",
      name: "MH370 \xB7 Ocean Infinity search, 2018",
      polys: MH_2018,
      circles: [],
      line: [],
      lat: -31,
      lon: 97,
      dist: 2.3,
      color: "#ffd23d",
      text: "In 2018 the private company Ocean Infinity searched further north along the 7th arc, including the area around 35.6\xB0S 92.8\xB0E that a 2017 drift study rated most likely. This search also ended without a find. A new Ocean Infinity search began in 2025.",
      depth: "mostly about 2,300\u20134,600 m in the globe data"
    },
    {
      id: "mh-radar",
      group: "mh370",
      name: "MH370 \xB7 last radar contact",
      polys: [],
      circles: [{ lat: 6.578, lon: 96.341, r: 45 }],
      line: [],
      lat: 6.578,
      lon: 96.341,
      dist: 1.8,
      color: "#ff5fa2",
      text: "The last military radar contact with MH370 was at 02:22 on 8 March 2014, about 10 nautical miles past waypoint MEKAR, north-west of Penang over the Andaman Sea. The circle marks the area around that last radar position, not a crash site.",
      depth: "about 1,000 m near the last radar position"
    },
    {
      id: "ae-howland",
      group: "earhart",
      name: "Earhart & Noonan \xB7 crashed and sank near Howland Island",
      polys: [],
      circles: [{ lat: 0.8072, lon: -176.6165, r: 160 }],
      line: [],
      lat: 0.8072,
      lon: -176.6165,
      dist: 2,
      color: "#ff8a3d",
      text: "On 2 July 1937 Amelia Earhart and navigator Fred Noonan disappeared on the leg from Lae, New Guinea, to Howland Island. The long-standing official view is that they ran out of fuel and ditched in the ocean near Howland. Howland Island itself is at the centre of the circle.",
      depth: "ocean around Howland is mostly about 5,000\u20135,500 m deep"
    },
    {
      id: "ae-niku",
      group: "earhart",
      name: "Earhart & Noonan \xB7 landed on Nikumaroro (Gardner Island)",
      polys: [],
      circles: [{ lat: -4.6756, lon: -174.5178, r: 90 }],
      line: [],
      lat: -4.6756,
      lon: -174.5178,
      dist: 2,
      color: "#ffd23d",
      text: "The International Group for Historic Aircraft Recovery (TIGHAR) has argued that the flight landed on the reef at Nikumaroro, then called Gardner Island, about 650 km south-east of Howland, and that the aircraft was later washed off the reef. Neither hypothesis has been confirmed.",
      depth: "the island is surrounded by deep ocean, mostly about 4,600\u20135,900 m"
    },
    {
      id: "bermuda",
      group: "bermuda",
      name: "Bermuda Triangle",
      polys: [[[25.76, -80.19], [32.3, -64.78], [18.47, -66.11]]],
      circles: [],
      line: [],
      lat: 25.51,
      lon: -70.36,
      dist: 2.2,
      color: "#ff6b6b",
      text: "The Bermuda Triangle is the area between Miami, Bermuda and San Juan, Puerto Rico. Flight 19, five US Navy torpedo bombers, disappeared here on 5 December 1945, and the collier USS Cyclops vanished in March 1918 with more than 300 people aboard; her wreck has never been found. Studies of incident records find no higher rate of losses here than in other busy stretches of ocean. The triangle includes the Puerto Rico Trench, the deepest part of the Atlantic.",
      depth: "from shallow banks to about 8,370 m in the Puerto Rico Trench in the globe data; most of the ocean inside is about 2,800\u20135,600 m"
    }
  ];
  function llVec(lat, lon) {
    const a = lat * RAD, o = lon * RAD;
    return [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)];
  }
  var vdot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function circleRing(lat, lon, rKm, n = 96) {
    const out = [];
    const d = rKm / 6371, p1 = lat * RAD, l1 = lon * RAD;
    for (let i = 0; i < n; i++) {
      const b = i / n * 2 * Math.PI;
      const p2 = Math.asin(Math.sin(p1) * Math.cos(d) + Math.cos(p1) * Math.sin(d) * Math.cos(b));
      const l2 = l1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(p1), Math.cos(d) - Math.sin(p1) * Math.sin(p2));
      out.push([p2 / RAD, (l2 / RAD + 540) % 360 - 180]);
    }
    return out;
  }
  function densifyRing(ring, step, closed) {
    const out = [];
    const n = closed ? ring.length : ring.length - 1;
    for (let i = 0; i < n; i++) {
      const a = llVec(ring[i][0], ring[i][1]), b = llVec(ring[(i + 1) % ring.length][0], ring[(i + 1) % ring.length][1]);
      const ang = Math.acos(clampN(vdot(a, b), -1, 1));
      const k = Math.max(1, Math.ceil(ang / RAD / step));
      for (let j = 0; j < k; j++) {
        const t = j / k;
        if (ang < 1e-9) {
          out.push(a);
          continue;
        }
        const s1 = Math.sin((1 - t) * ang) / Math.sin(ang), s2 = Math.sin(t * ang) / Math.sin(ang);
        out.push([a[0] * s1 + b[0] * s2, a[1] * s1 + b[1] * s2, a[2] * s1 + b[2] * s2]);
      }
    }
    if (!closed) out.push(llVec(ring[ring.length - 1][0], ring[ring.length - 1][1]));
    return out;
  }
  function clipCap(pts, eye) {
    const out = [];
    const n = pts.length;
    for (let i = 0; i < n; i++) {
      const a = pts[i], b = pts[(i + 1) % n];
      const fa = vdot(a, eye) - 1, fb = vdot(b, eye) - 1;
      if (fa >= 0) out.push(a);
      if (fa >= 0 !== fb >= 0) {
        const t = fa / (fa - fb);
        const m = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const l = Math.hypot(m[0], m[1], m[2]) || 1;
        out.push([m[0] / l, m[1] / l, m[2] / l]);
      }
    }
    return out;
  }
  function pointInRing(lat, lon, ring) {
    let inside = false;
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const yi = ring[i][0], xi = ring[i][1], yj = ring[j][0], xj = ring[j][1];
      if (yi > lat !== yj > lat && lon < (xj - xi) * (lat - yi) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  }
  function Globe(props) {
    const theme = (0, import_canvas.useGrokTheme)();
    const wrapRef = (0, import_canvas.useRef)(null);
    const mountRef = (0, import_canvas.useRef)(null);
    const flatRef = (0, import_canvas.useRef)(null);
    const markerRef = (0, import_canvas.useRef)(null);
    const tipRef = (0, import_canvas.useRef)(null);
    const overlayRef = (0, import_canvas.useRef)(null);
    const hoverMark = (0, import_canvas.useRef)("");
    const visibleLabels = (0, import_canvas.useRef)({});
    const projRef = (0, import_canvas.useRef)({ mode: "gl", w: 0, h: 0, mvp: null, eye: null });
    const drawOverlayRef = (0, import_canvas.useRef)(() => {
    });
    const [size, setSize] = (0, import_canvas.useState)({ w: 800, h: 560 });
    const [mode, setMode] = (0, import_canvas.useState)("init");
    const [tip, setTip] = (0, import_canvas.useState)("");
    const V = (0, import_canvas.useRef)({ lon0: -150, lat0: 15, dist: 3, vx: 0, vy: 0, drag: false, moved: 0, anim: null });
    const P = (0, import_canvas.useRef)(props);
    P.current = props;
    const S = (0, import_canvas.useRef)(null);
    const disp = (0, import_canvas.useRef)(null);
    const ptrs = (0, import_canvas.useRef)(/* @__PURE__ */ new Map());
    const pinch = (0, import_canvas.useRef)(0);
    const last = (0, import_canvas.useRef)({ x: 0, y: 0, t: 0 });
    const dirty = (0, import_canvas.useRef)(true);
    const hoverPos = (0, import_canvas.useRef)(null);
    (0, import_canvas.useEffect)(() => {
      const el = wrapRef.current;
      if (!el) return;
      const fit = () => {
        const w = el.clientWidth;
        setSize({ w, h: Math.round(clampN(w * 0.62, 360, 720)) });
        dirty.current = true;
      };
      fit();
      const ro = new ResizeObserver(fit);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);
    (0, import_canvas.useEffect)(() => {
      const p = props.pick;
      if (!p || p.key === 0 || !p.fly) return;
      const spot = SPOTS.find((s) => s.lat === p.lat && s.lon === p.lon);
      V.current.anim = { lon: p.lon, lat: p.lat, dist: p.dist ?? (spot ? spot.alt : 2) };
      V.current.vx = 0;
      V.current.vy = 0;
      dirty.current = true;
    }, [props.pick]);
    (0, import_canvas.useEffect)(() => {
      dirty.current = true;
      if (S.current && S.current.setExag) S.current.setExag(props.exag);
      if (flatRef.current) drawFlat();
    }, [props.exag]);
    (0, import_canvas.useEffect)(() => {
      if (!props.grid || disp.current) return;
      const g = props.grid;
      const t = setTimeout(() => {
        disp.current = { normal: buildDisplay(g, false), exag: buildDisplay(g, true), height: buildHeight(g) };
        if (S.current && S.current.upload) S.current.upload();
        drawFlat();
        dirty.current = true;
      }, 20);
      return () => clearTimeout(t);
    }, [props.grid]);
    (0, import_canvas.useEffect)(() => {
      let cancelled = false, raf = 0;
      const mount = mountRef.current;
      if (!mount) return;
      const canvas = document.createElement("canvas");
      const opts = { antialias: true, alpha: true, premultipliedAlpha: true };
      const gl = canvas.getContext("webgl2", opts) || canvas.getContext("webgl", opts);
      if (!gl) {
        setMode("2d");
        return;
      }
      canvas.style.display = "block";
      canvas.style.width = "100%";
      canvas.style.height = "100%";
      canvas.style.touchAction = "none";
      mount.appendChild(canvas);
      const compile = (type, src) => {
        const sh = gl.createShader(type);
        if (!sh) return null;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.warn("shader", gl.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };
      const program = (vs, fs) => {
        const v = compile(gl.VERTEX_SHADER, vs), fr = compile(gl.FRAGMENT_SHADER, fs);
        if (!v || !fr) return null;
        const p = gl.createProgram();
        if (!p) return null;
        gl.attachShader(p, v);
        gl.attachShader(p, fr);
        gl.linkProgram(p);
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
          console.warn("link", gl.getProgramInfoLog(p));
          return null;
        }
        return p;
      };
      const globeProg = program([
        "attribute vec3 aPos; attribute vec2 aUv;",
        "uniform mat4 uMVP; uniform sampler2D uHeight; uniform float uDisp;",
        "varying vec2 vUv;",
        "void main() {",
        "  vUv = aUv;",
        "  float h = texture2D(uHeight, aUv).r;",
        "  float e = (h * 20000.0 - 11000.0) / 6371000.0;",
        "  vec3 p = aPos * (1.0 + e * uDisp);",
        "  gl_Position = uMVP * vec4(p, 1.0);",
        "}"
      ].join("\n"), [
        "precision highp float;",
        "uniform sampler2D uMap; uniform sampler2D uHeight; uniform float uIceAge;",
        "varying vec2 vUv;",
        "void main() {",
        "  vec3 c = texture2D(uMap, vUv).rgb;",
        "  if (uIceAge > 0.5) {",
        "    float m = texture2D(uHeight, vUv).g;",
        "    float stripe = step(0.55, fract((gl_FragCoord.x + gl_FragCoord.y) / 7.0));",
        "    c = mix(c, vec3(0.86, 0.74, 0.43), smoothstep(0.35, 0.65, m) * (0.30 + 0.16 * stripe));",
        "  }",
        "  gl_FragColor = vec4(c, 1.0);",
        "}"
      ].join("\n"));
      const atmProg = program([
        "attribute vec3 aPos;",
        "uniform mat4 uMVP; uniform mat4 uMV;",
        "varying vec3 vN; varying vec3 vP;",
        "void main() { vN = mat3(uMV[0].xyz, uMV[1].xyz, uMV[2].xyz) * aPos; vec4 mv = uMV * vec4(aPos, 1.0); vP = mv.xyz; gl_Position = uMVP * vec4(aPos, 1.0); }"
      ].join("\n"), [
        "precision highp float;",
        "varying vec3 vN; varying vec3 vP;",
        "void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), 3.0); float a = f * 0.55; gl_FragColor = vec4(vec3(0.35, 0.62, 0.95) * a, a); }"
      ].join("\n"));
      if (!globeProg || !atmProg) {
        setMode("2d");
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        return;
      }
      const sphere = (radius, nx, ny) => {
        const pos = [], uv = [], idx = [];
        for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) {
          const u = i / nx, v = j / ny;
          const lat = (90 - v * 180) * RAD, lon = (-180 + u * 360) * RAD;
          pos.push(radius * Math.cos(lat) * Math.sin(lon), radius * Math.sin(lat), radius * Math.cos(lat) * Math.cos(lon));
          uv.push(u, v);
        }
        for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
          const p0 = j * (nx + 1) + i, p1 = p0 + 1, p2 = p0 + nx + 1, p3 = p2 + 1;
          idx.push(p0, p2, p1, p1, p2, p3);
        }
        const pb = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, pb);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pos), gl.STATIC_DRAW);
        const ub = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, ub);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW);
        const ib = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(idx), gl.STATIC_DRAW);
        return { pb, ub, ib, n: idx.length };
      };
      const ext32 = gl.getExtension("OES_element_index_uint");
      void ext32;
      const globeMesh = sphere(1, 384, 192);
      const atmMesh = sphere(1.035, 96, 48);
      const mkTex = (data, w, h) => {
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        const pot = (w & w - 1) === 0 && (h & h - 1) === 0;
        if (pot) {
          gl.generateMipmap(gl.TEXTURE_2D);
          gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        return t;
      };
      let mapTex = mkTex(new Uint8Array([10, 30, 60, 255]), 1, 1);
      let heightTex = mkTex(new Uint8Array([Math.round(11e3 / 2e4 * 255), 0, 0, 255]), 1, 1);
      let dispAmt = 0;
      const upload = () => {
        const d = disp.current;
        if (!d) return;
        if (mapTex) gl.deleteTexture(mapTex);
        if (heightTex) gl.deleteTexture(heightTex);
        mapTex = mkTex(P.current.exag ? d.exag : d.normal, DW, DH);
        heightTex = mkTex(d.height, DW, DH);
        dispAmt = P.current.exag ? 45 : 0;
        dirty.current = true;
      };
      const setExag = (on) => {
        const d = disp.current;
        if (!d) return;
        if (mapTex) gl.deleteTexture(mapTex);
        mapTex = mkTex(on ? d.exag : d.normal, DW, DH);
        dispAmt = on ? 45 : 0;
        dirty.current = true;
      };
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
      const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
      const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const norm = (a) => {
        const l = Math.hypot(a[0], a[1], a[2]) || 1;
        return [a[0] / l, a[1] / l, a[2] / l];
      };
      const mul = (a, b) => {
        const o = new Array(16).fill(0);
        for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
          let s = 0;
          for (let k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k];
          o[c * 4 + r] = s;
        }
        return o;
      };
      const perspective = (fovy, aspect, near, far) => {
        const f = 1 / Math.tan(fovy / 2), nf = 1 / (near - far);
        return [f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0];
      };
      const lookAt = (eye, target, up) => {
        const z = norm(sub(eye, target)), x = norm(cross(up, z)), y = cross(z, x);
        return [x[0], y[0], z[0], 0, x[1], y[1], z[1], 0, x[2], y[2], z[2], 0, -dot(x, eye), -dot(y, eye), -dot(z, eye), 1];
      };
      const camState = { eye: [0, 0, 3], right: [1, 0, 0], up: [0, 1, 0], fwd: [0, 0, -1], aspect: 1, tanHalf: Math.tan(19 * RAD), mvp: new Array(16).fill(0) };
      S.current = {
        upload,
        setExag,
        canvas,
        cam: camState,
        dispose: () => {
          const e = gl.getExtension("WEBGL_lose_context");
          if (e) e.loseContext();
        }
      };
      if (disp.current) upload();
      setMode("gl");
      const drawMesh = (m, prog, withUv) => {
        const aPos = gl.getAttribLocation(prog, "aPos");
        gl.bindBuffer(gl.ARRAY_BUFFER, m.pb);
        gl.enableVertexAttribArray(aPos);
        gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);
        const aUv = withUv ? gl.getAttribLocation(prog, "aUv") : -1;
        if (aUv >= 0) {
          gl.bindBuffer(gl.ARRAY_BUFFER, m.ub);
          gl.enableVertexAttribArray(aUv);
          gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 0, 0);
        }
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib);
        gl.drawElements(gl.TRIANGLES, m.n, gl.UNSIGNED_INT, 0);
        if (aUv >= 0) gl.disableVertexAttribArray(aUv);
        gl.disableVertexAttribArray(aPos);
      };
      let prev = performance.now();
      const loop = (now) => {
        if (cancelled) return;
        raf = requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - prev) / 1e3);
        prev = now;
        const v = V.current;
        if (v.anim) {
          const dl = (v.anim.lon - v.lon0 + 540) % 360 - 180;
          const k = 1 - Math.pow(2e-3, dt);
          v.lon0 += dl * k;
          v.lat0 += (v.anim.lat - v.lat0) * k;
          v.dist += (v.anim.dist - v.dist) * k;
          if (Math.abs(dl) < 0.05 && Math.abs(v.anim.lat - v.lat0) < 0.05 && Math.abs(v.anim.dist - v.dist) < 2e-3) {
            v.lon0 = v.anim.lon;
            v.lat0 = v.anim.lat;
            v.dist = v.anim.dist;
            v.anim = null;
          }
          dirty.current = true;
        } else if (!v.drag) {
          if (Math.abs(v.vx) > 0.01 || Math.abs(v.vy) > 0.01) {
            v.lon0 -= v.vx * dt;
            v.lat0 += v.vy * dt;
            const decay = Math.pow(0.05, dt);
            v.vx *= decay;
            v.vy *= decay;
            dirty.current = true;
          } else if (P.current.spin) {
            v.lon0 += 4 * dt;
            dirty.current = true;
          }
        }
        v.lat0 = clampN(v.lat0, -85, 85);
        v.lon0 = (v.lon0 + 540) % 360 - 180;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const cw = Math.round(mount.clientWidth * dpr), ch = Math.round(mount.clientHeight * dpr);
        if (cw === 0 || ch === 0) return;
        if (canvas.width !== cw || canvas.height !== ch) {
          canvas.width = cw;
          canvas.height = ch;
          dirty.current = true;
        }
        if (!dirty.current) return;
        dirty.current = false;
        const w = mount.clientWidth, h = mount.clientHeight;
        const la = v.lat0 * RAD, lo = v.lon0 * RAD;
        const eye = [v.dist * Math.cos(la) * Math.sin(lo), v.dist * Math.sin(la), v.dist * Math.cos(la) * Math.cos(lo)];
        const view = lookAt(eye, [0, 0, 0], [0, 1, 0]);
        const proj = perspective(38 * RAD, w / h, 0.01, 50);
        const mvp = mul(proj, view);
        camState.eye = eye;
        camState.fwd = norm([-eye[0], -eye[1], -eye[2]]);
        camState.right = norm(cross(camState.fwd, [0, 1, 0]));
        camState.up = cross(camState.right, camState.fwd);
        camState.aspect = w / h;
        camState.mvp = mvp;
        projRef.current = { mode: "gl", w, h, mvp, eye };
        gl.viewport(0, 0, cw, ch);
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST);
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
        gl.useProgram(globeProg);
        gl.uniformMatrix4fv(gl.getUniformLocation(globeProg, "uMVP"), false, new Float32Array(mvp));
        gl.uniform1f(gl.getUniformLocation(globeProg, "uDisp"), dispAmt);
        gl.uniform1f(gl.getUniformLocation(globeProg, "uIceAge"), P.current.iceAge ? 1 : 0);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, mapTex);
        gl.uniform1i(gl.getUniformLocation(globeProg, "uMap"), 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, heightTex);
        gl.uniform1i(gl.getUniformLocation(globeProg, "uHeight"), 1);
        drawMesh(globeMesh, globeProg, true);
        gl.useProgram(atmProg);
        const amvp = mul(proj, view);
        gl.uniformMatrix4fv(gl.getUniformLocation(atmProg, "uMVP"), false, new Float32Array(amvp));
        gl.uniformMatrix4fv(gl.getUniformLocation(atmProg, "uMV"), false, new Float32Array(view));
        gl.cullFace(gl.FRONT);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
        drawMesh(atmMesh, atmProg, false);
        gl.depthMask(true);
        gl.disable(gl.BLEND);
        gl.cullFace(gl.BACK);
        const mr = markerRef.current;
        if (mr) {
          const pk = P.current.pick;
          if (pk) {
            const pla = pk.lat * RAD, plo = pk.lon * RAD;
            const p = [1.004 * Math.cos(pla) * Math.sin(plo), 1.004 * Math.sin(pla), 1.004 * Math.cos(pla) * Math.cos(plo)];
            const cx = mvp[0] * p[0] + mvp[4] * p[1] + mvp[8] * p[2] + mvp[12];
            const cy = mvp[1] * p[0] + mvp[5] * p[1] + mvp[9] * p[2] + mvp[13];
            const cw4 = mvp[3] * p[0] + mvp[7] * p[1] + mvp[11] * p[2] + mvp[15];
            const facing = dot(norm(p), norm(eye)) > 1 / v.dist;
            if (facing && cw4 > 0) {
              mr.style.display = "block";
              mr.style.left = (cx / cw4 + 1) / 2 * w + "px";
              mr.style.top = (1 - cy / cw4) / 2 * h + "px";
            } else mr.style.display = "none";
          } else mr.style.display = "none";
        }
        drawOverlayRef.current();
      };
      raf = requestAnimationFrame(loop);
      return () => {
        cancelled = true;
        cancelAnimationFrame(raf);
        const s = S.current;
        if (s && s.dispose) s.dispose();
        if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
        S.current = null;
      };
    }, []);
    function screenToLL(clientX, clientY) {
      const el = wrapRef.current;
      if (!el) return null;
      const rect = el.getBoundingClientRect();
      const sx = clientX - rect.left, sy = clientY - rect.top;
      const w = rect.width, h = rect.height;
      if (mode === "2d") {
        return { lon: sx / w * 360 - 180, lat: 90 - sy / h * 180 };
      }
      const s = S.current;
      if (!s || !s.cam) return null;
      const c = s.cam;
      const ndcX = sx / w * 2 - 1, ndcY = 1 - sy / h * 2;
      const ax = ndcX * c.tanHalf * c.aspect, ay = ndcY * c.tanHalf;
      const d0 = [c.fwd[0] + c.right[0] * ax + c.up[0] * ay, c.fwd[1] + c.right[1] * ax + c.up[1] * ay, c.fwd[2] + c.right[2] * ax + c.up[2] * ay];
      const dl = Math.hypot(d0[0], d0[1], d0[2]);
      const d = [d0[0] / dl, d0[1] / dl, d0[2] / dl];
      const o = c.eye;
      const bq = o[0] * d[0] + o[1] * d[1] + o[2] * d[2];
      const cq = o[0] * o[0] + o[1] * o[1] + o[2] * o[2] - 1;
      const disc = bq * bq - cq;
      if (disc < 0) return null;
      const t = -bq - Math.sqrt(disc);
      if (t < 0) return null;
      const p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t];
      const pl = Math.hypot(p[0], p[1], p[2]);
      const lat = Math.asin(clampN(p[1] / pl, -1, 1)) / RAD;
      const lon = Math.atan2(p[0], p[2]) / RAD;
      return { lat, lon };
    }
    const zoneRings = (0, import_canvas.useMemo)(() => ZONES.map((z) => ({
      fills: z.polys.map((p) => densifyRing(p, 0.6, true)).concat(z.circles.map((c) => densifyRing(circleRing(c.lat, c.lon, c.r), 0.6, true))),
      outlines: z.polys.map((p) => densifyRing(p, 0.6, true)),
      circles: z.circles.map((c) => densifyRing(circleRing(c.lat, c.lon, c.r), 0.6, true)),
      line: z.line.length ? densifyRing(z.line, 0.6, false) : [],
      llRings: z.polys.concat(z.circles.map((c) => circleRing(c.lat, c.lon, c.r)))
    })), []);
    function projectPt(p, pr) {
      if (pr.mode === "2d" || !pr.mvp || !pr.eye) {
        const lat = Math.asin(clampN(p[1], -1, 1)) / RAD, lon = Math.atan2(p[0], p[2]) / RAD;
        return { x: (lon + 180) / 360 * pr.w, y: (90 - lat) / 180 * pr.h, vis: true };
      }
      const m = pr.mvp;
      const q = [p[0] * 1.003, p[1] * 1.003, p[2] * 1.003];
      const cx = m[0] * q[0] + m[4] * q[1] + m[8] * q[2] + m[12];
      const cy = m[1] * q[0] + m[5] * q[1] + m[9] * q[2] + m[13];
      const cw = m[3] * q[0] + m[7] * q[1] + m[11] * q[2] + m[15];
      const dist = Math.hypot(pr.eye[0], pr.eye[1], pr.eye[2]);
      const facing = vdot(p, pr.eye) / dist > 1 / dist;
      return { x: (cx / cw + 1) / 2 * pr.w, y: (1 - cy / cw) / 2 * pr.h, vis: facing && cw > 0 };
    }
    function capVec() {
      const pr = projRef.current;
      if (pr.mode === "2d" || !pr.eye) return null;
      return [pr.eye[0], pr.eye[1], pr.eye[2]];
    }
    function traceRing(x, pts, pr, closed) {
      let started = false;
      const seq = closed ? pts.concat([pts[0]]) : pts;
      for (const p of seq) {
        const q = projectPt(p, pr);
        if (!q.vis) {
          started = false;
          continue;
        }
        if (!started) {
          x.moveTo(q.x, q.y);
          started = true;
        } else x.lineTo(q.x, q.y);
      }
    }
    function drawOverlay() {
      const c = overlayRef.current;
      const wrap = wrapRef.current;
      if (!c || !wrap) return;
      const w = wrap.clientWidth, h = wrap.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) {
        c.width = Math.round(w * dpr);
        c.height = Math.round(h * dpr);
      }
      const x = c.getContext("2d");
      if (!x) return;
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      x.clearRect(0, 0, w, h);
      const pr = projRef.current;
      if (!pr.w) return;
      const P0 = P.current;
      const cap = capVec();
      x.font = "600 12px " + theme.font.family;
      x.textBaseline = "middle";
      const label = (t, px, py, color) => {
        x.lineWidth = 3;
        x.strokeStyle = "rgba(0,0,0,0.75)";
        x.lineJoin = "round";
        x.strokeText(t, px, py);
        x.fillStyle = color;
        x.fillText(t, px, py);
      };
      if (P0.missing) {
        ZONES.forEach((z, zi) => {
          const R = zoneRings[zi];
          const selected = !!P0.sel && P0.sel.kind === "zone" && P0.sel.id === z.id;
          x.beginPath();
          for (const ring of R.fills) {
            const clipped = cap ? clipCap(ring, cap) : ring;
            if (clipped.length < 3) continue;
            clipped.forEach((p, i) => {
              const q2 = projectPt(p, pr);
              if (i === 0) x.moveTo(q2.x, q2.y);
              else x.lineTo(q2.x, q2.y);
            });
            x.closePath();
          }
          x.fillStyle = z.color;
          x.globalAlpha = selected ? 0.5 : 0.32;
          x.fill();
          x.globalAlpha = 1;
          x.beginPath();
          for (const ring of R.outlines.concat(R.circles)) {
            if (cap) {
              const clipped = clipCap(ring, cap);
              if (clipped.length >= 2) clipped.concat([clipped[0]]).forEach((p, i) => {
                const q2 = projectPt(p, pr);
                if (i === 0) x.moveTo(q2.x, q2.y);
                else x.lineTo(q2.x, q2.y);
              });
            } else traceRing(x, ring, pr, true);
          }
          x.strokeStyle = z.color;
          x.lineWidth = selected ? 3 : 1.8;
          x.stroke();
          if (R.line.length) {
            x.beginPath();
            traceRing(x, R.line, pr, false);
            x.setLineDash([5, 4]);
            x.strokeStyle = "#fff4e0";
            x.lineWidth = 1.4;
            x.stroke();
            x.setLineDash([]);
          }
          const lp = llVec(z.lat, z.lon);
          const q = projectPt(lp, pr);
          if (q.vis) {
            const short = z.id === "mh-atsb" ? "MH370 search 2014\u201317" : z.id === "mh-2018" ? "MH370 search 2018" : z.id === "mh-radar" ? "Last radar contact" : z.id === "ae-howland" ? "Howland Island" : z.id === "bermuda" ? "Bermuda Triangle" : "Nikumaroro";
            if (z.id === "ae-howland") label(short, q.x - x.measureText(short).width - 12, q.y - 20, "#fff4e0");
            else label(short, q.x + 6, q.y - 10, "#fff4e0");
          }
        });
      }
      if (P0.wrecks || P0.missing) {
        const nw = positionLinePoint(337, 130), se = positionLinePoint(157, 130);
        x.beginPath();
        traceRing(x, densifyRing([nw, [0.8072, -176.6165], se], 0.4, false), pr, false);
        x.setLineDash([6, 4]);
        x.strokeStyle = "rgba(20,0,15,0.65)";
        x.lineWidth = 4;
        x.stroke();
        x.strokeStyle = "#ff8ad8";
        x.lineWidth = 2;
        x.stroke();
        x.setLineDash([]);
        const a = projectPt(llVec(nw[0], nw[1]), pr), b = projectPt(llVec(se[0], se[1]), pr);
        if (a.vis) label("337\xB0", a.x + 5, a.y - 6, "#ffb3e6");
        if (b.vis) label("157\xB0", b.x + 5, b.y + 6, "#ffb3e6");
      }
      const zoomed = pr.mode === "gl" && V.current.dist <= 1.85;
      const visibleMarks = [];
      visibleLabels.current = {};
      for (const wk of WRECKS) {
        if (!landmarkVisible(wk, P0.wrecks, P0.missing, P0.eras)) continue;
        const q = projectPt(llVec(wk.lat, wk.lon), pr);
        if (!q.vis) continue;
        visibleMarks.push({ wk, x: q.x, y: q.y });
        const selected = !!P0.sel && P0.sel.kind === "wreck" && P0.sel.id === wk.id;
        const hovered = hoverMark.current === wk.id;
        const color = eraColor(wk);
        const r = selected ? 7 : hovered ? 6 : 4;
        if (wk.unconfirmed) {
          x.beginPath();
          const ring = circleRing(wk.lat, wk.lon, wk.id === "santamaria" ? 22 : 10, 48).map((p) => llVec(p[0], p[1]));
          traceRing(x, ring, pr, true);
          x.setLineDash([4, 3]);
          x.strokeStyle = color;
          x.lineWidth = 1.5;
          x.stroke();
          x.setLineDash([]);
        }
        x.beginPath();
        if (wk.id === "earhart" || wk.unconfirmed) x.arc(q.x, q.y, r + 1, 0, Math.PI * 2);
        else {
          x.moveTo(q.x, q.y - r);
          x.lineTo(q.x + r, q.y);
          x.lineTo(q.x, q.y + r);
          x.lineTo(q.x - r, q.y);
          x.closePath();
        }
        x.fillStyle = selected ? "#ffffff" : wk.unconfirmed ? "rgba(20,15,5,0.8)" : color;
        x.fill();
        x.lineWidth = wk.unconfirmed ? 2 : 1.4;
        x.strokeStyle = wk.unconfirmed ? color : "#1a0500";
        x.stroke();
        if (selected) {
          x.beginPath();
          x.arc(q.x, q.y, r + 5, 0, Math.PI * 2);
          x.strokeStyle = color;
          x.lineWidth = 2;
          x.stroke();
        }
      }
      const priority = (wk) => hoverMark.current === wk.id ? 0 : !!P0.sel && P0.sel.kind === "wreck" && P0.sel.id === wk.id ? 1 : 2;
      visibleMarks.sort((a, b) => priority(a.wk) - priority(b.wk));
      const placed = [];
      for (const m of visibleMarks) {
        const prty = priority(m.wk);
        if (!zoomed && prty === 2) continue;
        const tw = x.measureText(m.wk.short).width;
        const lx = m.x + (prty === 1 ? 11 : 9), ly = m.y;
        const box = { x: lx - 2, y: ly - 8, w: tw + 4, h: 16 };
        const clash = placed.some((o) => box.x < o.x + o.w && box.x + box.w > o.x && box.y < o.y + o.h && box.y + box.h > o.y);
        if (clash && prty === 2) continue;
        placed.push(box);
        label(m.wk.short, lx, ly, "#ffffff");
        visibleLabels.current[m.wk.id] = box;
      }
    }
    drawOverlayRef.current = drawOverlay;
    (0, import_canvas.useEffect)(() => {
      dirty.current = true;
      drawOverlayRef.current();
      if (mode === "2d") drawFlat();
    }, [props.wrecks, props.missing, props.sel, props.eras, mode]);
    function hitOverlay(clientX, clientY) {
      const wrap = wrapRef.current;
      if (!wrap) return null;
      const rect = wrap.getBoundingClientRect();
      const sx = clientX - rect.left, sy = clientY - rect.top;
      const pr = projRef.current;
      const P0 = P.current;
      let nearest = null;
      let best = 23;
      for (const wk of WRECKS) {
        if (!landmarkVisible(wk, P0.wrecks, P0.missing, P0.eras)) continue;
        const q = projectPt(llVec(wk.lat, wk.lon), pr);
        if (!q.vis) continue;
        let distance = Math.hypot(q.x - sx, q.y - sy);
        const lb = visibleLabels.current[wk.id];
        if (lb && sx >= lb.x && sx <= lb.x + lb.w && sy >= lb.y && sy <= lb.y + lb.h) distance = Math.min(distance, 21);
        if (distance < best) {
          best = distance;
          nearest = wk;
        }
      }
      if (nearest) return { sel: { kind: "wreck", id: nearest.id }, lat: nearest.lat, lon: nearest.lon, dist: nearest.dist };
      if (P0.missing) {
        const ll = screenToLL(clientX, clientY);
        if (!ll) return null;
        for (let zi = ZONES.length - 1; zi >= 0; zi--) {
          const z = ZONES[zi];
          if (zoneRings[zi].llRings.some((ring) => pointInRing(ll.lat, ll.lon, ring))) return { sel: { kind: "zone", id: z.id }, lat: ll.lat, lon: ll.lon, dist: 0 };
        }
      }
      return null;
    }
    function drawFlat() {
      const c = flatRef.current;
      const d = disp.current;
      if (!c || !d) return;
      c.width = DW;
      c.height = DH;
      const x = c.getContext("2d");
      if (!x) return;
      const img = x.createImageData(DW, DH);
      img.data.set(P.current.exag ? d.exag : d.normal);
      if (P.current.iceAge) {
        for (let o = 0; o < img.data.length; o += 4) if (d.height[o + 1] > 127) {
          img.data[o] = img.data[o] * 0.62 + 219 * 0.38;
          img.data[o + 1] = img.data[o + 1] * 0.62 + 189 * 0.38;
          img.data[o + 2] = img.data[o + 2] * 0.62 + 110 * 0.38;
        }
      }
      x.putImageData(img, 0, 0);
      projRef.current = { mode: "2d", w: c.clientWidth || DW, h: c.clientHeight || DH, mvp: null, eye: null };
      const pk = P.current.pick;
      if (pk) {
        const px = (pk.lon + 180) / 360 * DW, py = (90 - pk.lat) / 180 * DH;
        x.strokeStyle = "#ffb020";
        x.lineWidth = 6;
        x.beginPath();
        x.arc(px, py, 22, 0, Math.PI * 2);
        x.stroke();
      }
    }
    (0, import_canvas.useEffect)(() => {
      if (mode === "2d") drawFlat();
    }, [mode, props.pick, props.grid]);
    (0, import_canvas.useEffect)(() => {
      dirty.current = true;
      if (mode === "2d") drawFlat();
    }, [props.iceAge, mode]);
    (0, import_canvas.useEffect)(() => {
      if (mode !== "2d") return;
      const c = overlayRef.current, f = flatRef.current;
      if (!c || !f) return;
      projRef.current = { mode: "2d", w: f.clientWidth, h: f.clientHeight, mvp: null, eye: null };
      drawOverlayRef.current();
    });
    const onDown = (e) => {
      const el = e.currentTarget;
      try {
        el.setPointerCapture(e.nativeEvent.pointerId);
      } catch (err) {
      }
      ptrs.current.set(e.nativeEvent.pointerId, { x: e.clientX, y: e.clientY });
      const v = V.current;
      v.anim = null;
      if (ptrs.current.size === 1) {
        v.drag = true;
        v.moved = 0;
        v.vx = 0;
        v.vy = 0;
        last.current = { x: e.clientX, y: e.clientY, t: performance.now() };
      }
      if (ptrs.current.size === 2) {
        const pts = Array.from(ptrs.current.values());
        pinch.current = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
        v.moved = 100;
      }
    };
    const onMove = (e) => {
      const v = V.current;
      const id = e.nativeEvent.pointerId;
      if (ptrs.current.has(id)) {
        const prev = ptrs.current.get(id);
        ptrs.current.set(id, { x: e.clientX, y: e.clientY });
        if (ptrs.current.size === 2) {
          const pts = Array.from(ptrs.current.values());
          const d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
          if (pinch.current > 0 && d > 0) {
            v.dist = clampN(v.dist * (pinch.current / d), 1.12, 6);
            dirty.current = true;
          }
          pinch.current = d;
          return;
        }
        const dx = e.clientX - prev.x, dy = e.clientY - prev.y;
        v.moved += Math.abs(dx) + Math.abs(dy);
        if (v.moved > 3 && mode === "gl") {
          const k = 0.25 * (v.dist - 1) / 1.6 + 0.02;
          v.lon0 -= dx * k;
          v.lat0 += dy * k;
          const now = performance.now();
          const dt = Math.max(1, now - last.current.t) / 1e3;
          v.vx = 0.7 * v.vx + 0.3 * (dx * k) / dt;
          v.vy = 0.7 * v.vy + 0.3 * (dy * k) / dt;
          last.current = { x: e.clientX, y: e.clientY, t: now };
          dirty.current = true;
        }
        return;
      }
      if (e.nativeEvent.pointerType === "touch") return;
      hoverPos.current = { x: e.clientX, y: e.clientY };
      const g = P.current.grid;
      const ll = screenToLL(e.clientX, e.clientY);
      const tipEl = tipRef.current;
      const hoverHit = hitOverlay(e.clientX, e.clientY);
      const hoverId = hoverHit && hoverHit.sel.kind === "wreck" ? hoverHit.sel.id : "";
      if (hoverMark.current !== hoverId) {
        hoverMark.current = hoverId;
        dirty.current = true;
        if (mode === "2d") drawOverlayRef.current();
      }
      if (!g || !ll) {
        setTip("");
        return;
      }
      const r = readPoint(g, ll.lat, ll.lon);
      let s = fmtLL(r.lat, r.lon) + " \xB7 ";
      const hovered = hoverHit;
      const hoveredWreck = hovered && hovered.sel.kind === "wreck" ? WRECKS.find((w) => w.id === hovered.sel.id) : void 0;
      if (hoveredWreck) {
        const d = PUBLISHED_DEPTHS[hoveredWreck.id];
        s = hoveredWreck.short + " \xB7 " + d.water + " \xB7 " + (d.ft ? d.m + " (" + d.ft + ")" : "depth unknown");
      } else if (r.cls === 1) s += r.elev >= 0 ? "Land, " + fmtInt(r.elev) + " m above sea level" : "Land, " + fmtInt(-r.elev) + " m below sea level";
      else if (r.cls === 2) s += "Lake / inland water, bed or surface " + fmtInt(r.elev) + " m";
      else s += "Depth " + fmtInt(Math.max(0, -r.elev)) + " m";
      setTip(s);
      if (tipEl) {
        const rect = wrapRef.current.getBoundingClientRect();
        tipEl.style.left = Math.min(rect.width - 250, e.clientX - rect.left + 14) + "px";
        tipEl.style.top = e.clientY - rect.top + 16 + "px";
      }
    };
    const onUp = (e) => {
      const v = V.current;
      const wasSingle = ptrs.current.size === 1;
      ptrs.current.delete(e.nativeEvent.pointerId);
      if (ptrs.current.size < 2) pinch.current = 0;
      if (ptrs.current.size === 0) {
        v.drag = false;
        if (performance.now() - last.current.t > 80) {
          v.vx = 0;
          v.vy = 0;
        }
        if (wasSingle && v.moved <= 4) {
          const hit = hitOverlay(e.clientX, e.clientY);
          if (hit && P.current.grid) {
            P.current.onSelect(hit.sel, hit.lat, hit.lon);
            dirty.current = true;
          } else {
            const ll = screenToLL(e.clientX, e.clientY);
            if (ll && P.current.grid) {
              P.current.onPick(ll.lat, ll.lon);
              dirty.current = true;
            }
          }
        }
      }
    };
    const onLeave = () => {
      setTip("");
      if (hoverMark.current) {
        hoverMark.current = "";
        dirty.current = true;
        if (mode === "2d") drawOverlayRef.current();
      }
    };
    (0, import_canvas.useEffect)(() => {
      const el = wrapRef.current;
      if (!el) return;
      const onWheel = (ev) => {
        if (mode !== "gl") return;
        ev.preventDefault();
        const v = V.current;
        v.anim = null;
        const f = Math.exp(ev.deltaY * (ev.deltaMode === 1 ? 0.03 : 15e-4));
        v.dist = clampN(1 + (v.dist - 1) * f, 1.12, 6);
        dirty.current = true;
      };
      el.addEventListener("wheel", onWheel, { passive: false });
      return () => el.removeEventListener("wheel", onWheel);
    }, [mode]);
    const zoomBy = (f) => {
      const v = V.current;
      v.anim = null;
      v.dist = clampN(1 + (v.dist - 1) * f, 1.12, 6);
      dirty.current = true;
    };
    const resetView = () => {
      const v = V.current;
      v.anim = { lon: -150, lat: 15, dist: 3 };
      dirty.current = true;
    };
    const btn = { width: 34, height: 34, borderRadius: 8, border: "1px solid rgba(255,255,255,0.25)", background: "rgba(8,16,32,0.72)", color: "#fff", fontSize: 18, cursor: "pointer", fontFamily: theme.font.family, lineHeight: "30px", padding: 0 };
    return /* @__PURE__ */ React.createElement(
      "div",
      {
        ref: wrapRef,
        onPointerDown: onDown,
        onPointerMove: onMove,
        onPointerUp: onUp,
        onPointerCancel: onUp,
        onPointerLeave: onLeave,
        style: { position: "relative", width: "100%", height: size.h, overflow: "hidden", borderRadius: 12, background: "radial-gradient(ellipse at center, #0b1730 0%, #050a16 70%, #02040a 100%)", cursor: V.current.drag ? "grabbing" : "grab", touchAction: "none", userSelect: "none" }
      },
      /* @__PURE__ */ React.createElement("div", { ref: mountRef, style: { position: "absolute", inset: 0, display: mode === "2d" ? "none" : "block" } }),
      mode === "2d" ? /* @__PURE__ */ React.createElement("canvas", { ref: flatRef, style: { position: "absolute", inset: 0, width: "100%", height: "100%" } }) : null,
      /* @__PURE__ */ React.createElement("canvas", { ref: overlayRef, style: { position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none" } }),
      /* @__PURE__ */ React.createElement("div", { ref: markerRef, style: { position: "absolute", display: "none", width: 18, height: 18, marginLeft: -9, marginTop: -9, borderRadius: 9, border: "2px solid #ffb020", boxShadow: "0 0 0 2px rgba(0,0,0,0.6), 0 0 10px rgba(255,176,32,0.9)", pointerEvents: "none" } }),
      tip ? /* @__PURE__ */ React.createElement("div", { ref: tipRef, style: { position: "absolute", pointerEvents: "none", background: "rgba(5,10,22,0.85)", color: "#fff", fontSize: 12, padding: "4px 8px", borderRadius: 6, fontFamily: theme.font.family, whiteSpace: "nowrap", maxWidth: 320, overflow: "hidden" } }, tip) : null,
      mode === "gl" ? /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", right: 10, top: 10, display: "flex", flexDirection: "column", gap: 6 }, onPointerDown: (e) => e.stopPropagation() }, /* @__PURE__ */ React.createElement("button", { style: btn, "aria-label": "Zoom in", onClick: () => zoomBy(0.7) }, "+"), /* @__PURE__ */ React.createElement("button", { style: btn, "aria-label": "Zoom out", onClick: () => zoomBy(1.4) }, "\u2212"), /* @__PURE__ */ React.createElement("button", { style: { ...btn, fontSize: 11 }, "aria-label": "Reset view", onClick: resetView }, "\u27F2")) : null,
      /* @__PURE__ */ React.createElement("div", { style: { position: "absolute", left: 10, bottom: 8, color: "rgba(255,255,255,0.75)", fontSize: 12, fontFamily: theme.font.family, pointerEvents: "none" } }, mode === "2d" ? "Flat map view (3D not available here) \xB7 click anywhere to read the depth" : "Drag to rotate \xB7 scroll or pinch to zoom \xB7 click to read the depth")
    );
  }
  function Legend() {
    const theme = (0, import_canvas.useGrokTheme)();
    const ref = (0, import_canvas.useRef)(null);
    (0, import_canvas.useEffect)(() => {
      const c = ref.current;
      if (!c) return;
      const W = 600, H = 18;
      c.width = W;
      c.height = H;
      const x = c.getContext("2d");
      if (!x) return;
      for (let i = 0; i < W; i++) {
        const d = i / (W - 1) * 11e3;
        const col = ramp(OCEAN_STOPS, d);
        x.fillStyle = "rgb(" + Math.round(col[0]) + "," + Math.round(col[1]) + "," + Math.round(col[2]) + ")";
        x.fillRect(i, 0, 1, H);
      }
    }, []);
    const ticks = [0, 1e3, 2e3, 3e3, 4e3, 5e3, 6e3, 8e3, 1e4];
    const land = [0, 1e3, 3e3, 6e3];
    return /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start", fontFamily: theme.font.family, color: theme.text.secondary, fontSize: 12 } }, /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 420px", minWidth: 280 } }, /* @__PURE__ */ React.createElement("div", { style: { marginBottom: 4, color: theme.text.primary } }, "Ocean depth"), /* @__PURE__ */ React.createElement("canvas", { ref, style: { width: "100%", height: 18, display: "block", borderRadius: 4 } }), /* @__PURE__ */ React.createElement("div", { style: { position: "relative", height: 32, marginTop: 2 } }, ticks.map((t) => /* @__PURE__ */ React.createElement("div", { key: t, style: { position: "absolute", left: t / 11e3 * 100 + "%", transform: t === 0 ? "none" : t >= 1e4 ? "translateX(-100%)" : "translateX(-50%)", textAlign: "center", whiteSpace: "nowrap" } }, /* @__PURE__ */ React.createElement("div", null, fmtInt(t), " m"), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.tertiary } }, fmtInt(t * FT), " ft"))))), /* @__PURE__ */ React.createElement("div", { style: { flex: "0 1 260px" } }, /* @__PURE__ */ React.createElement("div", { style: { marginBottom: 4, color: theme.text.primary } }, "Land elevation"), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", height: 18, borderRadius: 4, overflow: "hidden" } }, land.map((t) => {
      const c = ramp(LAND_STOPS, t + 1);
      return /* @__PURE__ */ React.createElement("div", { key: t, style: { flex: 1, background: "rgb(" + Math.round(c[0]) + "," + Math.round(c[1]) + "," + Math.round(c[2]) + ")" } });
    })), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", justifyContent: "space-between", marginTop: 2 } }, /* @__PURE__ */ React.createElement("span", null, "0 m"), /* @__PURE__ */ React.createElement("span", null, "1,000 m"), /* @__PURE__ */ React.createElement("span", null, "3,000 m"), /* @__PURE__ */ React.createElement("span", null, "6,000 m+"))));
  }
  function gridDepthText(r) {
    if (!r) return "still loading";
    if (r.cls === 1) return "the grid marks this point as land" + (r.elev >= 0 ? ", " + fmtInt(r.elev) + " m above sea level" : ", " + fmtInt(-r.elev) + " m below sea level");
    const d = Math.max(0, -r.elev);
    return fmtInt(d) + " m (" + fmtInt(d * FT) + " ft)";
  }
  var LAMBECK_CURVE = [[0, 0], [122, -0.16], [192, -0.16], [296, -0.16], [365, -0.16], [435, -0.16], [504, -0.17], [574, -0.17], [643, -0.17], [712, -0.18], [782, -0.18], [851, -0.19], [921, -0.19], [990, -0.2], [1060, -0.2], [1129, -0.2], [1199, -0.21], [1268, -0.21], [1372, -0.22], [1442, -0.22], [1511, -0.23], [1581, -0.23], [1650, -0.24], [1720, -0.24], [1789, -0.24], [1859, -0.25], [1928, -0.25], [1997, -0.26], [2067, -0.26], [2136, -0.27], [2206, -0.27], [2275, -0.27], [2345, -0.28], [2414, -0.29], [2484, -0.32], [2553, -0.35], [2623, -0.38], [2692, -0.41], [2762, -0.44], [2831, -0.47], [2901, -0.51], [2970, -0.54], [3039, -0.57], [3109, -0.6], [3178, -0.63], [3248, -0.67], [3317, -0.7], [3387, -0.73], [3456, -0.76], [3526, -0.8], [3595, -0.83], [3665, -0.86], [3734, -0.89], [3803, -0.93], [3873, -0.96], [3942, -0.99], [4012, -1.02], [4081, -1.06], [4151, -1.09], [4220, -1.12], [4290, -1.15], [4359, -1.19], [4429, -1.22], [4498, -1.25], [4568, -1.28], [4637, -1.32], [4707, -1.36], [4776, -1.43], [4845, -1.52], [4915, -1.6], [4984, -1.69], [5054, -1.77], [5123, -1.86], [5193, -1.94], [5262, -2.03], [5332, -2.11], [5401, -2.2], [5470, -2.28], [5540, -2.37], [5609, -2.45], [5679, -2.54], [5748, -2.62], [5818, -2.71], [5887, -2.79], [5957, -2.88], [6026, -2.96], [6096, -3.05], [6165, -3.13], [6235, -3.22], [6304, -3.3], [6373, -3.39], [6443, -3.47], [6512, -3.56], [6582, -3.64], [6651, -3.73], [6721, -3.81], [6790, -4.01], [6860, -4.46], [6929, -4.93], [6999, -5.39], [7068, -5.86], [7138, -6.32], [7207, -6.78], [7277, -7.25], [7346, -7.71], [7415, -8.17], [7485, -8.64], [7554, -9.1], [7624, -9.57], [7693, -10.03], [7763, -10.49], [7832, -10.96], [7902, -11.43], [7971, -11.97], [8040, -12.57], [8110, -13.17], [8179, -13.78], [8249, -14.53], [8318, -15.39], [8388, -16.26], [8457, -17.13], [8527, -17.99], [8596, -18.86], [8700, -20.16], [8805, -21.46], [8978, -24.99], [9082, -26.87], [9187, -28.77], [9291, -30.59], [9395, -32.18], [9499, -33.35], [9603, -34.17], [9708, -35.28], [9812, -36.5], [9916, -37.87], [10020, -39.28], [10124, -40.69], [10229, -42.1], [10333, -43.5], [10437, -44.92], [10541, -46.39], [10645, -48.04], [10749, -49.92], [10854, -51.92], [10958, -54.02], [11062, -56.15], [11166, -58.2], [11270, -59.56], [11375, -60.49], [11479, -61.11], [11583, -61.43], [11687, -61.73], [11791, -62.02], [11896, -62.3], [12e3, -62.58], [12104, -62.88], [12208, -63.24], [12312, -63.81], [12417, -64.75], [12521, -65.89], [12625, -67.06], [12729, -68.22], [12833, -69.38], [12937, -70.54], [13042, -71.71], [13146, -72.87], [13250, -74.03], [13354, -75.19], [13458, -76.36], [13563, -77.52], [13667, -78.71], [13771, -80.19], [13875, -82.67], [13979, -86.14], [14084, -89.74], [14188, -93.34], [14292, -96.94], [14396, -100.53], [14500, -103.1], [14605, -102.66], [14709, -101.48], [14813, -100.29], [14917, -99.44], [15021, -99.5], [15125, -100.39], [15203, -101.82], [15334, -103.96], [15438, -106.7], [15542, -109.1], [15646, -111.08], [15751, -112.84], [15855, -114.53], [15959, -116.18], [16063, -117.79], [16167, -119.3], [16272, -120.66], [16376, -121.9], [16480, -122.9], [16584, -123.45], [16688, -123.61], [16792, -123.59], [16897, -123.51], [17001, -123.42], [17105, -123.31], [17209, -123.19], [17313, -123.07], [17418, -122.93], [17522, -122.8], [17626, -122.68], [17730, -122.56], [17834, -122.47], [17939, -122.41], [18043, -122.4], [18147, -122.43], [18251, -122.52], [18355, -122.7], [18460, -123.01], [18564, -123.44], [18668, -123.95], [18772, -124.5], [18876, -125.07], [18980, -125.65], [19085, -126.23], [19189, -126.81], [19293, -127.41], [19397, -128.02], [19501, -128.66], [19606, -129.34], [19710, -130.04], [19814, -130.75], [19918, -131.44], [20022, -132.11], [20127, -132.73], [20231, -133.32], [20335, -133.82], [20439, -134.15], [20543, -134.28]];
  var LGM_LOWSTAND = Math.min(...LAMBECK_CURVE.map((p) => p[1]));
  function formerLand(depth) {
    if (!(depth > 2) || !(-depth > LGM_LOWSTAND)) return null;
    for (let i = 0; i < LAMBECK_CURVE.length - 1; i++) {
      const newer = LAMBECK_CURVE[i], older = LAMBECK_CURVE[i + 1];
      if (older[1] <= -depth) {
        const f = (newer[1] + depth) / (newer[1] - older[1]);
        const years = newer[0] + f * (older[0] - newer[0]);
        const step = years >= 5e3 ? 500 : 100;
        const rounded = Math.max(step, Math.round(years / step) * step);
        let period = "during the Holocene, after the last Ice Age";
        if (years >= 19e3) period = "near the end of the Last Glacial Maximum";
        else if (years >= 11700) period = "at the end of the last Ice Age";
        return {
          years,
          title: "Was dry land until about " + fmtInt(rounded) + " years ago",
          context: "when global sea level was ~" + fmtInt(depth) + " m lower, " + period + "."
        };
      }
    }
    return null;
  }
  function FormerLand(props) {
    const theme = (0, import_canvas.useGrokTheme)();
    const f = props.depth === null ? null : formerLand(props.depth);
    if (!f) return null;
    const context = f.context.charAt(0).toUpperCase() + f.context.slice(1);
    return /* @__PURE__ */ React.createElement("div", { "data-former-land": "true", style: { marginTop: 10, fontSize: props.secondary ? 13 : 15, color: theme.text.primary } }, /* @__PURE__ */ React.createElement("div", { style: { fontWeight: props.secondary ? 400 : 600 } }, props.secondary ? f.title.replace("Was dry land", "This site was dry land") : f.title), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.secondary, fontSize: 13, marginTop: 2 } }, context, " Global average estimate; local history may differ."));
  }
  function publishedMetres(id) {
    const d = PUBLISHED_DEPTHS[id];
    if (!d || id === "fitzgerald" || id === "earhart") return null;
    const m = d.m.match(/([0-9][0-9,]*)/);
    if (!m || d.m.includes("\u2013")) return null;
    return Number(m[1].replace(/,/g, ""));
  }
  function LandmarkReadout(props) {
    const theme = (0, import_canvas.useGrokTheme)();
    const wk = WRECKS.find((w) => w.id === props.id);
    const d = PUBLISHED_DEPTHS[props.id];
    if (!wk || !d) return null;
    const sub = { color: theme.text.secondary, fontSize: 14 };
    return /* @__PURE__ */ React.createElement("div", { "data-landmark": wk.id, style: { border: "1px solid " + theme.border.default, borderRadius: 12, padding: "14px 16px", fontFamily: theme.font.family, minHeight: 120, boxSizing: "border-box" } }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 24 } }, /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 260px" } }, /* @__PURE__ */ React.createElement("div", { style: sub }, wk.depthTitle ? wk.depthTitle : wk.id === "earhart" ? "Depth of the surrounding sea" : "Water depth at the wreck"), /* @__PURE__ */ React.createElement("div", { style: { fontSize: 30, lineHeight: "36px", color: theme.text.primary, fontWeight: 600, marginTop: 2 } }, d.m, " ", d.ft ? /* @__PURE__ */ React.createElement("span", { style: { fontSize: 18, color: theme.text.secondary, fontWeight: 400 } }, "\xB7 ", d.ft) : null), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, marginTop: 6 } }, d.water, " \xB7 ", wk.name)), /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 220px" } }, /* @__PURE__ */ React.createElement("div", { style: sub }, wk.id === "earhart" ? "Estimated location" : wk.id === "indianapolis" || wk.approx ? "Approximate location" : wk.id === "maryrose" || wk.id === "vasa" || wk.id === "labelle" ? "Sinking site" : "Location of the wreck"), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, fontSize: 18, marginTop: 2 } }, fmtLL(wk.lat, wk.lon)), /* @__PURE__ */ React.createElement("div", { style: { ...sub, marginTop: 4 } }, "Decimal: ", wk.lat.toFixed(3), ", ", wk.lon.toFixed(3)))), /* @__PURE__ */ React.createElement(FormerLand, { secondary: true, depth: props.r && props.r.cls !== 2 ? publishedMetres(wk.id) : null }));
  }
  function OverlayInfo(props) {
    const theme = (0, import_canvas.useGrokTheme)();
    const box = { border: "1px solid " + theme.border.default, borderRadius: 12, padding: "12px 16px", marginTop: 10, fontFamily: theme.font.family };
    const sub = { color: theme.text.secondary, fontSize: 14 };
    if (props.sel.kind === "wreck") {
      const wk = WRECKS.find((w) => w.id === props.sel.id);
      if (!wk) return null;
      return /* @__PURE__ */ React.createElement("div", { style: box }, /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, fontWeight: 600, fontSize: 18 } }, wk.name), /* @__PURE__ */ React.createElement("div", { style: sub }, wk.date, wk.id === "earhart" ? " \xB7 estimated location" : "", " \xB7 ", fmtLL(wk.lat, wk.lon)), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, marginTop: 6 } }, wk.story), wk.note ? /* @__PURE__ */ React.createElement("div", { style: { ...sub, marginTop: 6 } }, wk.note) : null, wk.source ? /* @__PURE__ */ React.createElement("div", { style: { ...sub, marginTop: 6 } }, "Source: ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: wk.source.url, target: "_blank", rel: "noreferrer" }, wk.source.title)) : null);
    }
    const z = ZONES.find((q) => q.id === props.sel.id);
    if (!z) return null;
    return /* @__PURE__ */ React.createElement("div", { style: box }, /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, fontWeight: 600, fontSize: 18 } }, z.name), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, marginTop: 6 } }, z.text), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, marginTop: 6 } }, "Typical depth: ", z.depth, "."), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary } }, "Depth in the globe data where you clicked: ", gridDepthText(props.r), props.r ? " at " + fmtLL(props.r.lat, props.r.lon) : ""), /* @__PURE__ */ React.createElement("div", { style: { ...sub, marginTop: 6 } }, "Shaded areas show search regions and hypotheses, not a known location."));
  }
  function Readout(props) {
    const theme = (0, import_canvas.useGrokTheme)();
    const r = props.r;
    const box = { border: "1px solid " + theme.border.default, borderRadius: 12, padding: "14px 16px", fontFamily: theme.font.family, minHeight: 120 };
    if (!r) {
      return /* @__PURE__ */ React.createElement("div", { style: box }, /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, fontWeight: 600 } }, "Click anywhere on the globe"), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.secondary, marginTop: 4 } }, props.loading ? "The depth data is still loading; clicks will work as soon as it finishes." : "The water depth at that spot, or the elevation if it is on land, will appear here."));
    }
    const big = { fontSize: 30, lineHeight: "36px", color: theme.text.primary, fontWeight: 600, marginTop: 2 };
    const sub = { color: theme.text.secondary, fontSize: 14 };
    let title = "";
    let main = "";
    let second = "";
    let note = "";
    if (r.cls === 0) {
      const depth = Math.max(0, -r.elev);
      title = "Water depth";
      main = fmtInt(depth) + " m";
      second = fmtInt(depth * FT) + " ft";
      if (r.elev > 0) note = "This cell is mapped as sea but sits slightly above sea level in the data (tidal flats or reef).";
      if (r.pub > 0) note = "Published depth of this deep is about " + fmtInt(r.pub) + " m. The 2\u2032 grid averages over roughly 3.7 km, so the very deepest point reads a little shallower.";
    } else if (r.cls === 1) {
      title = r.elev >= 0 ? "Land \xB7 elevation above sea level" : "Land \xB7 below sea level";
      main = fmtInt(Math.abs(r.elev)) + " m";
      second = fmtInt(Math.abs(r.elev) * FT) + " ft";
      note = "This point is on land, so there is no water depth to report.";
    } else {
      title = r.place.startsWith("Caspian") ? "Caspian Sea \xB7 bed elevation relative to sea level" : "Lake or inland water \xB7 elevation relative to sea level";
      main = (r.elev < 0 ? "\u2212" : "") + fmtInt(Math.abs(r.elev)) + " m";
      second = (r.elev < 0 ? "\u2212" : "") + fmtInt(Math.abs(r.elev) * FT) + " ft";
      note = "Elevation is measured from sea level, not from the water surface, so it is not the water depth here.";
    }
    return /* @__PURE__ */ React.createElement("div", { style: box }, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 24 } }, /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 260px" } }, /* @__PURE__ */ React.createElement("div", { style: sub }, title), /* @__PURE__ */ React.createElement("div", { style: big }, main, " ", /* @__PURE__ */ React.createElement("span", { style: { fontSize: 18, color: theme.text.secondary, fontWeight: 400 } }, "\xB7 ", second)), r.place ? /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, marginTop: 6 } }, r.place) : null), /* @__PURE__ */ React.createElement("div", { style: { flex: "1 1 220px" } }, /* @__PURE__ */ React.createElement("div", { style: sub }, "Location"), /* @__PURE__ */ React.createElement("div", { style: { color: theme.text.primary, fontSize: 18, marginTop: 2 } }, fmtLL(r.lat, r.lon)), /* @__PURE__ */ React.createElement("div", { style: { ...sub, marginTop: 4 } }, "Decimal: ", r.lat.toFixed(3), ", ", r.lon.toFixed(3)))), note ? /* @__PURE__ */ React.createElement("div", { style: { ...sub, marginTop: 8 } }, note) : null, r.cls === 0 ? /* @__PURE__ */ React.createElement(FormerLand, { depth: -r.elev }) : null);
  }
  function App() {
    const theme = (0, import_canvas.useGrokTheme)();
    const hosts = (0, import_canvas.useRef)({});
    const gridRef = (0, import_canvas.useRef)({ elev: new Int16Array(GW * GH), cls: new Uint8Array(GW * GH) });
    const [grid, setGrid] = (0, import_canvas.useState)(null);
    const [loadedN, setLoadedN] = (0, import_canvas.useState)(0);
    const [failed, setFailed] = (0, import_canvas.useState)(false);
    const [exag, setExag] = (0, import_canvas.useState)(false);
    const [spin, setSpin] = (0, import_canvas.useState)(false);
    const [pick, setPick] = (0, import_canvas.useState)(null);
    const [iceAge, setIceAge] = (0, import_canvas.useState)(false);
    const [wrecks, setWrecks] = (0, import_canvas.useState)(false);
    const [eras, setEras] = (0, import_canvas.useState)({ exploration: true, wwi: true, wwii: true, other: true });
    const setEra = (id, v) => {
      setEras((prev) => ({ ...prev, [id]: v }));
      if (!v && sel && sel.kind === "wreck") {
        const wk = WRECKS.find((w) => w.id === sel.id);
        if (wk && wk.era === id) setSel(null);
      }
    };
    const [missing, setMissing] = (0, import_canvas.useState)(false);
    const [sel, setSel] = (0, import_canvas.useState)(null);
    const keyRef = (0, import_canvas.useRef)(0);
    (0, import_canvas.useEffect)(() => {
      let cancelled = false;
      const done = /* @__PURE__ */ new Set();
      const tries = {};
      const tick = async () => {
        if (cancelled) return;
        for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
          const key = "depth-tile-" + j + i;
          if (done.has(key)) continue;
          const res = await findClean(hosts.current[key], TW);
          if (res === "wait") continue;
          if (res === null) {
            tries[key] = (tries[key] || 0) + 1;
            if (tries[key] > 5) setFailed(true);
            continue;
          }
          const px = readRGBA(res);
          if (!px) {
            setFailed(true);
            continue;
          }
          const g = gridRef.current;
          for (let y = 0; y < TH; y++) {
            const gy = j * TH + y;
            for (let x = 0; x < TW; x++) {
              const s = (y * TW + x) * 4;
              const o = gy * GW + i * TW + x;
              g.elev[o] = (px[s] << 8 | px[s + 1]) - 12e3;
              g.cls[o] = Math.round(px[s + 2] / 100);
            }
          }
          done.add(key);
          setLoadedN(done.size);
        }
        if (done.size === 16) {
          setGrid(gridRef.current);
          return;
        }
        timer = setTimeout(tick, 300);
      };
      let timer = setTimeout(tick, 100);
      return () => {
        cancelled = true;
        if (timer) clearTimeout(timer);
      };
    }, []);
    const reading = (0, import_canvas.useMemo)(() => pick && grid ? readPoint(grid, pick.lat, pick.lon) : null, [pick, grid]);
    const onPick = (lat, lon) => {
      keyRef.current += 1;
      setSel(null);
      setPick({ lat, lon, key: keyRef.current, fly: false });
    };
    const onSelect = (o, lat, lon) => {
      keyRef.current += 1;
      setSel(o);
      if (o.kind === "wreck") {
        const wk = WRECKS.find((w) => w.id === o.id);
        setPick({ lat: wk ? wk.lat : lat, lon: wk ? wk.lon : lon, key: keyRef.current, fly: true, dist: wk ? wk.dist : 1.7 });
      } else setPick({ lat, lon, key: keyRef.current, fly: false });
    };
    const goWreck = (wk) => {
      keyRef.current += 1;
      setSel({ kind: "wreck", id: wk.id });
      setPick({ lat: wk.lat, lon: wk.lon, key: keyRef.current, fly: true, dist: wk.dist });
    };
    const goZone = (z) => {
      keyRef.current += 1;
      setSel({ kind: "zone", id: z.id });
      setPick({ lat: z.lat, lon: z.lon, key: keyRef.current, fly: true, dist: z.dist });
    };
    const jump = (s) => {
      keyRef.current += 1;
      setSel(null);
      setPick({ lat: s.lat, lon: s.lon, key: keyRef.current, fly: true });
    };
    return /* @__PURE__ */ React.createElement(
      import_canvas.Page,
      {
        title: "Earth's water depth",
        width: "full",
        summary: "A rotatable 3D globe coloured by ocean depth. Click anywhere to read the water depth, or the land elevation, at that spot.",
        sources: ["NOAA National Centers for Environmental Information, ETOPO 2022 Global Relief Model (15 arc-second surface elevation), averaged here to a 2 arc-minute grid", "Natural Earth 1:10m land and lakes, used to tell ocean, land and lakes apart"]
      },
      /* @__PURE__ */ React.createElement(import_canvas.Section, null, /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 10 } }, /* @__PURE__ */ React.createElement(import_canvas.Toggle, { label: "Exaggerated relief", value: exag, onChange: (v) => setExag(v) }), /* @__PURE__ */ React.createElement(import_canvas.Toggle, { label: "Ice Age coastline", value: iceAge, onChange: (v) => setIceAge(v) }), /* @__PURE__ */ React.createElement(import_canvas.Toggle, { label: "Auto-rotate", value: spin, onChange: (v) => setSpin(v) }), /* @__PURE__ */ React.createElement(import_canvas.Toggle, { label: "Historic wrecks", value: wrecks, onChange: (v) => {
        setWrecks(v);
        if (!v && sel && sel.kind === "wreck" && !(sel.id === "earhart" && missing)) setSel(null);
      } }), /* @__PURE__ */ React.createElement(import_canvas.Toggle, { label: "Still missing", value: missing, onChange: (v) => {
        setMissing(v);
        if (!v && sel && (sel.kind === "zone" || sel.kind === "wreck" && sel.id === "earhart" && !wrecks)) setSel(null);
      } }), /* @__PURE__ */ React.createElement("span", { style: { color: theme.text.secondary, fontSize: 13, fontFamily: theme.font.family } }, failed ? "Some depth data could not be loaded." : grid ? "Depth data loaded: 2\u2032 global grid" : "Loading depth data\u2026 " + loadedN + "/16")), wrecks ? /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center", marginBottom: 10, fontFamily: theme.font.family } }, /* @__PURE__ */ React.createElement("span", { style: { color: theme.text.secondary, fontSize: 13 } }, "Wreck eras:"), ERAS.map((er) => /* @__PURE__ */ React.createElement("div", { key: er.id, style: { display: "flex", alignItems: "center", gap: 6 } }, /* @__PURE__ */ React.createElement("span", { "aria-hidden": "true", style: { display: "inline-block", width: 9, height: 9, background: er.color, border: "1px solid " + theme.border.default, transform: "rotate(45deg)" } }), /* @__PURE__ */ React.createElement(import_canvas.Toggle, { label: er.label, value: eras[er.id], onChange: (v) => setEra(er.id, v) })))) : null, /* @__PURE__ */ React.createElement(Globe, { iceAge, eras, grid, exag, spin, pick, onPick, wrecks, missing, sel, onSelect }), /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 12, alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { color: theme.text.secondary, fontSize: 13, fontFamily: theme.font.family } }, "Go to:"), SPOTS.map((s) => /* @__PURE__ */ React.createElement(import_canvas.Button, { key: s.name, label: s.name, variant: "quiet", onClick: () => jump(s) }))), wrecks ? /* @__PURE__ */ React.createElement("div", { style: { marginTop: 12 } }, ERAS.filter((er) => eras[er.id]).map((er) => /* @__PURE__ */ React.createElement("div", { key: er.id, "data-era": er.id, style: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { color: theme.text.secondary, fontSize: 13, fontFamily: theme.font.family, minWidth: 150 } }, er.label, ":"), WRECKS.filter((wk) => wk.era === er.id && wk.id !== "earhart").map((wk) => /* @__PURE__ */ React.createElement(import_canvas.Button, { key: wk.id, label: wk.short, variant: "quiet", onClick: () => goWreck(wk) }))))) : null, missing ? /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, alignItems: "center" } }, /* @__PURE__ */ React.createElement("span", { style: { color: theme.text.secondary, fontSize: 13, fontFamily: theme.font.family } }, "Still missing:"), ZONES.map((z) => /* @__PURE__ */ React.createElement(import_canvas.Button, { key: z.id, label: z.name.replace(" \xB7 ", ": "), variant: "quiet", onClick: () => goZone(z) }))) : null, wrecks || missing ? /* @__PURE__ */ React.createElement("div", { style: { display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8, alignItems: "center" } }, WRECKS.filter((wk) => wk.id === "earhart").map((wk) => /* @__PURE__ */ React.createElement(import_canvas.Button, { key: wk.id, label: wk.name, variant: "quiet", onClick: () => goWreck(wk) }))) : null, /* @__PURE__ */ React.createElement("div", { style: { marginTop: 12 } }, sel && sel.kind === "wreck" ? /* @__PURE__ */ React.createElement(LandmarkReadout, { id: sel.id, r: reading }) : /* @__PURE__ */ React.createElement(Readout, { r: reading, loading: !grid }), sel ? /* @__PURE__ */ React.createElement(OverlayInfo, { sel, r: reading }) : null), /* @__PURE__ */ React.createElement("div", { style: { marginTop: 16 } }, /* @__PURE__ */ React.createElement(Legend, null)), /* @__PURE__ */ React.createElement("div", { "aria-hidden": "true", style: { position: "absolute", left: 0, top: 0, width: 2, height: 2, overflow: "hidden", opacity: 0.01, pointerEvents: "none" } }, /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-00"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-00.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-01"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-01.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-02"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-02.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-03"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-03.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-10"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-10.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-11"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-11.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-12"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-12.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-13"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-13.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-20"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-20.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-21"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-21.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-22"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-22.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-23"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-23.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-30"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-30.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-31"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-31.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-32"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-32.webp", alt: "Ocean depth data tile" })), /* @__PURE__ */ React.createElement("div", { ref: (el) => {
        hosts.current["depth-tile-33"] = el;
      }, style: { width: TW } }, /* @__PURE__ */ React.createElement(import_canvas.Image, { src: "depth-tile-33.webp", alt: "Ocean depth data tile" })))),
      /* @__PURE__ */ React.createElement(import_canvas.Section, { heading: "About the data" }, /* @__PURE__ */ React.createElement(import_canvas.Text, null, `Depths and elevations come from NOAA's ETOPO 2022 global relief model. The full 15 arc-second model was averaged to 2 arc-minutes, so each reading is the average over a cell about 3.7 km across (smaller toward the poles). Narrow trenches are smoothed by that averaging: the Challenger Deep, about 10,935 m deep, reads about 10,476 m here. Land, ocean and lakes are separated with Natural Earth's 1:10 million land and lake outlines. The Historic wrecks layer uses published wreck positions: RMS Titanic 41\xB043\u203232\u2033N 49\xB056\u203249\u2033W, about 3,800 m (Wikipedia, "Wreck of the Titanic"); HMHS Britannic 37\xB042\u203205\u2033N 24\xB017\u203202\u2033E, about 122 m (Wikipedia, "HMHS Britannic"); Bismarck 48\xB010\u2032N 16\xB012\u2032W, about 4,791 m (Wikipedia, "German battleship Bismarck"); USS Indianapolis about 12\xB002\u2032N 134\xB048\u2032E, about 5,500 m, an approximate published position (Shipwreck Finder; Wikipedia notes the released coordinates are for the general area); USS Arizona Memorial 21\xB021\u203254\u2033N 157\xB057\u203200\u2033W, in about 38 ft of water (Wikipedia, "USS Arizona Memorial"; National Park Service). RMS Olympic, Titanic's other sister, was scrapped at Jarrow from 1935 and is not a wreck. The Still missing layer uses MH370 search outlines and the 7th arc published by the Australian Transport Safety Bureau and redrawn at theseventharc.com, the last radar contact at 6.578\xB0N 96.341\xB0E, and the positions of Howland Island (0\xB048\u203226\u2033N 176\xB037\u203200\u2033W) and Nikumaroro (4\xB040\u203232\u2033S 174\xB031\u203204\u2033W) from Wikipedia. Search zones are areas, not confirmed crash sites. The Bermuda Triangle is drawn as the triangle between Miami (25.76\xB0N 80.19\xB0W), Bermuda (32.30\xB0N 64.78\xB0W) and San Juan, Puerto Rico (18.47\xB0N 66.11\xB0W). For lakes and the Caspian Sea the value shown is the elevation of the lake bed or surface relative to sea level, not the depth below the lake surface. When a wreck is selected, the main readout shows the published depth of that wreck.`), /* @__PURE__ */ React.createElement(import_canvas.Text, null, "SS Edmund Fitzgerald: 46\xB059.9\u2032N 85\xB006.6\u2032W, 530 ft (162 m) below the surface of Lake Superior, according to the ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://apps.dtic.mil/sti/html/tr/ADA049806/index.html", target: "_blank", rel: "noreferrer" }, "U.S. Coast Guard 1977 marine casualty report"), " (", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://us-data.org/mi/glm/report/uscg/edmund-fitzgerald-1977/uscg-report-pp48.txt", target: "_blank", rel: "noreferrer" }, "wreck position text"), "). The ship sank on 10 November 1975 with all 29 crew (", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.ntsb.gov/investigations/Pages/DCA76AM001.aspx", target: "_blank", rel: "noreferrer" }, "NTSB"), ")."), /* @__PURE__ */ React.createElement(import_canvas.Text, null, "Amelia Earhart's last reported location: the last message at 08:43 on 2 July 1937 is recorded in the ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.archives.gov/college-park/highlights/earhart-log", target: "_blank", rel: "noreferrer" }, "USCGC Itasca radio log, U.S. National Archives"), "; its wording and the 157\xB0/337\xB0 line through Howland Island are described in ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://tighar.org/Projects/Earhart/Archives/Forum/FAQs/navigation.html", target: "_blank", rel: "noreferrer" }, "TIGHAR's navigation FAQ"), ". The marker is an estimate at Howland Island."), /* @__PURE__ */ React.createElement(import_canvas.Text, null, "Additional wreck positions and depths, for the Age of Exploration, World War I and World War II, come mainly from the Wikipedia article and Wikidata record for each ship; selecting a wreck shows its source. Other sources are the ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.heritagegateway.org.uk/Gateway/Results_Single.aspx?uid=6ca821d5-44b3-4c0e-994c-44793d120070&resourceID=19191", target: "_blank", rel: "noreferrer" }, "Heritage Gateway record"), " for SS Mendi, ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://oceanexplorer.noaa.gov/photogrammetry/uss-yorktown-cv-5-2025/", target: "_blank", rel: "noreferrer" }, "NOAA"), " for USS Yorktown, ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.warhistoryonline.com/instant-articles/petrel.html", target: "_blank", rel: "noreferrer" }, "War History Online"), " for Kaga, ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://battle-of-jutland.com/battleships/hms-queen-mary-wreck/", target: "_blank", rel: "noreferrer" }, "Battle of Jutland"), " for HMS Queen Mary, ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.cunardshipwrecks.com/wrecks/lancastria.html", target: "_blank", rel: "noreferrer" }, "Cunard Shipwrecks"), " for Lancastria, ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.texasbeyondhistory.net/belle/excavations.html", target: "_blank", rel: "noreferrer" }, "Texas Beyond History"), " for La Belle, and ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.mdpi.com/2072-4292/18/1/45", target: "_blank", rel: "noreferrer" }, "MDPI"), " for the remains of Tirpitz. The approximate areas for Columbus's lost ships refer to ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://en.wikipedia.org/wiki/La_Navidad", target: "_blank", rel: "noreferrer" }, "La Navidad"), " and ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://en.wikipedia.org/wiki/Saint_Ann%27s_Bay", target: "_blank", rel: "noreferrer" }, "St. Ann's Bay"), "; ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://www.theguardian.com/science/2014/oct/06/haiti-shipwreck-not-christopher-columbus-santa-maria", target: "_blank", rel: "noreferrer" }, "The Guardian"), " reported UNESCO's rejection of the 2014 Santa Mar\xEDa claim."), /* @__PURE__ */ React.createElement(import_canvas.Text, null, "Former dry land: for ocean points shallower than about 134 m, the readout shows when the global sea level last rose above that depth after the lowest point of the Last Glacial Maximum, about 20,500 years ago. It uses the published values in Table S3 of ", /* @__PURE__ */ React.createElement("a", { style: { color: theme.text.primary }, href: "https://doi.org/10.1073/pnas.1411762111", target: "_blank", rel: "noreferrer" }, 'Lambeck et al. 2014, "Sea level and global ice volumes from the Last Glacial Maximum to the Holocene"'), " (PNAS). This is a global-average curve. It ignores local uplift or sinking of the land, sediment, and the loading of ice sheets. Areas covered by ice sheets at the time were not exposed land. Nothing is shown for deeper points or for water no more than 2 m deep. The Ice Age coastline toggle shades ocean areas that this estimate places above sea level at the lowest point."))
    );
  }
  window.DepthApp = App;
})();
