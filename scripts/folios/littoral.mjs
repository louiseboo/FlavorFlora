// Original comparative plates for the Taiwan composition table, CC BY 4.0.
// node scripts/folios/littoral.mjs [directory]
// Each species has its own contour. Hatching and rows of scales indicate
// texture only. These plates illustrate the reading guide, not an ID key.
import sharp from "sharp";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
const dir = process.argv[2] || "public/cabinet";
await mkdir(dir, { recursive: true });
const umber = "#574737",
  oil = "#48452f",
  ochre = "#b88337",
  ivory = "#fffcf1";
const rnd = (x) => Math.round(x * 100) / 100;
const marks = (n, draw) =>
  Array.from({ length: n }, (_, i) => draw(i, i / Math.max(n - 1, 1))).join("");
const fill = (k) => "url(#" + k + ")";
const path = (d, b = "none", s = umber, w = 1, a = 1) =>
  `<path d="${d}" fill="${b}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
const dot = (x, y, rx, ry, b, s = "none", w = 0.7, a = 1) =>
  `<ellipse cx="${rnd(x)}" cy="${rnd(y)}" rx="${rnd(rx)}" ry="${rnd(ry)}" fill="${b}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
const place = (t, children) => `<g transform="${t}">${children}</g>`;
const mask = (k, d, art) =>
  `<clipPath id="${k}"><path d="${d}"/></clipPath><g clip-path="url(#${k})">${art}</g>`;
function grad(k, cols, h = false) {
  return (
    `<linearGradient id="${k}" x1="0" y1="0" x2="${h ? 1 : 0}" y2="${h ? 0 : 1}">` +
    cols
      .map(
        (c, i) => `<stop offset="${i / (cols.length - 1)}" stop-color="${c}"/>`,
      )
      .join("") +
    "</linearGradient>"
  );
}
function definitions(c) {
  return (
    grad("metal", c.body) +
    grad("fin", c.fin) +
    grad("eye", ["#5f462e", c.iris || "#edc384", "#faebce", "#ad7131"]) +
    grad("lid", c.fin, true) +
    grad("cheek", c.face || c.body) +
    grad("shell", ["#5a543a", "#978665", "#ede9d6", "#997d5c"]) +
    `<pattern id="scales" width="20" height="18" patternUnits="userSpaceOnUse">` +
    path(
      "M0 -4q10 4 0 9M20 -4q-10 4 0 9M0 5q10 4 0 9M20 5q-10 4 0 9M0 14q10 4 0 9M20 14q-10 4 0 9M4 0q5 5 12 0M4 9q5 5 12 0M4 18q5 5 12 0",
      "none",
      umber,
      0.6,
      0.42,
    ) +
    path(
      "M5 7q5 4 10 0M5 16q5 4 10 0M5 -2q5 4 10 0",
      "none",
      ivory,
      1.15,
      0.63,
    ) +
    "</pattern>"
  );
}
function eye(x, y, r) {
  return place(
    `translate(${x} ${y}) scale(${r / 24})`,
    dot(0, 1, 28, 26, "#4e3d2a", umber, 1) +
      dot(-0.7, 0, 24, 23, fill("eye"), ivory, 1) +
      marks(64, (i) =>
        place(
          "rotate(" + i * 5.625 + ")",
          path("M0 15l.7 5", "none", i % 4 ? umber : ivory, 0.95, 0.48),
        ),
      ) +
      dot(-1, -0.5, 15, 14.8, "#292a22", "#7a603a", 1.5) +
      dot(-3, -3, 11, 11, "#20201b") +
      dot(-6, -6, 4.8, 3.2, "white", "none", 0, 0.87) +
      dot(4, -8, 1.9, 1.5, ivory) +
      path(
        "M-29 -4 Q-18 -38 20 -21M-26 14Q-20 28 8 29",
        "none",
        oil,
        1.6,
        0.67,
      ),
  );
}
// Leading rays meet scalloped membranes. The fan follows the full base
// instead of converging at a single point.
function fan(name, d, root, edge, count, tint = fill("fin"), shade = umber) {
  return (
    path(d, tint, shade, 1.25) +
    mask(
      name,
      d,
      marks(count, (i, t) => {
        const [px, py] = root(t),
          [tx, ty] = edge(t);
        const x = rnd((px + tx) / 2 - 4),
          y = rnd((py + ty) / 2 + 1.2),
          r = `M${px} ${py}Q${x} ${y} ${tx} ${ty}`;
        return (
          path(r, "none", shade, i % 3 ? 1.45 : 2.1, 0.64) +
          place("translate(1.55 -.4)", path(r, "none", ivory, 0.86, 0.6)) +
          path(
            `M${x + 2} ${y - 1}Q${rnd(0.3 * x + 0.7 * tx)} ${rnd(0.3 * y + 0.7 * ty)} ${tx + 4} ${ty}`,
            "none",
            shade,
            0.63,
            0.58,
          )
        );
      }),
    )
  );
}
function spine(
  name,
  start,
  end,
  heights,
  base,
  lean = 20,
  colour = fill("fin"),
) {
  let x = (i) => start + ((end - start) * i) / (heights.length - 1);
  let line =
    `M${start - 9} ${base + 23}` +
    marks(heights.length, (i) =>
      i === 0
        ? `L${x(i) + lean} ${heights[i]}`
        : `Q${(x(i) + x(i - 1)) / 2 + lean} ${(heights[i] + heights[i - 1]) / 2 + 12} ${x(i) + lean} ${heights[i]}`,
    ) +
    `L${end + 50} ${base + 30}Z`;
  return (
    fan(
      name,
      line,
      (t) => [start + (end - start) * t, base + 34],
      (t) => [
        start + (end - start) * t + lean,
        heights[Math.round(t * (heights.length - 1))],
      ],
      heights.length,
      colour,
    ) +
    marks(heights.length, (i) =>
      path(
        `M${x(i)} ${base + 30}Q${x(i) + 6} ${(base + heights[i]) / 2 + 14} ${x(i) + lean} ${heights[i] - 2}`,
        "none",
        umber,
        1.5,
        0.79,
      ),
    )
  );
}
function tail(type = "fork", flare = 1) {
  if (type === "diamond")
    return fan(
      "tail",
      "M724 161Q765 159 809 141L851 133Q894 155 933 193Q890 232 848 250Q786 236 720 224Z",
      (t) => [757, 165 + t * 61],
      (t) => [852 + 86 * Math.sin(Math.PI * t), 131 + t * 124],
      24,
    );
  if (type === "notch")
    return (
      fan(
        "tail",
        "M739 170Q798 170 823 155L918 111Q888 171 917 193 Q887 224 921 279Q819 215 740 213Z",
        (t) => [755, 169 + t * 45],
        (t) => [920 - 16 * Math.abs(Math.sin(2 * Math.PI * t)), 108 + 172 * t],
        22,
        "#525647",
      ) +
      path(
        "M889 125L918 111L910 135Q899 134 889 125M885 258L921 279L909 254Q896 248 885 258",
        ivory,
        oil,
        1,
      )
    );
  return place(
    "translate(0 192) scale(1 " + flare + ") translate(0 -192)",
    fan(
      "tail",
      "M710 162Q769 165 795 144C848 110 879 99 924 80Q902 115 871 162L851 191Q897 252 922 302C867 274 831 256 785 232Q753 215 710 221Z",
      (t) => [758, 161 + 60 * t],
      (t) => [931 - 74 * Math.sin(Math.PI * t), 75 + 233 * t],
      28,
    ),
  );
}
function body(c) {
  const d = c.contour;
  let wash = path(d, fill("metal"), umber, 1.6);
  const side = c.lateral || "M205 130 Q378 95 545 143T783 188";
  const inside =
    (c.smooth ? "" : path(d, fill("scales"), "none", 0, 0.81)) +
    marks(27, (i, t) =>
      path(
        `M210 ${67 + t * 242}Q364 ${41 + t * 290} 592 ${107 + t * 187}T816 ${171 + t * 53}`,
        "none",
        i % 2 ? ivory : umber,
        i % 2 ? 1 : 0.6,
        0.21,
      ),
    ) +
    (c.paint || "") +
    (c.smooth
      ? ""
      : place("translate(0 2)", path(side, "none", ivory, 2, 0.48)) +
        path(side, "none", umber, 1.25, 0.71) +
        `<path d="${side}" stroke="${oil}" fill="none" stroke-width="1.9" stroke-dasharray="1.5 6" opacity=".6"/>`);
  return wash + mask("fish", d, inside) + path(d, "none", umber, 1.2);
}
function gill(c) {
  let [x, y, r] = c.eye;
  return (
    path(c.cheek, fill("cheek"), umber, 1.1, 0.75) +
    mask(
      "hatch",
      c.cheek,
      marks(32, (i, t) =>
        path(
          `M${x - 14} ${y + 18 + t * 70} Q${x + 63} ${y + 18 + t * 133} 300 ${y - 46 + t * 165}`,
          "none",
          i % 3 ? umber : ivory,
          i % 3 ? 0.6 : 1.7,
          i % 3 ? 0.27 : 0.45,
        ),
      ),
    ) +
    path(c.gill, "none", umber, 2.7, 0.78) +
    place("translate(-4 -1)", path(c.gill, "none", ivory, 1.65, 0.75)) +
    path(c.jaw, fill("lid"), umber, 1.5) +
    path(c.mouth, "none", "#3b3427", 2.65) +
    place("translate(0 3.7)", path(c.mouth, "none", ivory, 1.25, 0.74)) +
    eye(x, y, r) +
    (c.faceMark || "") +
    dot(x - r - 25, y + 9, 4, 2.2, "#523628") +
    dot(x - r - 33, y + 11, 2, 1.5, oil)
  );
}
function plate(c) {
  return (
    c.back +
    tail(c.tail, c.flare) +
    body(c) +
    gill(c) +
    c.wing +
    (c.above || "")
  );
}
const lift = () =>
  fan(
    "breast",
    "M248 187Q300 147 425 141C384 151 371 178 323 204Q277 223 248 211Z",
    (t) => [248, 185 + 27 * t],
    (t) => [435 - 115 * t, 131 + 83 * t],
    19,
  );
const pelvic = () =>
  fan(
    "pelvic",
    "M263 250Q301 284 380 331C322 315 285 320 271 288Z",
    (t) => [257 + 38 * t, 259],
    (t) => [301 + 90 * t, 322 + 15 * t],
    11,
  );
const vent = (start = 496) =>
  fan(
    "vent",
    `M${start - 12} 253L${start + 36} 310Q${start + 55} 299 681 268L621 212Z`,
    (t) => [start + 151 * t, 218],
    (t) => [start + 25 + 188 * t, 320 - 49 * t],
    19,
  );
const ridge = (start, end, top, floor = 142) =>
  fan(
    "soft",
    `M${start - 25} ${floor}L${start} ${top + 18} Q${(end + start) / 2 - 13} ${top - 17} ${end - 25} ${top + 27}L${end} ${floor} L${end - 12} ${floor + 15}Z`,
    (t) => [start - 36 + (end - start + 9) * t, floor + 12],
    (t) => [
      start - 5 + (end - start + 3) * t,
      top + 9 + 26 * t * t - 20 * Math.sin(Math.PI * t),
    ],
    19,
  );
const ember = ["#994e2d", "#eaa368", "#fff7c3", "#c68957"];
const gold = ["#aa773c", "#e8b661", "#fff2c6", "#dbac52"];
// Lipocheilus carnolabrum. FAO species sheet and Taiwan Fish Database.
// https://www.fao.org/4/ad468e/AD468eHF.pdf#page=9
// https://fishdb.sinica.edu.tw/eng/species.php?id=382096
const tang = {
  id: "vtang",
  body: [
    "#785338",
    "#ad7950",
    "#cf9263",
    "#e4b889",
    "#f2d7b8",
    "#e7d9be",
    "#bba190",
  ],
  fin: gold,
  contour:
    "M38 180Q25 176 41 163Q47 145 61 155C104 122 172 75 263 68Q424 46 594 109Q709 158 775 165L786 221Q706 220 608 252C413 322 165 316 51 205Z",
  cheek:
    "M84 182Q131 94 212 97Q252 97 241 159Q265 210 188 255L128 234Q176 199 172 168Z",
  eye: [157, 147, 23],
  gill: "M196 106Q233 131 225 157L234 169Q227 215 162 234",
  jaw: "M43 180Q97 170 141 199L126 215Q78 222 51 205L39 189Z",
  mouth: "M40 180Q83 177 134 202",
  faceMark:
    path(
      "M37 179Q23 169 43 161C47 141 66 148 66 162L83 172Q57 169 37 179Z",
      "#dc8c62",
      umber,
      1.15,
    ) + dot(52, 157, 8, 3, ivory, "none", 1, 0.54),
  back:
    spine("rays", 218, 460, [69, 47, 28, 21, 20, 24, 32, 42, 54, 63], 100) +
    ridge(474, 671, 59, 139) +
    pelvic() +
    vent(),
  wing: lift(),
  flare: 0.75,
};
// Lethrinus reticulatus. Seven to eight diffuse bars with red around gill and fins.
// https://www.fao.org/4/ad468e/AD468eFX.pdf#page=5
// https://fishdb.sinica.edu.tw/taxon/382077-fishdb
const emperor = {
  id: "vretic",
  body: [
    "#62624e",
    "#8b8567",
    "#b8aa81",
    "#c8bba3",
    "#e3d7bf",
    "#eee9d7",
    "#baa481",
  ],
  fin: ember,
  contour:
    "M30 206Q46 180 103 139Q157 92 236 80Q402 63 590 112Q710 152 780 165L786 217Q724 218 630 247C451 305 199 314 62 236L38 232Z",
  paint:
    marks(8, (i, t) => {
      let x = 251 + t * 419;
      return path(
        `M${x} 64q-10 57 -27 90l18 38q-7 36 -29 78l16 -14q42 -47 34 -96l20 -73Z`,
        "#46452c",
        "none",
        0,
        0.22,
      );
    }) +
    marks(42, (i, t) =>
      dot(
        239 + t * 420,
        106 + (112 * ((i * 7) % 19)) / 19,
        9,
        5,
        oil,
        "none",
        0,
        0.16,
      ),
    ) +
    dot(441, 198, 33, 22, "#494535", "none", 0, 0.35) +
    dot(430, 194, 19, 11, oil, "none", 0, 0.41),
  cheek: "M85 194L166 111Q241 81 251 171Q261 218 165 255Q115 251 85 194Z",
  eye: [171, 142, 20],
  gill: "M211 121L242 173Q237 227 163 249",
  jaw: "M33 210Q89 195 114 217L100 226L60 236L35 225Z",
  mouth: "M30 211Q67 204 93 211",
  faceMark: path(
    "M31 207Q57 195 91 205M147 178L192 160M218 149L237 185L218 207",
    "none",
    "#bc5130",
    7,
    0.69,
  ),
  back:
    spine("rays", 239, 444, [71, 52, 38, 31, 30, 37, 45, 48, 53, 60], 102) +
    ridge(463, 677, 64, 140) +
    vent(494) +
    pelvic(),
  wing:
    lift() +
    path("M247 198Q246 221 286 215L261 202Z", "#a43f23", umber, 0.7, 0.78),
  flare: 0.84,
};
// Dentex abei, a red sparid with blue dots in rows and a yellow dorsal membrane.
// https://fishdb.sinica.edu.tw/taxon/395231-fishdb
// https://fish-commercial-names.ec.europa.eu/fish-names/species/dentex-abei_en
const dentex = {
  id: "vabei",
  body: [
    "#a54635",
    "#e37856",
    "#ef9c7a",
    "#dd9d8a",
    "#e6b8a4",
    "#f5dacc",
    "#f7e5d3",
    "#c29b7c",
  ],
  fin: ["#c64e2b", "#faa62c", "#ffda74", "#ed9755"],
  iris: "#eea352",
  contour:
    "M39 196Q78 126 166 87C265 43 429 39 566 88Q699 145 778 166L784 220Q703 228 619 259C419 340 211 317 86 241L43 232Z",
  paint:
    marks(6, (i, t) =>
      marks(29, (j, v) =>
        dot(
          264 + v * 374 + 9 * (i % 2),
          154 + t * 88 + 23 * v ** 2 - 8 * t * v - 6 * Math.sin(v * 3.14),
          3.8 - 1.6 * v,
          2,
          "#456b98",
          "none",
          0,
          0.78,
        ),
      ),
    ) +
    marks(16, (i, t) =>
      marks(5, (j, v) =>
        dot(
          273 + t * 300 + 21 * v,
          90 + 32 * t * t + 45 * v,
          3,
          1.8,
          "#615e9d",
          "none",
          0,
          0.63,
        ),
      ),
    ),
  cheek:
    "M75 195Q132 104 210 101Q268 124 256 191Q233 255 142 257Q91 235 75 195Z",
  eye: [161, 137, 26],
  gill: "M220 115Q242 151 238 175L250 185Q233 234 166 244",
  jaw: "M44 213Q85 189 128 205L112 225L74 236L44 229Z",
  mouth: "M39 208Q80 195 120 208",
  faceMark: marks(8, (i, t) =>
    dot(150 + 56 * t, 177 - 3 * Math.sin(t * Math.PI), 3.1, 2, "#526b96"),
  ),
  back:
    spine(
      "rays",
      216,
      512,
      [59, 43, 19, 13, 21, 26, 32, 36, 38, 43, 49, 53],
      90,
    ) +
    ridge(539, 668, 55, 124) +
    pelvic() +
    vent(519),
  wing: lift(),
  flare: 0.92,
};
// East Asian fourfinger threadfin. Draw the four free rays separately from the fin.
// https://fishdb.sinica.edu.tw/mobi/species.php?id=382273
const thread = {
  id: "vfinger",
  body: [
    "#4a584e",
    "#68777a",
    "#879697",
    "#bad0cf",
    "#d5dcdc",
    "#eee9d8",
    "#dad4b4",
    "#b3a789",
  ],
  fin: ["#504b3b", "#959475", "#d0c595", "#857d64"],
  contour:
    "M37 173Q66 139 126 124C265 88 473 93 588 119Q695 145 778 165L781 216Q706 219 571 239C408 266 177 279 79 229L41 214Z",
  lateral: "M206 160Q418 131 555 168T779 187",
  cheek: "M87 174Q126 115 204 135Q239 147 224 198Q185 238 112 221L146 207Z",
  eye: [140, 153, 16],
  gill: "M201 139Q225 160 214 176L222 188Q201 222 143 224",
  jaw: "M38 191L148 179L136 200Q95 227 57 214Z",
  mouth: "M38 194Q85 184 147 188",
  back:
    spine("rays", 215, 347, [97, 48, 32, 54, 66, 85, 96, 103], 127, 34) +
    ridge(476, 632, 75, 144) +
    fan(
      "pelf",
      "M351 236L447 293Q390 291 362 258Z",
      (t) => [353 + 21 * t, 235],
      (t) => [378 + t * 69, 284 + 19 * t],
      10,
    ) +
    fan(
      "anal",
      "M476 236Q528 275 609 290L597 225Z",
      (t) => [478 + 115 * t, 224],
      (t) => [503 + 117 * t, 258 + 37 * t],
      15,
    ),
  wing:
    fan(
      "pc",
      "M220 198Q253 179 372 173Q325 213 265 223Q232 225 220 216Z",
      (t) => [220, 193 + 23 * t],
      (t) => [375 - 102 * t, 170 + 57 * t],
      17,
      gold[1],
    ) +
    marks(4, (i, t) => {
      let w = `M${232 + 7 * t} ${214 + 16 * t}C${282 + 36 * t} ${234 + 58 * t} ${310 + 60 * t} ${242 + 136 * t} ${386 + 75 * t} ${221 + 107 * t}`;
      return (
        path(w, "none", oil, 3.3) +
        place("translate(0 -.7)", path(w, "none", "#eecd76", 1.7))
      );
    }),
  flare: 1.15,
};
// Nibea albiflora. Two dorsal regions, a diamond tail and slanted rows of spots.
// https://www.fao.org/4/e9163e/E9163e3n.pdf#page=11
// https://fishdb.sinica.edu.tw/taxon/382476-fishdb
const drum = {
  id: "vnibea",
  tail: "diamond",
  body: [
    "#5a4950",
    "#6c5760",
    "#988681",
    "#c3ac8b",
    "#f4d89e",
    "#efdba3",
    "#dfc596",
    "#af925c",
  ],
  fin: gold,
  contour:
    "M40 175Q45 133 127 119Q228 74 376 91C538 107 684 156 760 166L778 224Q699 217 638 228C492 262 185 287 80 230L43 207Z",
  lateral: "M201 147Q301 105 494 144T791 190",
  paint: marks(29, (i, t) =>
    marks(11, (j, v) =>
      dot(
        224 + t * 534 + v * 51,
        228 - v * 134 + t * 12,
        4.1 - t * 1.4,
        2.8,
        umber,
        "none",
        0,
        0.48,
      ),
    ),
  ),
  cheek: "M96 167Q169 100 213 128L234 156Q269 213 157 235L106 214L152 198Z",
  eye: [132, 144, 18],
  gill: "M206 129Q237 149 226 178L239 188Q213 230 163 232",
  jaw: "M39 179L162 173L159 196Q87 220 57 209L42 200Z",
  mouth: "M43 187Q82 185 156 180",
  back:
    spine("rays", 215, 375, [84, 49, 38, 36, 46, 58, 61, 65, 72, 77, 86], 121) +
    ridge(416, 734, 81, 166) +
    fan(
      "anal",
      "M532 225L582 289L590 276L634 273L622 221Z",
      (t) => [548 + t * 69, 216],
      (t) => [575 + 66 * t, 290 - 14 * t],
      11,
    ) +
    fan(
      "pelf",
      "M251 251Q277 287 365 303 Q322 277 287 246L266 228Z",
      (t) => [259 + 20 * t, 229],
      (t) => [292 + 74 * t, 270 + 26 * t],
      10,
    ),
  wing: fan(
    "side",
    "M221 179Q265 176 356 215Q298 229 250 210L226 196Z",
    (t) => [221, 179 + t * 20],
    (t) => [360 - 55 * t, 213 + 12 * t],
    18,
  ),
};
// Historical Taiwanese entry for Lagocephalus gloveri. A risk archive only.
// https://fishdb.sinica.edu.tw/chi/species.php?id=383032
const globe = {
  id: "vglove",
  smooth: true,
  tail: "notch",
  body: [
    "#343e38",
    "#566154",
    "#737968",
    "#9b9e8c",
    "#d7d8c8",
    "#f2eee2",
    "#ece7d3",
    "#b0ab98",
  ],
  fin: ["#897c33", "#b5a642", "#eed871", "#ab9652"],
  contour:
    "M43 199C12 161 66 116 129 104C204 76 378 60 532 109Q685 160 789 171L788 215Q653 210 504 256Q246 335 96 250Q61 235 43 199Z",
  paint:
    marks(10, (i, t) =>
      path(
        `M54 ${166 + t * 51}Q240 ${136 + t * 70} 438 ${167 + t * 38}T793 ${182 + t * 26}`,
        "none",
        ivory,
        2,
        0.16,
      ),
    ) +
    marks(46, (i, t) =>
      path(
        `M${168 + 326 * t} ${110 + (i % 4) * 5}l3 -3 2 4`,
        "none",
        umber,
        1,
        0.64,
      ),
    ),
  cheek: "M69 142Q139 95 202 127L230 154Q207 187 191 215Q136 221 69 178Z",
  eye: [132, 134, 25],
  gill: "M201 143Q224 169 208 202",
  jaw: "M46 189L73 185Q94 217 66 218Q47 209 46 189Z",
  mouth: "M40 189Q55 181 80 190",
  faceMark:
    path(
      "M48 175L32 172Q29 189 45 191L46 202L63 207L59 194Q80 183 62 171Z",
      "#dfc6af",
      umber,
      1.4,
    ) + path("M37 189L69 188", "none", umber, 2),
  back:
    fan(
      "dorsal",
      "M538 119Q591 52 689 28Q652 66 629 145Z",
      (t) => [546 + 82 * t, 137],
      (t) => [602 + 96 * t, 63 - 41 * t],
      18,
    ) +
    fan(
      "anal",
      "M567 232Q641 278 672 309Q641 255 637 218Z",
      (t) => [570 + 68 * t, 220],
      (t) => [601 + 75 * t, 263 + 49 * t],
      12,
    ),
  wing:
    fan(
      "pc",
      "M225 157Q286 126 337 165Q344 214 297 226Q257 207 222 201Z",
      (t) => [225, 157 + 44 * t],
      (t) => [338 - 32 * t, 144 + 89 * t],
      22,
      "#bfad75",
    ) +
    path(
      "M84 224Q110 241 237 247Q473 233 555 208Q686 188 781 201",
      "none",
      ivory,
      2.9,
      0.9,
    ),
};
// Oblique profile of the adult snout. Show the lobe emerging from the upper lip.
const lips = () => {
  const d =
    "M141 135Q238 81 354 29Q512 50 536 120Q586 216 460 284Q356 321 194 281L120 259Q78 241 58 202Q58 180 96 174Z";
  return (
    path(d, fill("metal"), umber, 1.65) +
    mask(
      "face",
      d,
      path(d, fill("scales")) +
        marks(18, (i, t) =>
          path(
            `M114 ${122 + t * 90}Q304 ${55 + t * 137} 527 ${64 + t * 186}`,
            "none",
            umber,
            0.7,
            0.28,
          ),
        ),
    ) +
    path(
      "M51 203Q218 158 407 217L401 264Q310 303 202 276Q68 280 51 203Z",
      "#e6b994",
      umber,
      1.8,
    ) +
    marks(24, (i, t) =>
      path(
        `M${65 + t * 350} ${212 - 16 * Math.sin(Math.PI * t)}q-9 26 2 ${32 + 30 * Math.sin(Math.PI * t)}`,
        "none",
        umber,
        0.7,
        0.48,
      ),
    ) +
    path("M80 199Q188 156 392 216Q229 194 76 215Z", "#573f2f", umber, 2) +
    path(
      "M52 200Q42 167 84 158C74 64 192 56 202 136Q238 148 272 162Q318 179 325 195Q188 165 52 200Z",
      fill("lid"),
      umber,
      1.8,
    ) +
    path(
      "M73 173Q113 163 107 143C98 110 133 93 157 107M113 243Q234 285 348 254",
      "none",
      ivory,
      5,
      0.45,
    ) +
    marks(17, (i, t) =>
      path(
        `M${121 + t * 78} ${115 + 37 * t}q19 16 -7 23`,
        "none",
        umber,
        0.6,
        0.61,
      ),
    ) +
    dot(311, 89, 14, 5, umber) +
    dot(339, 79, 5, 4, umber) +
    path(
      "M415 177Q447 208 447 239M468 145Q514 172 490 215",
      "none",
      umber,
      1.9,
      0.63,
    )
  );
};
// Crossed markings, illustrated on a small flank study.
const cross = () => {
  const d = "M49 93Q227 14 409 55L551 97L550 257Q353 303 114 272L51 240Z";
  return (
    path(d, fill("metal"), umber, 1.5) +
    mask(
      "panel",
      d,
      path(d, fill("scales")) +
        marks(7, (i, t) =>
          place(
            `translate(${44 + 468 * t} 0)`,
            path(
              "M30 35L4 91L28 138L1 183L21 284",
              "none",
              "#675939",
              27,
              0.25,
            ) +
              path(
                "M36 31Q44 92 78 85Q38 138 29 143Q50 208 78 187Q41 233 25 299",
                "none",
                "#514729",
                11,
                0.2,
              ),
          ),
        ) +
        path("M28 143Q194 76 548 166", "none", "#554229", 2.7, 0.68) +
        dot(293, 181, 56, 32, "#49412f", "none", 0, 0.41) +
        dot(307, 177, 29, 14, "#615836", "none", 0, 0.46),
    ) +
    fan(
      "wing",
      "M19 132Q99 126 226 157Q125 190 63 169Z",
      (t) => [19, 129 + t * 29],
      (t) => [227 - 105 * t, 154 + 32 * t],
      26,
    )
  );
};
// Detail of the otolith's J-shaped sulcus, no scale implied.
function otolith() {
  const d =
    "M79 202C56 167 87 112 139 83L166 69Q256 23 375 61L419 63Q508 88 540 155L534 179Q492 242 382 269L348 267Q198 288 112 235Z";
  return (
    path(d, fill("shell"), umber, 2) +
    marks(14, (i, t) =>
      place(
        `translate(${300 * t * 0.74} ${164 * t * 0.74}) scale(${1 - t * 0.74})`,
        path(d, "none", i % 2 ? umber : ivory, 1.15, 0.42),
      ),
    ) +
    path(
      "M91 157Q132 93 248 121L260 148Q322 151 428 131Q504 117 492 204Q476 243 423 254L406 248Q488 191 453 164Q441 158 380 173Q303 187 243 173Q167 214 91 157Z",
      "#c1aa77",
      "#80673e",
      2,
      0.86,
    ) +
    path(
      "M125 160Q188 195 235 161M260 167Q340 175 425 150Q490 138 471 198",
      "none",
      ivory,
      3,
      0.7,
    )
  );
}
// Keep drawings on transparent plates so they can also be used offline.
async function render(c, body, w = 960, h = 355) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * 2}" height="${h * 2}" viewBox="0 0 ${w} ${h}" stroke-linejoin="round" stroke-linecap="round"><defs>${definitions(c)}</defs>${body}</svg>`;
  const out = join(dir, c.id + ".webp");
  await sharp(Buffer.from(svg))
    .resize({ width: Math.round(w * 1.52) })
    .webp({ quality: 93 })
    .toFile(out);
}
for (const c of [tang, emperor, dentex, thread, drum, globe])
  await render(c, plate(c));
await render({ ...tang, id: "vtanglip" }, lips(), 596, 326);
await render({ ...emperor, id: "vnetwork" }, cross(), 596, 326);
await render({ ...drum, id: "vstone" }, otolith(), 596, 326);
// Crooked rays and the two white ends of the deeply indented tail are
// enlarged here. The drawing cannot distinguish toxic pufferfish.
function caudalView() {
  const d =
    "M48 115C215 128 316 112 518 24Q458 110 520 188Q466 257 515 349Q340 266 48 248Z";
  return (
    fan(
      "main",
      d,
      (t) => [50, 112 + 134 * t],
      (t) => [535 - 47 * Math.abs(Math.sin(2 * Math.PI * t)), 14 + 344 * t],
      34,
      "#474d3c",
    ) +
    path(
      "M418 67L518 24Q490 67 499 108Q459 105 418 67M409 309Q466 280 499 260Q493 308 515 349Q458 325 409 309Z",
      "#f1efdd",
      oil,
      1.35,
    ) +
    path("M18 116L134 115Q91 154 130 258L18 246Z", fill("metal"), umber, 1.75) +
    path("M38 218Q86 213 128 223", "none", ivory, 3.2, 0.78)
  );
}
await render({ ...globe, id: "vwhitefin" }, caudalView(), 574, 377);
