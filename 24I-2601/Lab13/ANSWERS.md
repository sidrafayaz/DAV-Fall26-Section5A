# Lab 13 – City Air Quality: Answers

**Task 1.** 276 rows (92 per station, 1 Aug – 31 Oct 2026). Missing pm25 = **12** (Industrial Zone 6, Green Park 4, City Center 2). Filtered with `isValid(datum.pm25)` afterwards.

**Task 2.** Average PM2.5: Industrial Zone **95.3**, City Center 76.7, Green Park 49.0. **Industrial Zone is worst.**

**Task 3.** Industrial Zone is above the 75 line most days (74 valid days), City Center 51, Green Park 8. All lines trend upward.

**Task 4.** Monthly averages (Aug → Sep → Oct): Industrial 78.2 → 96.0 → 112.9; City Center 57.8 → 77.5 → 94.8; Green Park 30.4 → 49.0 → 67.5. Pollution rose by roughly 17–19 units each month at every station; by October all three except Green Park average above 75 (Green Park is close at 67.5).

**Task 5.** Clear negative pattern: higher wind speed, lower PM2.5 (r ≈ -0.76 to -0.80 within each station; -0.52 overall because stations differ in level). It does NOT prove wind causes the change: wind also declined over the period (avg 11.1 → 8.9 → 6.8 km/h) while PM2.5 rose, so season/time is a confounder; correlation is not causation.

**Task 7.** See the Markdown cell at the end of the notebook.
