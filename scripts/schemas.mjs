// Dessine les schémas originaux de Nuages (SVG -> WebP 480, 960 et 1600 px) dans public/images/<id>/
// Usage : node scripts/schemas.mjs [id-du-nuage …]   (sans id : tous les schémas)
//
// « entete » : image du haut de la page. Elle est recadrée en bandeau sur PC et presque au carré
// sur téléphone : garder l'essentiel entre x = 310 et 1290 et entre y = 130 et 690 (sur 1600 × 900).
// Schémas de section : au moins 1,6 fois plus larges que hauts, sinon ils sont rognés.
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const FOND = "#FBF8F4", ENCRE = "#2B2740", DOUCE = "#5E5874", ACCENT = "#C4533A", GRIS = "#B9B4C8", PALE = "#ECE7F2";
const POLICE = `font-family="Segoe UI, Arial, sans-serif"`;

const txt = (x, y, s, t, { c = ENCRE, a = "start", g = 400 } = {}) =>
  `<text x="${x}" y="${y}" font-size="${s}" ${POLICE} fill="${c}" text-anchor="${a}" font-weight="${g}">${t}</text>`;
const rect = (x, y, w, h, c, r = 8, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${o}/>`;
const ligne = (x1, y1, x2, y2, c = ENCRE, e = 4, o = "") => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${e}" ${o}/>`;
const tirets = `stroke-dasharray="18 14"`;
const fleche = (x1, y1, x2, y2, c = ENCRE, e = 5, o = "") => ligne(x1, y1, x2, y2, c, e, `marker-end="url(#${c === ACCENT ? "pa" : "pe"})" ${o}`);
const svg = (w, h, contenu) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <defs>${[["pa", ACCENT], ["pe", ENCRE]].map(([id, c]) => `<marker id="${id}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${c}"/></marker>`).join("")}</defs>
  <rect width="${w}" height="${h}" fill="${FOND}"/>${contenu}</svg>`;

// Courbe : points calculés par f sur [de, a], placés par px(x), py(y)
const courbe = (f, de, a, px, py, c, e = 7, o = "") => {
  let d = "";
  for (let i = 0; i <= 400; i++) {
    const x = de + ((a - de) * i) / 400;
    d += `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(f(x)).toFixed(1)} `;
  }
  return `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linejoin="round" ${o}/>`;
};

/* ---------- Montage ---------- */

const silhouette = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})"><circle cy="-70" r="38" fill="${ENCRE}"/><path d="M-70 60 Q-70 -20 0 -22 Q70 -20 70 60 Z" fill="${ENCRE}"/></g>`;
// Personnage vu de dessus, le triangle indique le regard
const perso = (x, y, lettre, angle, r = 38) => `<g transform="translate(${x} ${y})"><path d="M${r - 6} -20 L${r + 26} 0 L${r - 6} 20 Z" fill="${ENCRE}" transform="rotate(${angle})"/><circle r="${r}" fill="${ENCRE}"/>${txt(0, 12, 34, lettre, { c: FOND, a: "middle", g: 600 })}</g>`;
const camera = (x, y, cx, cy, c, n = "") => {
  const a = (Math.atan2(cy - y, cx - x) * 180) / Math.PI;
  return `<g transform="translate(${x} ${y}) rotate(${a})">${rect(-38, -26, 58, 52, c)}<path d="M20 -14 L48 -28 L48 28 L20 14 Z" fill="${c}"/></g>${txt(x - 8 * Math.cos((a * Math.PI) / 180), y + 10 - 8 * Math.sin((a * Math.PI) / 180), 28, n, { c: FOND, a: "middle", g: 600 })}`;
};

const axe = (y, ry) => `<path d="M 330 ${y} A 470 ${ry} 0 0 0 1270 ${y} Z" fill="${PALE}"/>${ligne(60, y, 1540, y, ACCENT, 6, tirets)}${perso(590, y, "A", 0)}${perso(1010, y, "B", 180)}`;
const regleEntete = () => svg(1600, 900, `${axe(300, 330)}${camera(490, 530, 800, 300, ENCRE, 1)}${camera(800, 630, 800, 300, ENCRE, 2)}${camera(1110, 530, 800, 300, ENCRE, 3)}`);
const regleSchema = () => svg(1600, 1000, `
  ${txt(80, 90, 44, "La règle des 180 degrés, vue de dessus", { g: 600 })}
  ${axe(450, 370)}${txt(1290, 425, 30, "axe d'action", { c: ACCENT, g: 600 })}
  ${camera(480, 705, 800, 450, ENCRE, 1)}${camera(800, 820, 800, 450, ENCRE, 2)}${camera(1120, 705, 800, 450, ENCRE, 3)}
  ${camera(800, 230, 800, 450, GRIS)}${ligne(750, 180, 850, 280, ACCENT, 8)}${ligne(850, 180, 750, 280, ACCENT, 8)}
  ${txt(890, 225, 30, "Franchir l'axe : A et B", { c: DOUCE })}${txt(890, 263, 30, "semblent échanger leur place", { c: DOUCE })}
  ${txt(800, 945, 32, "Caméras 1, 2 et 3 du même côté : A reste à gauche, B à droite", { c: DOUCE, a: "middle" })}`);

const cadre = (x, y, w, h, contenu, id) => `<g transform="translate(${x} ${y})"><clipPath id="${id}"><rect width="${w}" height="${h}" rx="12"/></clipPath>${rect(0, 0, w, h, PALE, 12)}<g clip-path="url(#${id})">${contenu}</g><rect width="${w}" height="${h}" rx="12" fill="none" stroke="${ENCRE}" stroke-width="5"/></g>`;
const boite = (x, y, e = 1) => `<g transform="translate(${x} ${y}) scale(${e})">${rect(-70, -20, 140, 110, ACCENT)}${rect(-45, -46, 90, 30, ENCRE, 6)}</g>`;
const raccordsEntete = () => svg(1600, 900, `
  ${cadre(330, 210, 440, 380, `${silhouette(140, 320, 1.35)}${fleche(235, 225, 405, 225, ACCENT, 8, tirets)}`, "a")}
  ${cadre(830, 210, 440, 380, boite(220, 195, 1.5), "b")}`);
function raccordsSchema(nom, plan1, plan2, t1, t2) {
  return svg(1600, 560, `${txt(80, 80, 42, nom, { g: 600 })}
    ${cadre(80, 120, 640, 340, plan1, "a")}${cadre(880, 120, 640, 340, plan2, "b")}
    ${fleche(755, 290, 835, 290)}${txt(795, 265, 28, "coupe", { c: DOUCE, a: "middle" })}
    ${txt(80, 510, 32, t1, { c: DOUCE })}${txt(880, 510, 32, t2, { c: DOUCE })}`);
}
const raccordMouvement = () => raccordsSchema("Raccord dans le mouvement",
  `${rect(400, 30, 170, 320, ENCRE, 0)}<circle cx="432" cy="195" r="13" fill="${FOND}"/><path d="M0 235 L330 195 L405 195" fill="none" stroke="${ACCENT}" stroke-width="30" stroke-linecap="round" stroke-linejoin="round"/>`,
  `${rect(90, 30, 190, 320, ENCRE, 0)}<path d="M280 30 L410 75 L410 305 L280 350 Z" fill="${GRIS}"/>${silhouette(185, 290, 0.95).replaceAll(ENCRE, ACCENT)}`,
  "Plan 1 : la main se pose sur la poignée", "Plan 2 : la porte s'ouvre, le geste continue");
const raccordAxe = () => raccordsSchema("Raccord dans l'axe", silhouette(320, 280, 0.85), silhouette(320, 320, 2.3), "Plan 1 : plan large", "Plan 2 : même axe, plus près");

function timeline(x, y, u, h, aSon, textes) {
  const c = x + 5 * u, s = x + aSon * u, bas = y + 2 * h + 34;
  const clip = (cx, cy, w, coul, t) => rect(cx, cy, w, h, coul) + (textes ? txt(cx + 18, cy + h / 2 + 10, 28, t, { c: coul === ENCRE ? FOND : ENCRE, g: 600 }) : "");
  const forme = s < c
    ? `M ${c} ${y - 14} L ${c} ${bas - 34} Q ${c} ${bas} ${c - 34} ${bas} L ${s} ${bas}`
    : `M ${c} ${y - 14} L ${c} ${bas} L ${s} ${bas}`;
  return `${clip(x, y, 5 * u, ENCRE, "Plan A")}${clip(c, y, 5 * u, GRIS, "Plan B")}${clip(x, y + h + 12, aSon * u, ENCRE, "Son A")}${clip(s, y + h + 12, (10 - aSon) * u, GRIS, "Son B")}
    <path d="${forme}" fill="none" stroke="${ACCENT}" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/>`;
}
const jlEntete = () => svg(1600, 900, `${timeline(330, 175, 94, 78, 3.4, false)}${timeline(330, 455, 94, 78, 6.6, false)}`);
const jlSchema = () => svg(1600, 1000, `
  ${txt(80, 85, 44, "Deux coupes décalées sur la timeline", { g: 600 })}
  ${[["J-cut", "On entend le plan B avant de le voir", 3.5, 160], ["L-cut", "On entend encore le plan A alors qu'on voit déjà le plan B", 6.5, 550]].map(([n, s, a, y]) => `
    ${txt(80, y, 38, n, { g: 600 })}${txt(80, y + 40, 30, s, { c: DOUCE })}${txt(230, y + 115, 30, "Image", { c: DOUCE, a: "end" })}${txt(230, y + 203, 30, "Son", { c: DOUCE, a: "end" })}${timeline(260, y + 67, 126, 76, a, true)}`).join("")}
  ${txt(80, 950, 30, "Le trait corail dessine la lettre.", { c: DOUCE })}`);

/* ---------- Colorimétrie ---------- */

// Couleurs primaires (x, y) : Rec. UIT-R BT.709, SMPTE EG 432-1 (registre ICC), Rec. UIT-R BT.2020
const GAMUTS = {
  "Rec. 2020": [[0.708, 0.292], [0.17, 0.797], [0.131, 0.046]],
  "DCI-P3": [[0.68, 0.32], [0.265, 0.69], [0.15, 0.06]],
  "Rec. 709": [[0.64, 0.33], [0.3, 0.6], [0.15, 0.06]],
};
function gamutsEntete() {
  // Les triangles sont élargis (x étiré) pour tenir dans le bandeau
  const px = (x) => 330 + ((x - 0.1) / 0.64) * 940, py = (y) => 690 - ((y - 0.03) / 0.79) * 560;
  const tri = (n, fond, c, e) => `<polygon points="${GAMUTS[n].map(([x, y]) => `${px(x)},${py(y)}`).join(" ")}" fill="${fond}" stroke="${c}" stroke-width="${e}" stroke-linejoin="round"/>`;
  return svg(1600, 900, `${tri("Rec. 2020", PALE, ENCRE, 6)}${tri("DCI-P3", "#D9D2E4", ENCRE, 6)}${tri("Rec. 709", FOND, ACCENT, 8)}
    ${txt(610, 560, 34, "Rec. 709", { c: ACCENT, g: 600 })}<circle cx="${px(0.3127)}" cy="${py(0.329)}" r="11" fill="${ENCRE}"/>`);
}

// Contour des couleurs visibles (CIE 1931, observateur 2°), de 380 à 700 nm
const LOCUS = [[0.1741, 0.005], [0.1714, 0.0051], [0.1644, 0.0109], [0.1566, 0.0177], [0.144, 0.0297], [0.1241, 0.0578], [0.1096, 0.0868], [0.0913, 0.1327], [0.0687, 0.2007], [0.0454, 0.295], [0.0235, 0.4127], [0.0082, 0.5384], [0.0039, 0.6548], [0.0139, 0.7502], [0.0389, 0.812], [0.0743, 0.8338], [0.1142, 0.8262], [0.1547, 0.8059], [0.1929, 0.7816], [0.2296, 0.7543], [0.3016, 0.6923], [0.3731, 0.6245], [0.4441, 0.5547], [0.5125, 0.4866], [0.5752, 0.4242], [0.627, 0.3725], [0.6658, 0.334], [0.6915, 0.3083], [0.719, 0.2809], [0.7347, 0.2653]];
const aire = (p) => Math.abs(p.reduce((s, [x, y], i) => { const [u, v] = p[(i + 1) % p.length]; return s + x * v - u * y; }, 0)) / 2;
function gamutsSchema() {
  const px = (x) => 90 + x * 960, py = (y) => 915 - y * 960;
  const pts = (t) => t.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(" ");
  const tri = (n, c, e, o = "") => `<polygon points="${pts(GAMUTS[n])}" fill="none" stroke="${c}" stroke-width="${e}" stroke-linejoin="round" ${o}/>`;
  return svg(1600, 1000, `<polygon points="${pts(LOCUS)}" fill="${PALE}" stroke="${GRIS}" stroke-width="4" stroke-linejoin="round"/>
    ${tri("Rec. 2020", ENCRE, 7)}${tri("DCI-P3", ENCRE, 6, `stroke-dasharray="16 12"`)}${tri("Rec. 709", ACCENT, 7)}
    <circle cx="${px(0.3127)}" cy="${py(0.329)}" r="10" fill="${ENCRE}"/>${txt(px(0.3127) + 22, py(0.329) + 10, 30, "blanc D65")}
    ${txt(900, 130, 44, "Trois gamuts sur la carte CIE 1931", { g: 600 }).replace('x="900"', 'x="800"')}
    ${[["Rec. 2020", "ultra haute définition", ENCRE, ""], ["DCI-P3", "cinéma numérique", ENCRE, `stroke-dasharray="16 12"`], ["Rec. 709", "télévision HD", ACCENT, ""]].map(([n, d, c, o], i) => ligne(980, 250 + i * 110, 1070, 250 + i * 110, c, 7, o) + txt(1095, 248 + i * 110, 34, n, { g: 600 }) + txt(1095, 288 + i * 110, 30, d, { c: DOUCE })).join("")}
    ${rect(980, 570, 90, 44, PALE, 6, `stroke="${GRIS}" stroke-width="4"`)}${txt(1095, 602, 32, "couleurs visibles par l'œil", { c: DOUCE })}`);
}

// LogC3 à EI 800 (spécification ARRI) et Rec. 709 (Rec. UIT-R BT.709, 1.2), x = diaphs autour du gris 18 %
const logc3 = (d) => { const x = 0.18 * 2 ** d; return x > 0.010591 ? 0.24719 * Math.log10(5.555556 * x + 0.052272) + 0.385537 : 5.367655 * x + 0.092809; };
const rec709 = (d) => { const l = Math.min(1, 0.18 * 2 ** d); return l >= 0.018 ? 1.099 * l ** 0.45 - 0.099 : 4.5 * l; };
function logSchema() {
  const px = (d) => 200 + ((d + 7) / 15) * 1300, py = (v) => 780 - v * 610;
  let g = "";
  for (let d = -6; d <= 8; d += 2) g += ligne(px(d), 170, px(d), 780, PALE, 3) + txt(px(d), 825, 28, d > 0 ? `+${d}` : `${d}`.replace("-", "−"), { c: DOUCE, a: "middle" });
  for (const v of [0, 0.5, 1]) g += ligne(200, py(v), 1500, py(v), GRIS, 2) + txt(180, py(v) + 10, 28, `${v * 100} %`, { c: DOUCE, a: "end" });
  return svg(1600, 960, `${txt(80, 85, 44, "Même lumière, deux façons de l'enregistrer", { g: 600 })}${g}
    ${courbe(rec709, -7, 8, px, py, ENCRE)}${courbe(logc3, -7, 8, px, py, ACCENT, 9)}
    ${txt(1500, py(1) - 18, 32, "Rec. 709 : blanc atteint, le reste est coupé", { g: 600, a: "end" })}
    ${txt(px(4.2), py(0.6), 32, "Log : chaque diaph", { c: ACCENT, g: 600 })}${txt(px(4.2), py(0.6) + 40, 32, "ajoute le même pas", { c: ACCENT, g: 600 })}
    ${txt(850, 885, 30, "Exposition, en diaphs au-dessus ou au-dessous du gris moyen", { c: DOUCE, a: "middle" })}
    ${txt(80, 135, 28, "Niveau du signal", { c: DOUCE })}`);
}

// Vectorscope : rouge vers 11 h, bleu à 3 h, vert vers 7 h ; ligne des tons chair vers 10 h 30
function vectorscope() {
  const cx = 470, cy = 500, R = 380;
  const pos = (deg, r) => [cx + r * Math.cos((deg * Math.PI) / 180), cy - r * Math.sin((deg * Math.PI) / 180)];
  const cibles = [["R", 104], ["Mg", 61], ["B", 347], ["Cy", 284], ["V", 241], ["J", 167]];
  const nuage = (deg, r0, r1, n, ouverture, c) => {
    let s = "", g = 7;
    const alea = () => ((g = (g * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i++) { const [x, y] = pos(deg + (alea() - 0.5) * ouverture, r0 + alea() * (r1 - r0)); s += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="5" fill="${c}" opacity="0.75"/>`; }
    return s;
  };
  const [tx, ty] = pos(123, R);
  return svg(1600, 1000, `
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="${PALE}" stroke="${ENCRE}" stroke-width="5"/>
    ${ligne(cx - R, cy, cx + R, cy, GRIS, 3)}${ligne(cx, cy - R, cx, cy + R, GRIS, 3)}
    ${cibles.map(([n, d]) => { const [x, y] = pos(d, R * 0.74); return `<rect x="${x - 24}" y="${y - 24}" width="48" height="48" fill="none" stroke="${DOUCE}" stroke-width="4"/>${txt(x, y + 10, 26, n, { c: DOUCE, a: "middle", g: 600 })}`; }).join("")}
    ${ligne(cx, cy, tx, ty, ACCENT, 6)}${nuage(123, 50, 170, 70, 13, ENCRE)}<circle cx="${cx}" cy="${cy}" r="12" fill="${ENCRE}"/>
    ${txt(950, 150, 44, "Lire un vectorscope", { g: 600 })}
    ${[["Au centre", "le noir, les gris et le blanc"], ["Plus on s'éloigne du centre", "plus la couleur est saturée"], ["L'angle donne la teinte", "rouge, magenta, bleu, cyan, vert, jaune"]].map(([a, b], i) => txt(950, 270 + i * 150, 34, a, { g: 600 }) + txt(950, 315 + i * 150, 32, b, { c: DOUCE })).join("")}
    ${ligne(950, 708, 1030, 708, ACCENT, 6)}${txt(1050, 720, 34, "Ligne des tons chair", { c: ACCENT, g: 600 })}
    ${txt(950, 765, 32, "les peaux de toutes les carnations", { c: DOUCE })}${txt(950, 807, 32, "se placent tout près d'elle", { c: DOUCE })}`);
}

const bulle = (x, y, w, h, t, sous, c = PALE, ct = ENCRE) => `${rect(x, y, w, h, c, 14)}${txt(x + w / 2, y + h / 2 + (sous ? -4 : 12), 32, t, { a: "middle", g: 600, c: ct })}${sous ? txt(x + w / 2, y + h / 2 + 34, 26, sous, { a: "middle", c: ct === ENCRE ? DOUCE : ct }) : ""}`;
function acesEntete() {
  const ys = [190, 365, 540];
  return svg(1600, 900, `${ys.map((y) => fleche(500, y + 55, 655, 420 + (y - 365) * 0.35) + fleche(945, 420 + (y - 365) * 0.35, 1090, y + 55)).join("")}
    ${ys.map((y) => `<g transform="translate(420 ${y + 55})">${rect(-70, -38, 100, 76, ENCRE)}<path d="M30 -18 L66 -38 L66 38 L30 18 Z" fill="${ENCRE}"/></g>`).join("")}
    <circle cx="800" cy="420" r="140" fill="${ACCENT}"/>${txt(800, 440, 60, "ACES", { c: FOND, a: "middle", g: 600 })}
    ${ys.map((y) => `${rect(1110, y, 170, 100, PALE, 10, `stroke="${ENCRE}" stroke-width="5"`)}${ligne(1160, y + 118, 1230, y + 118, ENCRE, 6)}`).join("")}`);
}
function acesSchema() {
  const ent = [["Caméra 1"], ["Caméra 2"], ["Images de synthèse"]], sor = [["Cinéma"], ["Télévision SDR"], ["Vidéo HDR"]], ys = [210, 410, 610];
  return svg(1600, 960, `${txt(80, 90, 44, "Le trajet d'une image dans ACES", { g: 600 })}
    ${ys.map((y) => fleche(410, y + 60, 618, 470 + (y - 410) * 0.3) + fleche(982, 470 + (y - 410) * 0.3, 1178, y + 60)).join("")}
    ${ent.map(([t], i) => bulle(80, ys[i], 320, 120, t)).join("")}
    ${bulle(630, 350, 340, 240, "ACES2065-1", "l'espace commun", ACCENT, FOND)}
    ${sor.map(([t], i) => bulle(1190, ys[i], 330, 120, t)).join("")}
    ${txt(515, 800, 32, "Transformation d'entrée", { a: "middle", g: 600 })}${txt(515, 842, 28, "propre à chaque caméra", { a: "middle", c: DOUCE })}
    ${txt(1085, 800, 32, "Transformation de sortie", { a: "middle", g: 600 })}${txt(1085, 842, 28, "propre à chaque type d'écran", { a: "middle", c: DOUCE })}
    ${ligne(515, 765, 515, 590, GRIS, 4, tirets)}${ligne(1085, 765, 1085, 590, GRIS, 4, tirets)}`);
}

// PQ (SMPTE ST 2084) et HLG sur un écran de 1 000 cd/m² (gamma système 1,2), formules de la Rec. UIT-R BT.2100
const pq = (v) => { const p = v ** (1 / 78.84375); return 10000 * (Math.max(p - 0.8359375, 0) / (18.8515625 - 18.6875 * p)) ** (1 / 0.1593017578125); };
const hlg = (v) => 1000 * (v <= 0.5 ? (v * v) / 3 : (Math.exp((v - 0.55991073) / 0.17883277) + 0.28466892) / 12) ** 1.2;
const log10 = (x) => Math.log10(Math.max(x, 0.01));
function hdrEntete() {
  const px = (v) => 310 + v * 980, py = (l) => 690 - ((l + 2) / 6) * 540;
  return svg(1600, 900, `${[-1, 0, 1, 2, 3, 4].map((l) => ligne(310, py(l), 1290, py(l), PALE, 4)).join("")}
    ${rect(310, py(2), 980, 690 - py(2), PALE, 0)}${courbe((v) => log10(hlg(v)), 0.02, 1, px, py, ENCRE, 10)}${courbe((v) => log10(pq(v)), 0.06, 1, px, py, ACCENT, 12)}`);
}
function hdrSchema() {
  const px = (v) => 220 + v * 1250, py = (l) => 790 - ((l + 2) / 6) * 620;
  const noms = { "-2": "0,01", "-1": "0,1", 0: "1", 1: "10", 2: "100", 3: "1 000", 4: "10 000" };
  let g = "";
  for (let l = -2; l <= 4; l++) g += ligne(220, py(l), 1470, py(l), l === 2 ? GRIS : PALE, 3) + txt(200, py(l) + 10, 28, noms[l], { c: DOUCE, a: "end" });
  for (const v of [0, 0.25, 0.5, 0.75, 1]) g += txt(px(v), 835, 28, `${v * 100} %`, { c: DOUCE, a: "middle" });
  const blanc = log10(203);
  return svg(1600, 960, `${txt(80, 80, 44, "PQ et HLG : du signal à la lumière", { g: 600 })}${txt(80, 128, 28, "Luminance de l'écran, en cd/m² (nits)", { c: DOUCE })}${g}
    ${ligne(220, py(blanc), 1470, py(blanc), DOUCE, 3, tirets)}${txt(240, py(blanc) - 16, 28, "blanc de référence HDR : 203", { c: DOUCE })}
    ${courbe((v) => log10(hlg(v)), 0.02, 1, px, py, ENCRE)}${courbe((v) => log10(pq(v)), 0.06, 1, px, py, ACCENT, 9)}
    <circle cx="${px(0.58)}" cy="${py(blanc)}" r="13" fill="${ACCENT}"/><circle cx="${px(0.75)}" cy="${py(blanc)}" r="13" fill="${ENCRE}"/>
    ${txt(px(0.86), py(3.75), 34, "PQ", { c: ACCENT, g: 600, a: "end" })}${txt(px(0.86), py(1.75), 34, "HLG, écran de 1 000 nits", { g: 600 , a: "start"}).replace(`x="${px(0.86)}"`, `x="${px(0.68)}"`)}
    ${txt(845, 895, 30, "Niveau du signal", { c: DOUCE, a: "middle" })}`);
}

/* ---------- Informatique ---------- */

function bitsSchema() {
  // « K » vaut 1001011 en ASCII (RFC 20), soit 75
  const bits = [1, 0, 0, 1, 0, 1, 1];
  return svg(1600, 840, `${txt(80, 90, 44, "Sept interrupteurs pour écrire la lettre K", { g: 600 })}
    ${bits.map((b, i) => { const x = 170 + i * 180; return `${rect(x, 170, 130, 250, b ? "#F3DDD7" : PALE, 65)}<circle cx="${x + 65}" cy="${b ? 235 : 355}" r="50" fill="${b ? ACCENT : GRIS}"/>
      ${txt(x + 65, 510, 64, b, { a: "middle", g: 600, c: b ? ACCENT : DOUCE })}${txt(x + 65, 575, 34, 2 ** (6 - i), { a: "middle", c: b ? ENCRE : GRIS, g: b ? 600 : 400 })}`; }).join("")}
    ${ligne(170, 625, 1380, 625, GRIS, 3)}
    ${txt(775, 705, 46, "64 + 8 + 2 + 1 = 75", { a: "middle", g: 600 })}${txt(775, 765, 32, "75 est le numéro de la lettre K dans le code ASCII", { a: "middle", c: DOUCE })}`);
}

function turingSchema() {
  const cases = ["1", "0", "1", "1", "0", "", "", ""], l = 150, x0 = 200, y = 250;
  return svg(1600, 860, `${txt(80, 90, 44, "Une étape d'une machine de Turing", { g: 600 })}
    ${cases.map((c, i) => `<rect x="${x0 + i * l}" y="${y}" width="${l}" height="${l}" fill="${i === 4 ? "#F3DDD7" : PALE}" stroke="${ENCRE}" stroke-width="4"/>${txt(x0 + i * l + l / 2, y + 100, 70, c, { a: "middle", g: 600, c: i === 4 ? ACCENT : ENCRE })}`).join("")}
    ${txt(x0 + 8 * l + 25, y + 90, 60, "…", { c: DOUCE })}${txt(x0, y - 25, 30, "Le ruban, aussi long qu'il le faut", { c: DOUCE })}
    <path d="M${x0 + 4.5 * l} ${y + l + 14} l-42 56 h84 Z" fill="${ENCRE}"/>${rect(x0 + 4.5 * l - 150, y + l + 66, 300, 84, ENCRE, 12)}${txt(x0 + 4.5 * l, y + l + 120, 34, "tête, état A", { c: FOND, a: "middle", g: 600 })}
    ${rect(200, 620, 1200, 170, FOND, 16, `stroke="${ACCENT}" stroke-width="5"`)}
    ${txt(240, 690, 34, "Règle : dans l'état A, si la tête lit 0…", { g: 600 })}${txt(240, 745, 34, "elle écrit 1, avance d'une case à droite et passe à l'état B.", { c: DOUCE })}`);
}

function paquetsSchema() {
  const n = { a: [230, 400], r1: [560, 230], r2: [560, 570], r3: [960, 210], r4: [960, 420], r5: [960, 600], b: [1370, 400] };
  const l = (p, q, c, e = 6) => ligne(...n[p], ...n[q], c, e);
  const paquet = (x, y, i) => rect(x - 27, y - 27, 54, 54, ACCENT, 8, `stroke="${FOND}" stroke-width="5"`) + txt(x, y + 12, 34, i, { c: FOND, a: "middle", g: 600 });
  const mil = (p, q, t) => [n[p][0] + (n[q][0] - n[p][0]) * t, n[p][1] + (n[q][1] - n[p][1]) * t];
  return svg(1600, 860, `${txt(80, 90, 44, "Un message découpé en paquets", { g: 600 })}
    ${l("r1", "r4", GRIS, 4)}${l("r2", "r4", GRIS, 4)}${l("r3", "r4", GRIS, 4)}${l("r4", "b", GRIS, 4)}${l("r1", "r2", GRIS, 4)}
    ${l("a", "r1", ENCRE)}${l("r1", "r3", ENCRE)}${l("r3", "b", ENCRE)}${l("a", "r2", ENCRE)}${l("r2", "r5", ENCRE)}${l("r5", "b", ENCRE)}
    ${["r1", "r2", "r3", "r4", "r5"].map((r) => `<circle cx="${n[r][0]}" cy="${n[r][1]}" r="38" fill="${r === "r4" ? GRIS : ENCRE}"/>`).join("")}
    ${[["a", "Serveur"], ["b", "Votre écran"]].map(([p, t]) => `${rect(n[p][0] - 100, n[p][1] - 70, 200, 140, PALE, 14, `stroke="${ENCRE}" stroke-width="5"`)}${txt(n[p][0], n[p][1] + 12, 32, t, { a: "middle", g: 600 })}`).join("")}
    ${paquet(...mil("r1", "r3", 0.5), 1)}${paquet(...mil("r2", "r5", 0.5), 2)}${paquet(...mil("r3", "b", 0.5), 3)}
    ${txt(800, 745, 32, "Les paquets peuvent suivre des chemins différents.", { a: "middle" })}${txt(800, 790, 32, "Grâce à leurs numéros, ils sont remis dans l'ordre à l'arrivée.", { a: "middle", c: DOUCE })}`);
}

function urlSchema() {
  const p = [["http://", 90, 230, ACCENT, "Comment ?", "le langage utilisé"], ["info.cern.ch", 340, 380, ENCRE, "Où ?", "le nom du serveur"], ["/hypertext/WWW/TheProject.html", 740, 780, DOUCE, "Quoi ?", "le document demandé"]];
  return svg(1600, 600, `${txt(90, 100, 44, "L'adresse de la première page Web", { g: 600 })}
    ${p.map(([t, x, w, c, q, d]) => `${rect(x, 190, w, 110, c, 12)}${txt(x + w / 2, 259, 44, t, { c: FOND, a: "middle", g: 600 })}${ligne(x + w / 2, 315, x + w / 2, 375, c, 5)}${txt(x + w / 2, 430, 38, q, { a: "middle", g: 600, c })}${txt(x + w / 2, 480, 30, d, { a: "middle", c: DOUCE })}`).join("")}`);
}

const cadenas = (x, y, e, ouvert, c = ACCENT) => `<g transform="translate(${x} ${y}) scale(${e})"><path d="M-48 0 V-55 A48 48 0 0 1 48 -55 V${ouvert ? -38 : 0}" fill="none" stroke="${ENCRE}" stroke-width="20" stroke-linecap="round" ${ouvert ? `transform="translate(0 -26)"` : ""}/>${ouvert ? rect(-58, -30, 20, 40, ENCRE, 0) : ""}${rect(-80, -8, 160, 130, c, 16)}<circle cy="46" r="15" fill="${FOND}"/><rect x="-6" y="50" width="12" height="36" fill="${FOND}"/></g>`;
const cle = (x, y, e, c = ENCRE) => `<g transform="translate(${x} ${y}) scale(${e})"><circle cx="-70" r="42" fill="none" stroke="${c}" stroke-width="22"/><path d="M-28 0 H100 M62 0 V38 M94 0 V46" fill="none" stroke="${c}" stroke-width="22" stroke-linecap="round"/></g>`;
const lettre = (x, y, e) => `<g transform="translate(${x} ${y}) scale(${e})">${rect(-90, -60, 180, 120, PALE, 8, `stroke="${ENCRE}" stroke-width="7"`)}<path d="M-88 -56 L0 14 L88 -56" fill="none" stroke="${ENCRE}" stroke-width="7" stroke-linejoin="round"/></g>`;
const cleEntete = () => svg(1600, 900, `<circle cx="560" cy="410" r="225" fill="${PALE}"/><circle cx="1040" cy="410" r="225" fill="${PALE}"/>${cadenas(560, 405, 1.35, true)}${cle(1035, 400, 1.35)}`);
function cleSchema() {
  const col = [290, 800, 1310];
  return svg(1600, 860, `${txt(80, 90, 44, "Un cadenas pour tous, une seule clé", { g: 600 })}
    ${col.map((x, i) => `${rect(x - 225, 150, 450, 400, FOND, 18, `stroke="${GRIS}" stroke-width="4"`)}${i < 2 ? fleche(x + 235, 350, x + 278, 350) : ""}`).join("")}
    ${cadenas(col[0], 330, 1.1, true)}
    ${lettre(col[1], 350, 1.75)}${cadenas(col[1], 365, 0.75, false)}
    ${lettre(col[2], 265, 1.15)}${cle(col[2] - 5, 440, 1)}
    ${[["1. Bob publie un cadenas", "C'est sa clé publique :", "tout le monde peut la prendre."], ["2. Alice ferme le message", "Même elle ne peut plus", "l'ouvrir ensuite."], ["3. Bob ouvre avec sa clé", "La clé privée", "n'a jamais voyagé."]].map(([t, a, b], i) => txt(col[i], 625, 35, t, { a: "middle", g: 600 }) + txt(col[i], 680, 30, a, { a: "middle", c: DOUCE }) + txt(col[i], 720, 30, b, { a: "middle", c: DOUCE })).join("")}`);
}

/* ---------- Caméras ---------- */

const arbre = (x, y, e, c = ENCRE, f = ACCENT) => `<g transform="translate(${x} ${y}) scale(${e})">${rect(-16, 0, 32, 150, c, 4)}<circle cy="-60" r="95" fill="${f}"/><circle cx="-62" cy="-8" r="55" fill="${f}"/><circle cx="62" cy="-8" r="55" fill="${f}"/></g>`;
function obscuraSchema() {
  const tx = 780, ty = 430, k = 0.857; // k : taille de l'image par rapport à l'arbre
  return svg(1600, 860, `${txt(80, 90, 44, "Pourquoi l'image est renversée", { g: 600 })}
    ${rect(tx, 170, 600, 520, PALE, 0)}<path d="M${tx} 170 H1380 V690 H${tx} V${ty + 9} M${tx} ${ty - 9} V170" fill="none" stroke="${ENCRE}" stroke-width="16"/>
    ${arbre(290, 400, 1.35)}<g transform="translate(${tx} ${ty}) scale(${-k}) translate(${-tx} ${-ty})">${arbre(290, 400, 1.35)}</g>
    ${[191, 602].map((y) => ligne(290, y, tx + (tx - 290) * k, ty + (ty - y) * k, DOUCE, 4, tirets)).join("")}
    <circle cx="${tx}" cy="${ty}" r="13" fill="${ACCENT}"/>${txt(tx - 20, 735, 32, "petit trou", { a: "end", c: ACCENT, g: 600 })}${ligne(tx - 60, 700, tx - 8, ty + 22, ACCENT, 3)}
    ${txt(290, 735, 32, "dehors", { a: "middle", c: DOUCE })}${txt(1080, 735, 32, "pièce sombre", { a: "middle", c: DOUCE })}
    ${txt(800, 810, 32, "La lumière va tout droit : ce qui part d'en haut arrive en bas.", { a: "middle" })}`);
}

function triangleSchema() {
  const X = [600, 830, 1060, 1290];
  const diaphragme = (x, y, r) => `<circle cx="${x}" cy="${y}" r="68" fill="${ENCRE}"/><circle cx="${x}" cy="${y}" r="${r}" fill="${FOND}"/>`;
  const balle = (x, y, l) => Array.from({ length: 12 }, (_, i) => `<circle cx="${x - l / 2 + (l * i) / 11}" cy="${y}" r="30" fill="${ACCENT}" opacity="${l ? 0.16 : 1}"/>`).join("");
  let g = 7; const alea = () => (g = (g * 16807) % 2147483647) / 2147483647;
  const grain = (x, y, n) => rect(x - 68, y - 55, 136, 110, GRIS, 8) + Array.from({ length: n }, () => rect(x - 64 + alea() * 122, y - 51 + alea() * 96, 6, 6, alea() > 0.5 ? ENCRE : FOND, 0)).join("");
  const rangs = [["Ouverture", "profondeur de champ", ["f/8", "f/5,6", "f/4", "f/2,8"], (x, y, i) => diaphragme(x, y, 18 * Math.SQRT2 ** i)],
    ["Temps de pose", "flou de mouvement", ["1/200", "1/100", "1/50", "1/25"], (x, y, i) => balle(x, y, 12 * 2 ** i - 12)],
    ["ISO", "bruit dans l'image", ["200", "400", "800", "1600"], (x, y, i) => grain(x, y, [0, 25, 70, 170][i])]];
  return svg(1600, 960, `${txt(80, 90, 44, "Trois réglages, trois effets", { g: 600 })}
    ${rangs.map(([n, e, v, f], r) => { const y = 215 + r * 225; return `${txt(80, y, 38, n, { g: 600 })}${txt(80, y + 46, 30, e, { c: DOUCE })}${X.map((x, i) => f(x, y, i) + txt(x, y + 112, 30, v[i], { a: "middle", c: DOUCE })).join("")}`; }).join("")}
    ${fleche(540, 860, 1350, 860, ACCENT)}${txt(945, 915, 32, "à chaque pas, l'image devient deux fois plus claire", { a: "middle", c: ACCENT, g: 600 })}`);
}

function obturationSchema() {
  // Disque : secteur ouvert (clair) de a degrés ; durée à 24 i/s = a / 360 / 24
  const disque = (x, y, r, a) => { const t = ((a - 90) * Math.PI) / 180; return `<circle cx="${x}" cy="${y}" r="${r}" fill="${ENCRE}"/><path d="M${x} ${y} L${x} ${y - r} A${r} ${r} 0 ${a > 180 ? 1 : 0} 1 ${x + r * Math.cos(t)} ${y + r * Math.sin(t)} Z" fill="#F3DDD7" stroke="${ENCRE}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="13" fill="${FOND}"/>`; };
  const balle = (x, y, l) => Array.from({ length: 25 }, (_, i) => `<circle cx="${x - l / 2 + (l * i) / 24}" cy="${y}" r="34" fill="${ACCENT}" opacity="0.1"/>`).join("");
  return svg(1600, 900, `${txt(80, 90, 44, "Plus l'ouverture est large, plus le mouvement est flou", { g: 600 })}
    ${[[45, "1/192 s", "mouvement haché"], [90, "1/96 s", "mouvement sec"], [180, "1/48 s", "rendu habituel du cinéma"]].map(([a, t, d], i) => { const x = 300 + i * 500; return `${disque(x, 300, 150, a)}${balle(x, 550, a * 1.2)}${txt(x, 680, 50, a + "°", { a: "middle", g: 600 })}${txt(x, 735, 34, t, { a: "middle", c: ACCENT, g: 600 })}${txt(x, 782, 30, d, { a: "middle", c: DOUCE })}`; }).join("")}
    ${txt(800, 855, 28, "Temps de pose à 24 images par seconde. Secteur clair : la lumière passe.", { a: "middle", c: DOUCE })}`);
}

function capteurSchema() {
  // Échelle : 15 px par mm. Plein format 36 × 24, Super 35 env. 24 × 18
  const e = 15, cx = 480, cy = 480, r = (Math.hypot(36, 24) / 2) * e + 8;
  const cad = (w, h, c, o = "") => `<rect x="${cx - (w * e) / 2}" y="${cy - (h * e) / 2}" width="${w * e}" height="${h * e}" fill="none" stroke="${c}" stroke-width="7" ${o}/>`;
  return svg(1600, 900, `${txt(80, 90, 44, "Le même objectif, deux capteurs", { g: 600 })}
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${PALE}"/>${silhouette(cx, cy + 70, 1.75)}${cad(36, 24, ENCRE)}${cad(24, 18, ACCENT)}
    ${rect(980, 250, 54, 36, "none", 0, `stroke="${ENCRE}" stroke-width="7"`)}${txt(1065, 282, 38, "Plein format", { g: 600 })}${txt(1065, 328, 30, "36 × 24 mm : il voit large", { c: DOUCE })}
    ${rect(980, 420, 54, 40, "none", 0, `stroke="${ACCENT}" stroke-width="7"`)}${txt(1065, 455, 38, "Super 35", { g: 600, c: ACCENT })}${txt(1065, 501, 30, "environ 24 × 18 mm :", { c: DOUCE })}${txt(1065, 541, 30, "il ne garde que le centre", { c: DOUCE })}
    <circle cx="1007" cy="625" r="27" fill="${PALE}" stroke="${GRIS}" stroke-width="3"/>${txt(1065, 638, 30, "image projetée par l'objectif", { c: DOUCE })}`);
}

function plageSchema() {
  const x0 = 560, u = 54, lignes = [["Écran classique", "environ 8", 8, 0, GRIS], ["Œil, d'un seul regard", "10 à 14", 10, 4, DOUCE], ["Scène en plein soleil", "12 et plus", 12, 0, ENCRE], ["ARRI ALEXA 35", "17, selon ARRI", 17, 0, ACCENT]];
  return svg(1600, 820, `${txt(80, 90, 44, "Des écarts de lumière, en diaphs", { g: 600 })}
    ${[0, 5, 10, 15].map((v) => ligne(x0 + v * u, 150, x0 + v * u, 660, GRIS, 2) + txt(x0 + v * u, 705, 28, v, { a: "middle", c: DOUCE })).join("")}
    ${lignes.map(([n, t, v, p, c], i) => { const y = 175 + i * 122; return `${txt(x0 - 30, y + 50, 33, n, { a: "end", g: 600 })}${rect(x0, y, v * u, 76, c, 8)}${p ? rect(x0 + v * u - 8, y, p * u + 8, 76, c, 8, `opacity="0.4"`) : ""}${txt(x0 + 24, y + 49, 32, t, { c: c === GRIS ? ENCRE : FOND, g: 600 })}`; }).join("")}
    ${txt(x0, 765, 30, "Un diaph de plus = deux fois plus d'écart entre le sombre et le clair", { c: DOUCE })}`);
}

/* ---------- Voitures ---------- */

// Roue vue de face ou de dessus : rectangle arrondi, tourné de a degrés
const roue = (x, y, l, h, a, c = ENCRE, o = "") => `<rect x="${x - l / 2}" y="${y - h / 2}" width="${l}" height="${h}" rx="${l / 4}" fill="${c}" transform="rotate(${a} ${x} ${y})" ${o}/>`;

function carrossageSchema() {
  const vue = (x, a) => {
    const t = (Math.abs(a) * Math.PI) / 180, bas = 36 * Math.sin(t) + 85 * Math.cos(t); // point le plus bas de la roue inclinée
    const coin = (s) => { const g = s * Math.sign(a) * 36, u = (s * a * Math.PI) / 180; return [x + s * 150 + g * Math.cos(u) - 85 * Math.sin(u), 520]; };
    return `${rect(x - 112, 290, 224, 150, PALE, 26)}${rect(x - 82, 240, 164, 80, PALE, 30)}${ligne(x - 150, 435, x + 150, 435, GRIS, 14)}
      ${roue(x - 150, 520 - bas, 72, 170, -a)}${roue(x + 150, 520 - bas, 72, 170, a)}${ligne(x - 215, 523, x + 215, 523, DOUCE, 6)}
      ${a ? [-1, 1].map((s) => `<circle cx="${coin(s)[0]}" cy="${coin(s)[1] - 8}" r="17" fill="${ACCENT}"/>`).join("") : ""}`;
  };
  return svg(1600, 860, `${txt(80, 90, 44, "Le carrossage, voiture vue de face", { g: 600 })}
    ${[[290, -12, "Négatif", "le haut penche vers la voiture", "usure du bord intérieur"], [800, 0, "Nul", "la roue est droite", "usure régulière"], [1310, 12, "Positif", "le haut penche vers l'extérieur", "usure du bord extérieur"]].map(([x, a, n, d, u]) => `${vue(x, a)}${txt(x, 605, 40, n, { a: "middle", g: 600 })}${txt(x, 655, 30, d, { a: "middle", c: DOUCE })}${txt(x, 700, 30, u, { a: "middle", c: a ? ACCENT : DOUCE, g: a ? 600 : 400 })}`).join("")}
    ${txt(800, 805, 30, "Angles très exagérés : en réalité, un degré environ. Point rouge : le bord le plus appuyé.", { a: "middle", c: DOUCE })}`);
}

function geometrieSchema() {
  const dessus = (x, a) => `${rect(x - 95, 200, 190, 400, PALE, 60)}${ligne(x - 130, 300, x + 130, 300, GRIS, 12)}${ligne(x - 130, 530, x + 130, 530, GRIS, 12)}${roue(x - 135, 300, 50, 130, a)}${roue(x + 135, 300, 50, 130, -a)}${roue(x - 135, 530, 50, 130, 0)}${roue(x + 135, 530, 50, 130, 0)}${fleche(x, 270, x, 170, DOUCE, 5)}`;
  const X = 1275, Y = 415, R = 165, p = Math.tan((20 * Math.PI) / 180), sol = Y + R;
  return svg(1600, 860, `${txt(80, 90, 44, "Le pincement et la chasse", { g: 600 })}
    ${dessus(260, 10)}${dessus(690, -10)}
    ${[[260, "Pincement", "l'avant des roues se rapproche"], [690, "Ouverture", "l'avant des roues s'écarte"]].map(([x, n, d]) => txt(x, 675, 40, n, { a: "middle", g: 600 }) + txt(x, 722, 29, d, { a: "middle", c: DOUCE })).join("")}
    <circle cx="${X}" cy="${Y}" r="${R}" fill="${ENCRE}"/><circle cx="${X}" cy="${Y}" r="${R * 0.6}" fill="${PALE}"/><circle cx="${X}" cy="${Y}" r="14" fill="${ENCRE}"/>
    ${ligne(X - 230, sol + 4, X + 230, sol + 4, DOUCE, 6)}${ligne(X, Y - R - 40, X, sol, DOUCE, 4, tirets)}
    ${ligne(X - (R + 60) * p, Y - R - 60, X + R * p, sol, ACCENT, 9)}
    ${ligne(X, sol + 26, X + R * p, sol + 26, ACCENT, 9)}${fleche(X + 190, Y - 120, X + 280, Y - 120, DOUCE, 5)}
    ${txt(X - 105, 165, 30, "axe de pivot", { a: "end", c: ACCENT, g: 600 })}
    ${txt(X, 675, 40, "Chasse", { a: "middle", g: 600 })}${txt(X, 722, 29, "le pneu traîne derrière l'axe", { a: "middle", c: DOUCE })}
    ${txt(800, 805, 30, "À gauche, voiture vue de dessus. À droite, roue vue de côté. Angles exagérés.", { a: "middle", c: DOUCE })}`);
}

function oscillationSchema() {
  // Caisse seule sur ses ressorts : environ 1 Hz. Amortissement réduit 0,03 (ressort presque seul) ou 0,35
  const osc = (z) => (t) => (t < 0 ? 0 : Math.exp(-z * 2 * Math.PI * t) * Math.sin(2 * Math.PI * Math.sqrt(1 - z * z) * t));
  const px = (t) => 330 + t * 230, rang = (y0, z, c, n, d1, d2) => `${ligne(150, y0, 1500, y0, GRIS, 3)}${courbe(osc(z), -0.7, 5, px, (v) => y0 - v * 115, c, 8)}${txt(150, y0 - 135, 38, n, { g: 600, c })}${txt(px(5), y0 + 128, 30, d1, { a: "end", c: DOUCE })}`;
  return svg(1600, 860, `${txt(80, 90, 44, "Après une bosse, la caisse monte et descend", { g: 600 })}
    ${rang(310, 0.03, ENCRE, "Ressort presque seul", "la voiture rebondit longtemps")}
    ${rang(590, 0.35, ACCENT, "Ressort et amortisseur", "le mouvement s'éteint en une oscillation ou deux")}
    ${[0, 1, 2, 3, 4, 5].map((t) => ligne(px(t), 740, px(t), 760, DOUCE, 4) + txt(px(t), 798, 28, t ? `${t} s` : "bosse", { a: "middle", c: DOUCE })).join("")}${ligne(px(0), 750, px(5), 750, DOUCE, 4)}`);
}

function barreSchema() {
  const vue = (x, g, d, c) => {
    const bras = (y1, y2, coul, e, o = "") => `<path d="M${x - 290} ${y1} L${x - 190} 330 H${x + 190} L${x + 290} ${y2}" fill="none" stroke="${coul}" stroke-width="${e}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
    const fl = (px, y) => (y < 440 ? fleche(px, 490, px, 380, c, 8) : fleche(px, 420, px, 530, c, 8));
    return `${bras(440, 440, GRIS, 10, tirets)}${bras(g, d, c, 24)}${[-110, 110].map((k) => rect(x + k - 30, 296, 60, 68, ENCRE, 10)).join("")}
      ${fl(x - 345, g)}${fl(x + 345, d)}`;
  };
  return svg(1600, 800, `${txt(80, 90, 44, "La barre ne travaille que si les roues bougent différemment", { g: 600 })}
    ${vue(400, 350, 350, DOUCE)}${vue(1200, 350, 560, ACCENT)}
    ${txt(400, 655, 38, "Les deux roues montent", { a: "middle", g: 600 })}${txt(400, 703, 30, "la barre pivote, sans résister", { a: "middle", c: DOUCE })}
    ${txt(1200, 655, 38, "Virage : l'une monte, l'autre descend", { a: "middle", g: 600 })}${txt(1200, 703, 30, "la barre se tord et retient la caisse", { a: "middle", c: ACCENT, g: 600 })}
    ${rect(492, 742, 34, 34, ENCRE, 6)}${txt(545, 770, 28, "points de fixation sur la caisse. En gris : position de repos.", { c: DOUCE })}`);
}

function deriveSchema() {
  const X = 350, Y = 500, a = 14, t = (a * Math.PI) / 180, w = 150, h = 380;
  const p = (u, v) => [X + u * Math.cos(t) + v * Math.sin(t), Y - u * Math.sin(t) + v * Math.cos(t)]; // repère de la roue, tournée vers la gauche
  // Empreinte : chaque point touche le sol à l'avant puis recule tout droit, pendant que la roue avance de biais
  const L = 130, dev = (v) => -(v + L) * Math.tan(t) * (v < 70 ? 1 : 1 - (v - 70) / 85);
  const bord = (s) => Array.from({ length: 21 }, (_, i) => -L + (i * 2 * L) / 20).map((v) => p(s * 42 + dev(v) + 14, v));
  const poly = [...bord(-1), ...bord(1).reverse()].map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");
  const [ax, ay] = p(0, -320), [fx, fy] = p(-80, 45), [gx, gy] = p(-230, 45);
  const x0 = 850, y0 = 640, force = (d) => Math.sin(1.55 * Math.atan(0.42 * d)), px = (d) => x0 + d * 42, py = (v) => y0 - v * 380;
  return svg(1600, 900, `${txt(80, 90, 44, "Le pneu se déforme, et c'est ainsi qu'il tient la route", { g: 600 })}
    ${roue(X, Y, w, h, -a, PALE, `stroke="${ENCRE}" stroke-width="6"`)}<polygon points="${poly}" fill="${ACCENT}" opacity="0.55"/>
    ${fleche(X, Y, ax, ay, ENCRE, 7)}${fleche(X, Y, X, Y - 320, ACCENT, 7)}${fleche(fx, fy, gx, gy, ENCRE, 12)}
    <path d="M${X} ${Y - 265} A265 265 0 0 0 ${X - 265 * Math.sin(t)} ${Y - 265 * Math.cos(t)}" fill="none" stroke="${DOUCE}" stroke-width="5"/>
    ${txt(ax - 22, ay + 6, 30, "où pointe la roue", { a: "end", g: 600 })}
    ${txt(X + 24, Y - 304, 30, "où elle va", { c: ACCENT, g: 600 })}${txt(gx - 5, gy + 60, 30, "force", { a: "middle", g: 600 })}
    ${txt(X + 130, Y + 130, 28, "gomme au sol,", { c: ACCENT })}${txt(X + 130, Y + 166, 28, "décalée", { c: ACCENT })}
    ${txt(X, 770, 30, "Roue vue de dessus, angle exagéré", { a: "middle", c: DOUCE })}
    ${fleche(x0, y0, x0, 190, DOUCE, 4)}${fleche(x0, y0, 1520, y0, DOUCE, 4)}${courbe(force, 0, 15, px, py, ACCENT, 9)}
    ${txt(x0 + 20, 200, 30, "force de côté", { c: DOUCE })}${txt(1510, y0 + 45, 30, "angle de dérive", { a: "end", c: DOUCE })}
    ${txt(px(1.3) + 45, py(0.42), 30, "il accroche")}${txt(px(6.4), py(1) - 28, 30, "adhérence maximale", { a: "middle", g: 600 })}${txt(px(13.2), py(0.83) - 50, 30, "il glisse", { a: "middle" })}
    ${txt(1180, 770, 30, "Allure générale de la courbe", { a: "middle", c: DOUCE })}
    ${txt(800, 850, 32, "Pour pousser la voiture dans le virage, le pneu doit rouler légèrement de travers.", { a: "middle" })}`);
}

const SCHEMAS = {
  "la-regle-des-180-degres": { entete: regleEntete, schema: regleSchema },
  "les-raccords": { entete: raccordsEntete, mouvement: raccordMouvement, axe: raccordAxe },
  "le-j-cut-et-le-l-cut": { entete: jlEntete, schema: jlSchema },
  "les-espaces-colorimetriques": { entete: gamutsEntete, schema: gamutsSchema },
  "le-log-et-les-lut": { courbes: logSchema },
  "les-scopes": { vectorscope },
  aces: { entete: acesEntete, schema: acesSchema },
  "le-hdr": { entete: hdrEntete, courbes: hdrSchema },
  "le-binaire": { bits: bitsSchema },
  "la-machine-de-turing": { etape: turingSchema },
  "comment-marche-internet": { paquets: paquetsSchema },
  "le-web": { adresse: urlSchema },
  "le-chiffrement-a-cle-publique": { entete: cleEntete, schema: cleSchema },
  "la-camera-obscura": { rayons: obscuraSchema },
  "le-triangle-d-exposition": { reglages: triangleSchema },
  "l-angle-d-obturation": { disques: obturationSchema },
  "la-taille-du-capteur": { cercle: capteurSchema },
  "la-plage-dynamique": { echelle: plageSchema },
  "le-carrossage": { angles: carrossageSchema },
  "le-pincement-et-la-chasse": { angles: geometrieSchema },
  "le-ressort-et-l-amortisseur": { oscillation: oscillationSchema },
  "la-barre-antiroulis": { torsion: barreSchema },
  "l-angle-de-derive": { courbe: deriveSchema },
};

const ids = process.argv.slice(2);
for (const [id, dessins] of Object.entries(SCHEMAS)) {
  if (ids.length && !ids.includes(id)) continue;
  const dossier = path.join(process.cwd(), "public", "images", id);
  fs.mkdirSync(dossier, { recursive: true });
  for (const [nom, dessin] of Object.entries(dessins)) {
    const source = Buffer.from(dessin());
    for (const t of [480, 960, 1600]) {
      const r = await sharp(source).resize({ width: t }).webp({ quality: 86 }).toFile(path.join(dossier, `${nom}-${t}.webp`));
      if (t === 960) console.log(`${id}/${nom} : ${r.width} × ${r.height}`);
    }
  }
}
// Contrôle : le blanc de référence (203 cd/m²) tombe à 58 % en PQ et 75 % en HLG (rapport UIT-R BT.2408)
console.log(`PQ 58 % = ${pq(0.58).toFixed(0)} cd/m², HLG 75 % = ${hlg(0.75).toFixed(0)} cd/m²`);
// Surfaces comparées au Rec. 709 (le texte du nuage annonce environ 1,4 et 1,9)
console.log(Object.entries(GAMUTS).map(([n, t]) => `${n} × ${(aire(t) / aire(GAMUTS["Rec. 709"])).toFixed(2)}`).join(", "));
