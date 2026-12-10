// ===== Observable notebook: paste each block into its own JavaScript cell, in order =====

// ---- Cell 1: setup ----
import vegaEmbed from "npm:vega-embed";
async function draw(spec) {
  const box = document.createElement("div");
  await vegaEmbed(box, spec);
  return box;
}

// ---- Cell 2: load data (attach air_quality.csv first) ----
const data = await FileAttachment("air_quality.csv").csv({typed: true});

// ---- Cell 3: station dropdown ----
const station = view(Inputs.select(
  ["Industrial Zone", "City Center", "Green Park"],
  {label: "Station", value: "Industrial Zone"}
));

// ---- Cell 4: alert limit slider ----
const limit = view(Inputs.range([30, 150], {label: "Alert limit", step: 1, value: 75}));

// ---- Cell 5: data for the selected station ----
const stationData = data.filter(d => d.station === station);
const validData = stationData.filter(d => d.pm25 != null && !isNaN(d.pm25));

// ---- Cell 6: line chart (updates with both controls) ----
const chartSpec = {
  "$schema": "https://vega.github.io/schema/vega-lite/v6.json",
  "width": 700,
  "title": `Daily PM2.5 - ${station} (limit ${limit})`,
  "data": {"values": validData},
  "layer": [
    {"mark": {"type": "line", "point": true},
     "encoding": {
       "x": {"field": "date", "type": "temporal"},
       "y": {"field": "pm25", "type": "quantitative", "title": "PM2.5"},
       "tooltip": [{"field": "date", "type": "temporal"}, {"field": "pm25", "type": "quantitative"}]}},
    {"data": {"values": [{"limit": limit}]},
     "mark": {"type": "rule", "color": "red", "strokeDash": [6, 4]},
     "encoding": {"y": {"field": "limit", "type": "quantitative"}}}
  ]
};
display(await draw(chartSpec));

// ---- Cell 7: days above the limit ----
const daysAbove = validData.filter(d => d.pm25 > limit);
display(html`<b>Days above ${limit}: ${daysAbove.length}</b> (out of ${validData.length} valid days)`);

// ---- Cell 8: table of days above the limit ----
display(Inputs.table(daysAbove, {columns: ["date", "station", "pm25", "temperature_c", "wind_speed_kmh"]}));

// ---- Cell 9: table of missing readings for the station ----
const missing = stationData.filter(d => d.pm25 == null || isNaN(d.pm25));
display(html`<b>Missing readings for ${station}: ${missing.length}</b>`);
display(Inputs.table(missing));

// ---- Cell 10: Markdown cell (change the cell type to Markdown) ----
/*
**Recommendation (Task 7)**
1. Industrial Zone needs action first. Its average PM2.5 is about 95, the highest of the three stations (City Center about 77, Green Park about 49).
2. Evidence: in the daily line chart it is above the limit of 75 on 74 of 86 valid days, and it rose every month (about 78 in August, 96 in September, 113 in October). City Center is second and also rising.
3. The scatter plot shows PM2.5 is higher when wind is low (correlation about -0.52). This is only an association: temperature fell over the same months, and both could drive the change, so it does not prove wind causes it.
4. Limitation: only 3 months and 3 stations, 12 pm25 readings are missing (6 of them in Industrial Zone), and the 75 limit was chosen for the lab, not an official standard.
*/
