# Lab 13: City Air Quality Monitoring (Vega-Lite + Observable)

**Roll:** 23I-2657 · **Section:** 5A

**Dataset:** `air_quality.csv`. It has 276 rows covering 1 Aug – 31 Oct 2026 for 3 stations. The Vega-Lite specs load it from:
`https://raw.githubusercontent.com/tayyaba2657/DAV-Fall26-Section5A/main/23I-2657/Lab13/air_quality.csv`

| File | Task |
|---|---|
| `task1_data_check.vl.json` | Task 1: Data check |
| `task2_avg_by_station.vl.json` | Task 2: Average PM2.5 by station (sorted) |
| `task3_daily_trend.vl.json` | Task 3: Daily trend, alert line at 75, tooltips |
| `task4_monthly_grouped.vl.json` | Task 4: Monthly grouped bars |
| `task5_wind_vs_pm25.vl.json` | Task 5: Wind vs PM2.5 scatter |
| `observable_dashboard.js` | Tasks 6–7: Observable notebook cells, in order |

## Part A: Vega-Lite answers

**Task 1: Check the data.** There are **276 rows** in total (92 days × 3 stations), and **12 PM2.5 readings are missing**: 6 at Industrial Zone, 4 at Green Park and 2 at City Center. Tasks 2–5 leave these rows out with `isValid(datum.pm25)`, which leaves 264 valid rows.

**Task 2: Compare areas.** The average PM2.5 is **95.3 at Industrial Zone**, 76.7 at City Center and 49.0 at Green Park. **Industrial Zone is the worst station.**

**Task 3: Study the trend.** PM2.5 rises steadily at all three stations from August to October. Industrial Zone is above the alert limit of 75 on almost every day (74 of 86 valid days). City Center crosses 75 regularly from September onward (51 days). Green Park only reaches it in late October (8 days).

**Task 4: Compare months.** Monthly averages rose at every station:

| Station | Aug | Sep | Oct |
|---|---|---|---|
| Industrial Zone | 78.2 | 96.0 | 112.9 |
| City Center | 57.8 | 77.5 | 94.8 |
| Green Park | 30.4 | 49.0 | 67.5 |

Each station gained about 35 points from August to October, and Green Park's average more than doubled. The order of the stations stayed the same every month.

**Task 5: Explore a relationship.** The relationship is clearly **negative**: lower wind speed goes with higher PM2.5. The correlation is r ≈ −0.76 to −0.80 within each station. This **does not prove** that wind causes the change, for three reasons:
- It is a correlation from observational data.
- Wind fell over the same months that temperature dropped and the season changed, and these act as confounders (temperature–PM2.5 r ≈ −0.74 to −0.81).
- There is one wind value per day for the whole city.

Low wind plausibly lets pollution build up, but showing that it causes the rise would need controlled analysis or more variables, such as emissions and traffic.

## Part B: Observable

**Task 6.** `observable_dashboard.js` contains:
- the station dropdown
- the alert-limit slider (30–150, starting at 75)
- a reactive line chart, with points coloured by above or below the limit
- the count of days above the limit
- a table of those days
- a table of the selected station's missing readings

**Task 7: Recommendation (Markdown cell).**
- **Industrial Zone needs action first.** It has the highest average PM2.5 (95.3, against 76.7 and 49.0 at the other stations).
- It was above the alert limit of 75 on 74 of its 86 valid days, and its monthly average rose from 78 in August to 113 in October.
- PM2.5 rose at every station and was highest on low-wind days, so conditions are getting worse.
- **Limitation:** 12 readings are missing (6 at Industrial Zone), there are only 3 stations over 3 months, and wind and temperature are one city-wide value per day. The wind link is a correlation, not proof of cause.
