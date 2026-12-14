import fs from "node:fs";
const text = fs.readFileSync("src/features/valuation/mashhadMapData.ts", "utf8");
const lineStart = text.indexOf("export const mashhadDistricts");
const lineEnd = text.indexOf("\n", lineStart);
const line = text.slice(lineStart, lineEnd);
const json = line.slice(line.indexOf("= [") + 2).trim().replace(/;$/, "");
const districts = JSON.parse(json);
const lines = [];
for (const d of districts) {
  lines.push(`${d.id} | ${d.name} | ${d.displayName} | hoods ${d.hoods.length} | bbox ${d.bbox.map((v) => v.toFixed(0)).join(",")} | label ${d.labelPoint.map((v) => v.toFixed(0)).join(",")}`);
}
lines.push("");
for (const d of districts) {
  if (!d.hoods.length) continue;
  const noRate = d.hoods.filter((h) => !h.rate);
  const approx = d.hoods.filter((h) => h.approx);
  lines.push(`${d.name}: hoods ${d.hoods.length}, approx ${approx.length}, noRate ${noRate.length}`);
}
lines.push("");
lines.push("district 12 hoods: " + districts.find((d) => d.name === "منطقه ۱۲").hoods.map((h) => `${h.name}(${h.rate})`).join("، "));
fs.writeFileSync("scripts/map/.cache/generated-report.txt", lines.join("\n"), "utf8");
console.log("ok");
