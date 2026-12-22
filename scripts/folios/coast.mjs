// Original natural-history plates for B691 and B692, CC BY 4.0.
// Run with node scripts/folios/coast.mjs [directory].
// Sources for silhouettes, colour bands and relative fin placement:
// https://fishdb.sinica.edu.tw/chi/species.php?gen=Glossanodon&spe=semifasciatus
// https://www.fishbase.se/physiology/Glossanodon_semifasciatus
// https://www.mpi.govt.nz/dmsdocument/34632/direct#page=156
// Hatching, scale rows and the fine fan lines are illustrative, not meristic data.
import sharp from "sharp";
import { join } from "node:path";
import { mkdir } from "node:fs/promises";

const dir = process.argv[2] || "public/cabinet";
await mkdir(dir, { recursive: true });
const ink = "#4c4839";
const round = (v) => Math.round(v * 100) / 100;
const times = (n, fn) =>
  Array.from({ length: n }, (_, i) => fn(i, i / (n - 1))).join("");
const g = (transform, inside) => `<g transform="${transform}">${inside}</g>`;
const path = (d, fill = "none", stroke = ink, width = 1, opacity = 1) =>
  `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" opacity="${opacity}"/>`;
const spot = (
  x,
  y,
  rx,
  ry,
  fill = ink,
  opacity = 1,
  stroke = "none",
  w = 0.9,
) =>
  `<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(rx)}" ry="${round(ry)}" fill="${fill}" opacity="${opacity}" stroke="${stroke}" stroke-width="${w}"/>`;
const linear = (id, stops, x = 0, y = 1) =>
  `<linearGradient id="${id}" x2="${x}" y2="${y}">${stops.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join("")}</linearGradient>`;
const ref = (id) => "url(#" + id + ")";
const clip = (d, id, content) =>
  `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="${ref(id)}">${content}</g>`;
const color = {
  warm: [
    [0, "#70674e"],
    [0.13, "#97856a"],
    [0.28, "#bba88c"],
    [0.43, "#d5cfba"],
    [0.46, "#f7f6e6"],
    [0.51, "#f3eed7"],
    [0.54, "#aba99a"],
    [0.61, "#b6b29e"],
    [0.86, "#f8f4e5"],
    [1, "#a19882"],
  ],
  cool: [
    [0, "#364843"],
    [0.16, "#597071"],
    [0.32, "#93a6a4"],
    [0.45, "#a4b8b5"],
    [0.56, "#cad2c9"],
    [0.7, "#b4bbb4"],
    [0.91, "#edece1"],
    [1, "#8d9181"],
  ],
};

function eye(x, y, r) {
  const ratio = r / 15;
  return g(
    `translate(${x} ${y}) scale(${ratio})`,
    spot(0, 0, 15, 15, "#4d5146", 1, ink, 1) +
      spot(0.4, 0.3, 13.7, 13.8, ref("iris"), 1, "#e4ce9a", 0.8) +
      times(49, (i) =>
        g(
          `rotate(${(i * 360) / 49})`,
          path("M 0 -13.1 l .15 3.8", "none", "#6d5e3f", 0.42, 0.66),
        ),
      ) +
      spot(-1, 0.2, 8.7, 9.1, "#252821", 1, "#f7efc9", 0.6) +
      spot(-1, -2, 8, 6, "#161a16") +
      spot(-5, -5.5, 2, 1.8, "#fbf9dc", 0.74) +
      path("M -16 -1 Q -16 -20 4 -17 Q 15 -15 17 -2", "none", ink, 0.8, 0.9) +
      path("M -15 3 Q -9 25 15 8", "none", "#fcf4d3", 1.37, 0.8),
  );
}
function fin(d, start, end, tip, corner, n, opa = 1) {
  const blend = (a, b, t) => a.map((x, i) => round(x + (b[i] - x) * t));
  let fan = path(d, ref("fan"), ink, 0.9, 0.94);
  fan += times(n, (_, t) => {
    const [a, b] = blend(start, end, t),
      [x, y] = blend(tip, corner, t);
    return path(
      `M${a} ${b} q ${(x - a) * 0.56} ${(y - b) * 0.39} ${x - a} ${y - b}`,
      "none",
      ink,
      0.72,
      0.78,
    );
  });
  return `<g opacity="${opa}">${fan}</g>`;
}
function flank(shape, cool, pattern) {
  const rows = times(13, (i) =>
    times(87, (j) => {
      const x = 112 + (j + (i % 2) / 2) * 8;
      const y = 112 + i * 5.3 + (x - 310) ** 2 * 0.000014;
      return (
        path(
          `M${x} ${round(y)} q 4.7 2.73 -.5 5.1`,
          "none",
          i > 5 ? "#585b4e" : "#292d28",
          0.58,
          i === 5 ? 0.1 : 0.32,
        ) +
        path(
          `M${x + 1} ${round(y - 0.4)} q 5 2.73 0 5.1`,
          "none",
          "#f7efd5",
          0.55,
          0.35,
        )
      );
    }),
  );
  const stipple = times(890, (i) => {
    const x = 135 + ((i * 17.77) % 665),
      y = 100 + ((i * 7.37 + (i % 17) * 3.5) % 31);
    return spot(x, y, 0.51 + Math.abs(Math.sin(i)) * 0.23, 0.41, ink, 0.51);
  });
  return (
    path(shape, ref(cool ? "cool" : "warm"), ink, 1.45) +
    clip(shape, "skin", rows + stipple + pattern)
  );
}
function head(cool) {
  // Contours of gill cover, jaw and lateral head, drawn separately from the scales.
  const top = cool
    ? "M21 144 Q87 113 147 110 Q186 111 196 132 Q204 167 161 175 Q89 180 24 154 Z"
    : "M22 144 Q95 117 144 116 Q166 125 158 160 Q119 178 61 165 L19 149Z";
  return (
    path(top, ref(cool ? "cool" : "warm"), "none", 0, 0.8) +
    path(
      cool
        ? "M169 112 C198 115 186 135 197 141 Q201 159 159 176"
        : "M137 116 Q161 120 156 139 Q176 151 137 168",
      "none",
      ink,
      1.2,
    ) +
    path(
      cool
        ? "M157 120 Q182 120 180 140 L188 153 Q167 177 136 177"
        : "M134 124 Q146 135 142 148 L150 156 Q125 175 98 171",
      "none",
      ink,
      0.83,
    ) +
    path(
      cool
        ? "M150 127 L139 149 Q151 148 172 135 M142 160 L172 153"
        : "M125 134 L107 151 L142 145 M124 153 L136 150",
      "none",
      ink,
      0.79,
      0.9,
    ) +
    times(12, (i, t) =>
      path(
        `M${(cool ? 146 : 113) + i * 0.81} ${160 + 2 * t} l ${-26 - 18 * t} ${14 - 5 * t}`,
        "none",
        ink,
        0.46,
        0.35,
      ),
    ) +
    path(
      cool
        ? "M26 143 Q61 144 85 152 Q105 150 118 149 Q125 152 111 156 L86 158 Q46 157 22 151"
        : "M26 145 Q48 146 58 151 Q42 155 21 149",
      ref("bone"),
      ink,
      0.94,
    ) +
    path(
      cool
        ? "M20 147 Q33 154 102 155 L113 153 Q70 173 19 151Z"
        : "M18 146 Q36 155 57 152 Q47 158 23 151Z",
      ref("bone"),
      ink,
      0.88,
    ) +
    spot(cool ? 56 : 47, 139, 2, 1.1, ink, 0.89) +
    spot(cool ? 61 : 50, 138.4, 1.1, 0.85, ink, 0.65) +
    (cool ? eye(96, 131, 16) : eye(85, 137, 16.2))
  );
}
const caudal = (cool) => {
  const fork = cool ? [881, 149] : [850, 149],
    dx = cool ? 6 : 19;
  const d = `M796 133 Q828 128 ${897 + dx} 90 Q${cool ? 907 : 901} 106 ${fork.join(" ")} Q${cool ? 899 : 882} 177 ${898 + dx} 208 Q855 183 796 164 Z`;
  return (
    path(d, ref("fan"), ink, 1.1) +
    times(26, (i, t) => {
      const y = round(134 + 29 * t),
        tx = round(fork[0] + (897 + dx - fork[0]) * Math.abs(0.5 - t) * 2),
        ty = round(91 + 116 * t);
      return path(
        `M795 ${y} Q847 ${round((y + ty) / 2 + (t - 0.5) * 4)} ${tx} ${ty}`,
        "none",
        ink,
        0.81,
        0.76,
      );
    })
  );
};
function argentine() {
  const shape =
    "M23 144 Q88 119 140 116 C265 98 442 103 624 120 Q711 133 808 134 Q829 146 809 164 Q712 165 611 169 Q390 192 164 173 Q61 172 18 150 L18 146 Z";
  const bands = times(10, (i, t) => {
    const x = 192 + i * 56,
      y = 113 + Math.pow((x - 312) / 82, 2) * 1.22;
    return spot(x, y, 17, 7, ink, 0.21) + spot(x + 2, y, 12, 5, ink, 0.18);
  });
  const fins =
    fin(
      "M339 108 Q350 65 373 58 L431 96 L425 109Z",
      [340, 108],
      [423, 109],
      [373, 59],
      [429, 96],
      15,
    ) +
    path(
      "M682 127 Q707 103 711 110 Q719 119 736 121 Q722 134 705 133 Z",
      ref("fan"),
      ink,
      0.87,
    ) +
    fin(
      "M663 165 L721 164 L748 184 L703 193 Z",
      [663, 165],
      [721, 164],
      [703, 192],
      [747, 184],
      11,
    ) +
    fin(
      "M410 180 L452 176 Q503 202 517 214 Q461 213 410 180 Z",
      [413, 180],
      [451, 177],
      [482, 208],
      [514, 213],
      9,
    ) +
    caudal(false);
  return (
    fins +
    flank(shape, false, bands) +
    path("M144 144 C269 138 473 139 611 146 L806 149", "none", ink, 1, 0.9) +
    path("M144 141 Q358 130 803 147", "none", "#fffdf1", 1.44, 0.93) +
    head(false) +
    fin(
      "M157 148 Q213 150 268 173 Q208 178 161 159Z",
      [158, 148],
      [160, 159],
      [264, 173],
      [218, 175],
      12,
      0.92,
    )
  );
}
function whiting() {
  const shape =
    "M31 141 Q105 107 217 104 Q378 96 606 121 L806 135 Q817 148 806 163 Q711 161 589 170 C436 182 256 194 124 176 Q70 171 18 151 L18 148 Z";
  const dots = times(107, (i) =>
    spot(
      212 + ((i * 32.7) % 480),
      115 + ((i * 8.34) % 26),
      1.24 + (i % 5) * 0.28,
      0.97 + (i % 4) * 0.46,
      "#1c3736",
      0.42,
    ),
  );
  const fins =
    fin(
      "M227 106 Q247 65 284 51 L313 88 L315 106Z",
      [228, 106],
      [313, 106],
      [284, 53],
      [310, 88],
      13,
    ) +
    fin(
      "M352 104 Q385 67 407 62 L468 95 L470 108Z",
      [352, 104],
      [469, 108],
      [407, 63],
      [467, 95],
      14,
    ) +
    fin(
      "M527 116 Q570 87 595 81 L676 119 L677 128Z",
      [527, 116],
      [675, 127],
      [595, 82],
      [675, 119],
      19,
    ) +
    fin(
      "M273 183 Q322 217 407 211 Q485 205 516 178Z",
      [273, 182],
      [510, 178],
      [325, 202],
      [480, 199],
      34,
    ) +
    fin(
      "M564 170 Q612 197 684 186 L687 162Z",
      [565, 171],
      [685, 164],
      [606, 187],
      [681, 186],
      17,
    ) +
    fin(
      "M178 171 Q187 195 245 211 L196 166Z",
      [177, 170],
      [197, 167],
      [230, 206],
      [242, 209],
      8,
    ) +
    caudal(true);
  return (
    fins +
    flank(shape, true, dots) +
    path(
      "M185 129 Q295 115 470 134 Q658 146 809 149",
      "none",
      "#f6edd3",
      1.51,
      0.93,
    ) +
    path("M185 127 Q295 114 470 132 Q658 145 809 148", "none", ink, 0.7, 0.63) +
    head(true) +
    fin(
      "M191 146 Q278 131 329 139 Q231 158 199 161Z",
      [191, 146],
      [197, 161],
      [325, 138],
      [265, 151],
      14,
    )
  );
}
function render(id, body, width = 940, height = 278) {
  const gradients =
    linear("warm", color.warm) +
    linear("cool", color.cool) +
    linear("fan", [
      [0, "#6e6f60"],
      [0.25, "#b3ae96"],
      [0.8, "#dedac5"],
      [1, "#928f77"],
    ]) +
    linear("iris", [
      [0, "#686343"],
      [0.6, "#ede1b3"],
      [1, "#ab8854"],
    ]) +
    linear("bone", [
      [0, "#c2b9a0"],
      [0.6, "#ece2c0"],
      [1, "#a4957e"],
    ]);
  const frame = `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="0 0 ${width} ${height}" stroke-linecap="round" stroke-linejoin="round"><defs>${gradients}</defs>${body}</svg>`;
  return sharp(Buffer.from(frame))
    .resize({ width: Math.round(width * 1.5) })
    .webp({ quality: 93 })
    .toFile(join(dir, id + ".webp"));
}
await render("vnigisu", argentine());
await render("vsbw", whiting());

// Ishikawa-style fish dumpling soup. The recipe is an example of use;
// only the raw fish has a composition record on this plate.
// https://www.maff.go.jp/j/keikaku/syokubunka/k_ryouri/search_menu/menu/megisunodangojiru_ishikawa.html
function lacquerSoup() {
  let seed = 172344;
  function rand() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  const glaze = linear(
    "glaze",
    [
      [0, "#422519"],
      [0.23, "#673025"],
      [0.37, "#763328"],
      [0.72, "#451f1b"],
      [1, "#2c2420"],
    ],
    1,
    0.07,
  );
  const rim = linear("rim", [
    [0, "#492e20"],
    [0.49, "#9f5035"],
    [1, "#d78a51"],
  ]);
  const broth = linear("broth", [
    [0, "#954e20"],
    [0.35, "#b57434"],
    [0.74, "#d49345"],
    [1, "#eda649"],
  ]);
  const pearl = linear("pearl", [
    [0, "#f6e8c9"],
    [0.25, "#e9d9ae"],
    [0.82, "#c4a074"],
    [1, "#99673f"],
  ]);
  const bases = `<defs>${glaze + rim + broth + pearl}</defs>`;
  function dumpling(x, y, r, a) {
    let out = spot(3, 6, 54, 25, "#733e22", 0.38);
    out += path(
      "M-52 4 C-50 -9 -49 -20 -37 -27 Q-30 -40 -10 -39 Q7 -45 24 -36 Q37 -33 40 -22 Q52 -19 53 -2 C54 7 50 11 44 13 C32 27 -23 30 -43 18 Z",
      ref("pearl"),
      "#9e784c",
      1,
    );
    out += times(109, () => {
      const a = rand() * Math.PI * 2,
        b = Math.sqrt(rand()),
        x = Math.cos(a) * b * 46,
        y = Math.sin(a) * b * 28 - 7;
      return g(
        `translate(${round(x)} ${round(y)}) rotate(${round(rand() * 180)})`,
        path(
          "M-2 0q2 1.5 4 0",
          "none",
          rand() > 0.34 ? "#785229" : "#fef8e0",
          0.4 + rand() * 1.3,
          0.43,
        ),
      );
    });
    out += times(9, () =>
      spot(
        (rand() - 0.5) * 68,
        -33 + 43 * rand(),
        1.2 + rand(),
        0.88 + rand(),
        rand() > 0.5 ? "#5a6b37" : "#71524d",
        0.77,
      ),
    );
    return g(`translate(${x} ${y}) rotate(${a}) scale(${r})`, out);
  }
  function onion(x, y, ang, f = 1) {
    return g(
      `translate(${x} ${y}) rotate(${ang}) scale(${f})`,
      spot(0, 3, 12, 6, "none", 1, "#4f592b", 4) +
        spot(0, 0, 12, 6, "none", 1, "#a8b55c", 4) +
        spot(0, -0.3, 11.6, 5.85, "none", 1, "#d6dd9d", 0.9),
    );
  }
  const lacquer =
    path(
      "M178 300H382L377 345 C350 363 213 364 182 345Z",
      ref("glaze"),
      "#30241d",
      1.3,
    ) +
    path(
      "M39 139 C46 266 125 332 280 332 C448 333 514 246 521 139Z",
      ref("glaze"),
      "#312416",
      1.2,
    ) +
    times(25, (i, t) =>
      path(
        `M${41 + 15 * t} ${151 + 58 * t} C${58 + t * 18} ${304 + t * 42} ${501 - 8 * t} ${304 + t * 42} ${518 - 14 * t} ${153 + t * 58}`,
        "none",
        "#201513",
        0.59,
        0.33,
      ),
    ) +
    path(
      "M103 255 C118 270 156 287 174 289 M120 276 Q146 291 175 295",
      "none",
      "#efa97a",
      1.25,
      0.7,
    ) +
    spot(280, 139, 241, 107, ref("rim"), 1, "#412613", 1.3) +
    spot(280, 138, 232, 99, ref("broth"), 1, "#bc7546", 1.6) +
    spot(280, 138, 237, 104, "none", 1, "#dbc48a", 1.2);
  const flakes = times(420, () => {
    let a = 2 * Math.PI * rand(),
      b = Math.sqrt(rand());
    return spot(
      280 + Math.cos(a) * b * 224,
      140 + Math.sin(a) * b * 89,
      1 + rand() * 3,
      0.75 + rand(),
      rand() > 0.26 ? "#fef1ab" : "#764f2c",
      0.34,
    );
  });
  const roots = [
    [102, 129, -27],
    [249, 75, 6],
    [381, 84, 50],
    [337, 169, -16],
    [201, 123, -20],
    [106, 172, 4],
    [255, 208, -4],
  ]
    .map(([x, y, a]) =>
      g(
        `translate(${x} ${y}) rotate(${a})`,
        path("M-27 1Q-6 -4 41 -1Q5 0 -26 7Z", "#d0b481", "#8d754f", 0.8) +
          path("M-24 4Q6 -2 32 0", "none", "#f1d499", 1.7),
      ),
    )
    .join("");
  const soup =
    flakes +
    roots +
    dumpling(172, 108, 0.83, 9) +
    dumpling(316, 106, 0.96, 0) +
    dumpling(408, 148, 0.89, -18) +
    dumpling(252, 172, 1.02, 3) +
    [
      [131, 148, 14],
      [280, 142, -8],
      [362, 136, 32],
      [353, 155, -46],
      [227, 94, 12],
      [241, 115, 73],
      [316, 167, -51],
      [223, 152, 28],
      [156, 92, -18],
      [232, 177, 8],
      [175, 160, 43],
      [399, 127, -15],
      [313, 202, 9],
    ]
      .map(([x, y, a]) => onion(x, y, a, 0.75 + rand() * 0.43))
      .join("") +
    path(
      "M92 175 Q113 187 131 189 M126 193 Q144 201 167 204 M391 214 Q456 198 478 170",
      "none",
      "#fff3cb",
      1.6,
      0.68,
    );
  return bases + lacquer + soup;
}
await render("vdango", lacquerSoup(), 560, 384);
