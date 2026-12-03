// Lab 13 - Part B (Tasks 6 and 7): City Air Quality dashboard in Observable
// Roll: 23I-2657, Section 5A
// Paste each block into its own JavaScript cell, in this order, and run with Shift+Enter.
// First attach air_quality.csv to the notebook (Files / paperclip icon).

// ---------- Cell 1: setup ----------
import vegaEmbed from "npm:vega-embed";

async function draw(spec) {
  const box = document.createElement("div");
  await vegaEmbed(box, spec, {actions: false});
  return box;
}

// ---------- Cell 2: load data ----------
const data = await FileAttachment("air_quality.csv").csv({typed: true});

// ---------- Cell 3: station dropdown ----------
const station = view(Inputs.select(
  ["Industrial Zone", "City Center", "Green Park"],
  {label: "Station", value: "Industrial Zone"}
));

// ---------- Cell 4: alert-limit slider (30 to 150, starts at 75) ----------
const limit = view(Inputs.range([30, 150], {label: "Alert limit (PM2.5)", step: 1, value: 75}));

// ---------- Cell 5: rows for the selected station ----------
const stationRows = data.filter(d => d.station === station);

// ---------- Cell 6: valid readings (pm25 not missing) ----------
const validRows = stationRows.filter(d => d.pm25 != null && !Number.isNaN(d.pm25));

// ---------- Cell 7: days above the selected limit ----------
const daysAbove = validRows.filter(d => d.pm25 > limit);

// ---------- Cell 8: missing readings for the selected station ----------
const missingRows = stationRows.filter(d => d.pm25 == null || Number.isNaN(d.pm25));

// ---------- Cell 9: line chart that updates with both controls ----------
const chartValues = validRows.map(d => ({
  date: d.date instanceof Date ? d.date.toISOString().slice(0, 10) : d.date,
  pm25: d.pm25,
  temperature_c: d.temperature_c,
  wind_speed_kmh: d.wind_speed_kmh,
  status: d.pm25 > limit ? "Above limit" : "At or below limit"
}));

const dashSpec = {
  "title": {"text": `Daily PM2.5 - ${station}`, "subtitle": `Dashed line = alert limit ${limit}`},
  "width": 640,
  "height": 300,
  "data": {"values": chartValues},
  "layer": [
    {
      "mark": {"type": "line", "color": "#888"},
      "encoding": {
        "x": {"field": "date", "type": "temporal", "title": "Date"},
        "y": {"field": "pm25", "type": "quantitative", "title": "PM2.5",
              "scale": {"domain": [0, Math.max(150, limit + 10)]}}
      }
    },
    {
      "mark": {"type": "point", "filled": true, "size": 45},
      "encoding": {
        "x": {"field": "date", "type": "temporal"},
        "y": {"field": "pm25", "type": "quantitative"},
        "color": {"field": "status", "type": "nominal", "title": "Status",
                  "scale": {"domain": ["Above limit", "At or below limit"], "range": ["#d62728", "#2ca02c"]}},
        "tooltip": [
          {"field": "date", "type": "temporal", "title": "Date", "format": "%d %b %Y"},
          {"field": "pm25", "type": "quantitative", "title": "PM2.5"},
          {"field": "temperature_c", "type": "quantitative", "title": "Temp (°C)"},
          {"field": "wind_speed_kmh", "type": "quantitative", "title": "Wind (km/h)"}
        ]
      }
    },
    {
      "data": {"values": [{}]},
      "mark": {"type": "rule", "color": "black", "strokeDash": [6, 4], "strokeWidth": 2},
      "encoding": {"y": {"datum": limit}}
    }
  ]
};

display(await draw(dashSpec));

// ---------- Cell 10: number of days above the selected limit ----------
display(html`<h3 style="margin:0">Days above ${limit} at ${station}: ${daysAbove.length}
  <span style="font-weight:normal">(out of ${validRows.length} valid days)</span></h3>`);

// ---------- Cell 11: table of days above the limit ----------
display(Inputs.table(daysAbove, {
  columns: ["date", "pm25", "temperature_c", "wind_speed_kmh"],
  header: {date: "Date", pm25: "PM2.5", temperature_c: "Temp (°C)", wind_speed_kmh: "Wind (km/h)"},
  format: {date: d => d.toISOString().slice(0, 10)},
  sort: "pm25",
  reverse: true
}));

// ---------- Cell 12: table of missing readings for the selected station ----------
display(html`<h4 style="margin:0">Missing PM2.5 readings at ${station}: ${missingRows.length}</h4>`);
display(Inputs.table(missingRows, {
  columns: ["date", "station", "pm25"],
  header: {date: "Date", station: "Station", pm25: "PM2.5"},
  format: {date: d => d.toISOString().slice(0, 10), pm25: () => "missing"}
}));

/* ---------- Cell 13 (Markdown cell): Task 7 - Recommendation ----------
## Recommendation

- **Industrial Zone needs action first.** It has the highest average PM2.5 (95.3, against 76.7 at City Center and 49.0 at Green Park).
- It was above the alert limit of 75 on **74 of its 86** valid days, and its monthly average rose from **78 in August to 113 in October**.
- PM2.5 rose at every station over the three months and was highest on low-wind days, so the problem is getting worse as winds drop.
- **Limitation:** 12 PM2.5 readings are missing (6 of them from Industrial Zone), there are only 3 stations over 3 months, and wind and temperature are one city-wide value per day. The wind–PM2.5 link is a correlation, not proof of cause.
*/
