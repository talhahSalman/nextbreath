
import { readFileSync, writeFileSync } from "node:fs";
import { feature } from "topojson-client";
import { geoMercator, geoPath } from "d3-geo";

const topo = JSON.parse(readFileSync("node_modules/world-atlas/countries-50m.json", "utf8"));
const pk = feature(topo, topo.objects.countries).features.find((f) => f.properties?.name === "Pakistan");
if (!pk) throw new Error("Pakistan not found");
const W = 600, H = 560;
const proj = geoMercator().fitExtent([[30, 30], [W - 30, H - 30]], pk);
const d = geoPath(proj).digits(1)(pk);
const CITIES = {
  Bahawalpur: [71.6836, 29.3956], Faisalabad: [73.135, 31.4504], Gujranwala: [74.1945, 32.1877],
  Hyderabad: [68.3578, 25.396], Islamabad: [73.0479, 33.6844], Karachi: [67.0011, 24.8607],
  Lahore: [74.3587, 31.5204], Multan: [71.5249, 30.1575], Peshawar: [71.5249, 34.0151],
  Quetta: [66.975, 30.1798], Sialkot: [74.5229, 32.4945],
};
const cities = Object.fromEntries(Object.entries(CITIES).map(([k, ll]) => {
  const [x, y] = proj(ll); return [k, [Math.round(x * 10) / 10, Math.round(y * 10) / 10]];
}));
writeFileSync("src/data/pakistan_map.json", JSON.stringify({ width: W, height: H, d, cities }));
console.log("Map OK | path size:", d.length, "| cities:", Object.keys(cities).length);
