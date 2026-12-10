// ============ Lab 12 · Part B · Observable notebook (one block = one cell, run in order) ============

// ---- Cell 1: setup ----
import vegaEmbed from "npm:vega-embed";
const INK = "#1d2433", PAPER = "#f5efe4", GRID = "#e2d9c6";
const MONO = "ui-monospace, Menlo, Consolas, monospace";
const STATION_COLORS = {"Industrial Zone": "#d1495b", "City Center": "#e8a33d", "Green Park": "#00798c"};
async function draw(spec) {
  const box = document.createElement("div");
  await vegaEmbed(box, spec, {actions: false});
  return box;
}

// ---- Cell 2: styling for the dashboard ----
display(html`<style>
  .ledger{font-family:${MONO};background:${PAPER};color:${INK};padding:18px 22px;border-left:6px solid #d1495b;margin:6px 0}
  .ledger h2{font-family:Georgia,serif;margin:0 0 4px;font-size:24px}
  .ledger small{color:#6b6557}
  .big{font-family:Georgia,serif;font-size:64px;font-weight:bold;line-height:1}
  .tag{display:inline-block;background:${INK};color:${PAPER};padding:2px 8px;font-size:11px;letter-spacing:.08em;text-transform:uppercase}
</style>
<div class="ledger"><span class="tag">City Air Quality Ledger</span>
<h2>Pick a station, move the alert line.</h2>
<small>Aug–Oct 2026 · fictional practice data · every panel below reacts to both controls</small></div>`);

// ---- Cell 3: load the data (attach air_quality.csv first) ----
const air = (await FileAttachment("air_quality.csv").csv({typed: true})).map(d => ({
  ...d, date: d.date instanceof Date ? d.date.toISOString().slice(0, 10) : String(d.date)
}));

// ---- Cell 4: station dropdown ----
const station = view(Inputs.select(["Industrial Zone", "City Center", "Green Park"], {label: "Station", value: "Industrial Zone"}));

// ---- Cell 5: alert-limit slider (30 to 150, starts at 75) ----
const limit = view(Inputs.range([30, 150], {label: "Alert limit", step: 1, value: 75}));

// ---- Cell 6: derived rows (react to both controls) ----
const mine = air.filter(d => d.station === station);
const valid = mine.filter(d => d.pm25 !== null && d.pm25 !== undefined);
const above = valid.filter(d => d.pm25 > limit);
const missing = mine.filter(d => d.pm25 === null || d.pm25 === undefined);

// ---- Cell 7: line chart (updates with both controls) ----
const color = STATION_COLORS[station];
display(await draw({
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": {text: `${station}: daily PM2.5 vs limit ${limit}`, anchor: "start", font: "Georgia, serif", fontSize: 18, color: INK},
  "width": 640, "height": 280, "background": PAPER,
  "config": {view: {stroke: null}, axis: {labelFont: MONO, titleFont: MONO, labelColor: INK, titleColor: INK, gridColor: GRID, gridDash: [2, 3]}},
  "data": {"values": valid},
  "layer": [
    {"mark": {"type": "line", "color": color, "strokeWidth": 2},
     "encoding": {"x": {"field": "date", "type": "temporal", "title": "date", "axis": {"format": "%d %b"}},
                  "y": {"field": "pm25", "type": "quantitative", "title": "PM2.5"}}},
    {"transform": [{"filter": `datum.pm25 > ${limit}`}],
     "mark": {"type": "point", "filled": true, "size": 55, "color": "#1d2433", "tooltip": true},
     "encoding": {"x": {"field": "date", "type": "temporal"}, "y": {"field": "pm25", "type": "quantitative"},
                  "tooltip": [{"field": "date", "type": "temporal", "format": "%d %b %Y"}, {"field": "pm25", "type": "quantitative"}]}},
    {"data": {"values": [{"limit": limit}]},
     "mark": {"type": "rule", "color": "#d1495b", "strokeDash": [6, 4], "strokeWidth": 1.8},
     "encoding": {"y": {"field": "limit", "type": "quantitative"}}}
  ]
}));

// ---- Cell 8: number of days above the limit ----
display(html`<div class="ledger"><span class="tag">days above ${limit}</span>
<div class="big" style="color:${color}">${above.length}</div>
<small>of ${valid.length} valid readings at ${station} (${valid.length ? (100 * above.length / valid.length).toFixed(0) : 0}%)</small></div>`);

// ---- Cell 9: table of days above the limit ----
display(html`<div class="ledger"><span class="tag">days above the limit</span></div>`);
display(Inputs.table(above.map(d => ({date: d.date, pm25: d.pm25, temperature_c: d.temperature_c, wind_speed_kmh: d.wind_speed_kmh})), {sort: "pm25", reverse: true}));

// ---- Cell 10: table of missing readings for the selected station ----
display(html`<div class="ledger"><span class="tag">missing pm25 · ${station} · ${missing.length} rows</span></div>`);
display(Inputs.table(missing, {rows: 8}));

// ---- Cell 11 (Markdown cell): Task 7 ----
display(md`### Recommendation
1. **Industrial Zone needs action first.**
2. **Evidence:** its mean PM2.5 is about 95, versus about 77 at City Center and 49 at Green Park (Task 2), and it exceeded the 75 limit on 74 of its 86 valid days (about 86%).
3. Every station worsened month by month, but Industrial Zone rose from about 78 in August to about 113 in October (Task 4), and City Center is following the same path.
4. Higher wind goes with lower PM2.5 (r ≈ −0.52), but this does not prove wind is the cause: temperature also falls as wind drops, so season and weather move together.
5. **Limitation:** only three months and three stations, with 12 missing PM2.5 readings (6 at Industrial Zone, the worst site), so averages may be slightly off and no yearly pattern can be seen.`);
