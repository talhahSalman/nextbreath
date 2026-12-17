
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";
import { Delaunay } from "d3-delaunay";

const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const pk = feature(topo, topo.objects.countries).features.find((f) => f.properties?.name === "Pakistan");
if (!pk) throw new Error("Pakistan not found");
const W = 600, H = 560;
const proj = geoMercator().fitExtent([[30, 30], [W - 30, H - 30]], pk);
const d = geoPath(proj).digits(1)(pk);
const CITIES = JSON.parse(readFileSync("scripts/cities.json", "utf8"));
const r1 = (v) => Math.round(v * 10) / 10;
const cities = Object.fromEntries(Object.entries(CITIES).map(([k, ll]) => { const [x, y] = proj(ll); return [k, [r1(x), r1(y)]]; }));
const names = Object.keys(cities);
const vor = Delaunay.from(names.map((k) => cities[k])).voronoi([0, 0, W, H]);
const cells = Object.fromEntries(names.map((k, i) => [k, vor.renderCell(i).replace(/-?\d+\.\d+/g, (m) => r1(+m).toString())]));

// Badge placement: push overlapping badges apart, gently pull each back to its city
const D = 31;                                   // min distance between badge centres
const lab = names.map((k) => [...cities[k]]);
for (let it = 0; it < 400; it++) {
  for (let i = 0; i < lab.length; i++) for (let j = i + 1; j < lab.length; j++) {
    let dx = lab[j][0] - lab[i][0], dy = lab[j][1] - lab[i][1];
    let dist = Math.hypot(dx, dy);
    if (dist < 0.01) { dx = 0.01 * (j - i); dy = 0.01; dist = Math.hypot(dx, dy); }
    if (dist < D) {
      const m = (D - dist) / 2, ux = dx / dist, uy = dy / dist;
      lab[i][0] -= ux * m; lab[i][1] -= uy * m; lab[j][0] += ux * m; lab[j][1] += uy * m;
    }
  }
  for (let i = 0; i < lab.length; i++) {
    const [ax, ay] = cities[names[i]];
    lab[i][0] += (ax - lab[i][0]) * 0.03; lab[i][1] += (ay - lab[i][1]) * 0.03;
    lab[i][0] = Math.min(W - 18, Math.max(18, lab[i][0])); lab[i][1] = Math.min(H - 18, Math.max(18, lab[i][1]));
  }
}
const labels = Object.fromEntries(names.map((k, i) => [k, [r1(lab[i][0]), r1(lab[i][1])]]));
let minGap = Infinity;
for (let i = 0; i < lab.length; i++) for (let j = i + 1; j < lab.length; j++) minGap = Math.min(minGap, Math.hypot(lab[j][0] - lab[i][0], lab[j][1] - lab[i][1]));
writeFileSync("src/data/pakistan_map.json", JSON.stringify({ width: W, height: H, d, cities, cells, labels }));
console.log("Map OK | cities:", names.length, "| closest badges:", r1(minGap), "(needs >= 28)");
