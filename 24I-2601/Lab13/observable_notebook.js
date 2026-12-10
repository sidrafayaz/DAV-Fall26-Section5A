// ===== Observable notebook: City Air Quality (paste each block into its own JavaScript cell, in order) =====
// Attach air_quality.csv to the notebook first (file icon in left sidebar).

// ---- Cell 1: setup ----
import vegaEmbed from "npm:vega-embed";
async function draw(spec) {
  const box = document.createElement("div");
  await vegaEmbed(box, spec);
  return box;
}

// ---- Cell 2: load data (dates as ISO strings so Vega-Lite parses them reliably) ----
const raw = (await FileAttachment("air_quality.csv").csv({typed: true}))
  .map(d => ({...d, date: d.date instanceof Date ? d.date.toISOString().slice(0, 10) : d.date}));

// ---- Cell 3: station dropdown ----
const station = view(Inputs.select(["Industrial Zone", "City Center", "Green Park"], {label: "Station", value: "Industrial Zone"}));

// ---- Cell 4: alert limit slider ----
const limit = view(Inputs.range([30, 150], {label: "Alert limit (PM2.5)", step: 1, value: 75}));

// ---- Cell 5: derived data ----
const stationData = raw.filter(d => d.station === station);
const validData = stationData.filter(d => d.pm25 != null);
const daysAbove = validData.filter(d => d.pm25 > limit);
const missing = stationData.filter(d => d.pm25 == null);

// ---- Cell 6: line chart (updates with both controls) ----
display(await draw({
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "title": `${station}: daily PM2.5 vs limit ${limit}`,
  "width": 700, "height": 320,
  "data": {"values": validData},
  "layer": [
    {"mark": {"type": "line", "color": "#4c78a8"},
     "encoding": {"x": {"field": "date", "type": "temporal", "title": "Date"},
                  "y": {"field": "pm25", "type": "quantitative", "title": "PM2.5"}}},
    {"mark": {"type": "point", "filled": true, "size": 45, "tooltip": true},
     "encoding": {"x": {"field": "date", "type": "temporal"},
                  "y": {"field": "pm25", "type": "quantitative"},
                  "color": {"condition": {"test": `datum.pm25 > ${limit}`, "value": "#e45756"}, "value": "#4c78a8"},
                  "tooltip": [{"field": "date", "type": "temporal"}, {"field": "pm25"}, {"field": "wind_speed_kmh"}]}},
    {"mark": {"type": "rule", "color": "red", "strokeDash": [6, 4], "strokeWidth": 2},
     "encoding": {"y": {"datum": limit}}}
  ]
}));

// ---- Cell 7: days above limit (count) ----
display(html`<h3>${daysAbove.length} of ${validData.length} valid days are above ${limit} at ${station}
  (${(100 * daysAbove.length / validData.length).toFixed(0)}%)</h3>`);

// ---- Cell 8: table of days above the limit ----
display(Inputs.table(daysAbove.map(d => ({date: d.date, pm25: d.pm25, temperature_c: d.temperature_c, wind_speed_kmh: d.wind_speed_kmh})),
  {sort: "pm25", reverse: true}));

// ---- Cell 9: missing readings for selected station ----
display(html`<h3>Missing PM2.5 readings at ${station}: ${missing.length}</h3>`);
display(Inputs.table(missing));

// ---- Cell 10: MARKDOWN cell (change cell type to Markdown) ----
/*
## Recommendation
**Industrial Zone needs action first.** It has the highest average PM2.5 (about 95, vs 77 City Center and 49 Green Park) and exceeds the 75 limit on 74 of its valid days, against 51 for City Center and 8 for Green Park.
All three stations worsen every month; Industrial Zone rose from about 78 in August to 113 in October, which is above the limit on average, and City Center follows the same rise and should be watched next.
Wind speed and PM2.5 are negatively related (r about -0.8 per station), but this is not proof of cause: wind fell from August to October while PM2.5 rose, so time and season also move with both.
Limitation: only 3 stations over 3 months with 12 missing PM2.5 readings (6 at Industrial Zone), and no source or emission data, so we cannot identify causes or generalize beyond these sites.
*/
