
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
writeFileSync("src/data/pakistan_map.json", JSON.stringify({ width: W, height: H, d, cities, cells }));
console.log("Map OK | cities:", names.length, "| zones:", Object.keys(cells).length);
