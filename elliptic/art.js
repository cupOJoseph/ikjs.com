// Browser equivalent of EllipticContours.renderSVG; all coordinates are integers.
const presets = [
  ["Ultramarine", -5, 5, 30, 13, 1, true, false, "#263dbc", "#eaece0"],
  ["Carmine orbit", -3, 1, 22, 17, 2, true, false, "#a53937", "#f6dfcf"],
  ["Two components", -7, 6, 1, 13, 2, true, true, "#191919", "#ffffff"],
  ["One component", -2, 4, 1, 13, 2, true, true, "#191919", "#ffffff"],
  ["Night bloom", -6, 4, 36, 11, 1, true, false, "#cfdda5", "#213c32"],
  ["Violet fold", 2, 3, 16, 23, 2, false, false, "#613e89", "#ede0f2"],
];
const gradients = [
  [
    "Aurora",
    "#075b84",
    "#15977e",
    "#96cf56"
  ],
  [
    "Solar flare",
    "#922554",
    "#e75135",
    "#f6aa32"
  ],
  [
    "Peacock",
    "#173579",
    "#07889a",
    "#52ceae"
  ],
  [
    "Orchid",
    "#56329f",
    "#b93683",
    "#f07883"
  ],
  [
    "Copper",
    "#753657",
    "#be6947",
    "#e9a569"
  ],
  [
    "Glacier",
    "#4542aa",
    "#488ad1",
    "#9ce0ef"
  ],
  [
    "Mulberry",
    "#47215e",
    "#92366c",
    "#dc7677"
  ],
  [
    "Citrus",
    "#297560",
    "#98aa35",
    "#eeb648"
  ]
];
const keys = [
  "a",
  "b",
  "layers",
  "twist",
  "width",
  "mirror",
  "axes",
  "ink",
  "paper",
];
function fromPreset(row) {
  return { ...Object.fromEntries(keys.map((k, i) => [k, row[i + 1]])), gradient: 0, startAngle: 0 };
}
function render(s) {
  let path = "",
    connected = false,
    layers = "";
  let previous = 0;
  for (let x = -96; x <= 96; x++) {
    const v = x * x * x + 256 * s.a * x + 4096 * s.b;
    if (x > -96 && previous * v < 0) {
      const rootPixel = Math.floor((x + 95 + previous / (previous - v)) * 2.5);
      path += (previous < 0 ? "M" : "L") + rootPixel + " 240";
      connected = v > 0;
    }
    previous = v;
    if (v < 0) {
      connected = false;
      continue;
    }
    path +=
      (connected ? "L" : "M") +
      Math.floor(((x + 96) * 5) / 2) +
      " " +
      (240 - Math.floor(Math.sqrt(v * 25) / 8));
    connected = true;
  }
  for (let i = 0; i < s.layers; i++)
    layers +=
      '<use href="#curve" transform="rotate(' + ((s.startAngle ?? 0) + i * s.twist) + ' 240 240)"/>';
  const colors = gradients[s.gradient - 1];
  let paint = "";
  if (colors) {
    paint = '<linearGradient id="inkGradient" gradientUnits="userSpaceOnUse" x1="96" y1="200" x2="384" y2="80">' +
      [0, 50, 100].map((offset, i) => '<stop offset="' + offset + '%" stop-color="' + colors[i+1] + '"/>').join("") +
      '</linearGradient>';
    layers = '<g stroke="url(#inkGradient)">' + layers + '</g>';
  }
  return (
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 480"><rect width="480" height="480" fill="' +
    s.paper +
    '"/><defs>' + paint + '<path id="branch" d="' +
    path +
    '"/><g id="curve"><use href="#branch"/>' +
    (s.mirror
      ? '<use href="#branch" transform="translate(0 480) scale(1 -1)"/>'
      : "") +
    '</g></defs><g fill="none" color="' + s.ink + '" stroke="' +
    s.ink +
    '" stroke-width="' +
    s.width +
    '">' +
    (s.axes
      ? '<g opacity=".65"><path stroke-width="1" d="M12 240H468M240 12V468M80 237v6M237 400h6M160 237v6M237 320h6M320 237v6M237 160h6M400 237v6M237 80h6"/><g stroke="none" fill="currentColor" font-family="sans-serif" font-size="11"><text x="80" y="256" text-anchor="middle">-4</text><text x="233" y="404" text-anchor="end">-4</text><text x="160" y="256" text-anchor="middle">-2</text><text x="233" y="324" text-anchor="end">-2</text><text x="320" y="256" text-anchor="middle">2</text><text x="233" y="164" text-anchor="end">2</text><text x="400" y="256" text-anchor="middle">4</text><text x="233" y="84" text-anchor="end">4</text><text x="462" y="231">x</text><text x="248" y="18">y</text></g></g>'
      : "") +
    layers +
    "</g></svg>"
  );
}
