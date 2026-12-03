# CityLight Open-Ended Lab: Analysis Report (revised after Emergency Board Memo)

## 1. Workflow
```mermaid
flowchart LR
 A[5 raw files] --> B[Audit and clean<br/>pipeline.py]
 B --> C[audit_log.csv]
 B --> D[feeder_monthly.csv<br/>outages_clean.csv]
 D --> E[Feature engineering<br/>feeder_summary.csv]
 E --> F[Investment optimiser<br/>plan_actions.csv, plan.json]
 E --> G[Stage 2: boardroom_dashboard.html]
 F --> G
 E --> H[Stage 3: citizen_visual.html]
 F --> H
```
**Tools (and why):** Python/pandas/scipy for a single re-runnable script (`python pipeline.py <data_dir>`); plain HTML + JS for the board dashboard, because it needs no licence and runs in any browser (it is a hand-built BI page with related tables and calculated measures, not Power BI); D3 v7 for the public visual because it gives explicit enter/update/exit control over elements.

## 2. Audit: what was wrong and what was done
Full counts are in `audit_log.csv`. Main points:
| Issue | Records | Action |
|---|---|---|
| Feeder names inconsistent (case, spaces, hyphens, "Fdr", missing "Feeder") in energy / billing / outage files | 45 / 109 / 146 | Mapped to register names |
| Renames from July (Court Road → Heritage, Valley → New Valley) per field notes | included above | Treated as same feeder |
| Energy in MWh, peak load in MW, capacity in MVA | 35, 18, 6 | Converted to kWh, kW, kVA |
| Exact duplicates (energy / billing / outages) | 12 / 25 / 60 | Dropped |
| Negative energy supplied (sign error; billed value fits the absolute value) | 2 | Sign corrected |
| Missing supplied / billed / peak load | 5 / 1 / 4 | Interpolated within feeder, flagged |
| Missing amount paid | 18 | Excluded from collection ratio |
| Mixed date formats in outages | 182 | Both parsed |
| Restoration before start, or missing | 25 + 45 (some overlap handling in script) | Imputed with median duration by cause, flagged |
| Cause and tariff labels inconsistent | 1,194 / 23 | Standardised |
| **Memo: Rural grid meters over-read supply by 14%, Sep to Dec** | 40 feeder-months | `energy_supplied ÷ 1.14` in the script (`CORRECT=1`); billed, payments, peak load, outages untouched |

**Errors vs warnings (kept, not removed):** Billed above supplied in 5 feeder-months (mostly March) is physically odd but may be billing timing, so it is a warning and loss is floored at zero. Dry Port May (part-month supply), Cement August (plant closure), Lakeside August (hand entry), Canal October (grid reading "not yet checked", now explained by the Rural 14% meter fault), 31 months with loss rate far from the feeder's own norm, and 10 very long outages are all flagged, not deleted.

## 3. Features (feeder_summary.csv)
`loss_pct`, `loss_value_rs` (Stage 1 loss valued at the feeder's own Rs/kWh); `unpaid_pct`, `unpaid_rs`; `outage_h`, `outage_h_per_1000` consumers, `overload_h`; `peak_loading_pct` (peak kW ÷ (kVA × 0.9)); `loss_trend_pp` and `unpaid_trend_pp` (H2 minus H1); `priority_score` = 30% loss value + 25% unpaid + 20% overload hours + 15% outage hours per 1000 consumers + 10% peak loading (percentile ranks); `main_problem`.

## 4. Findings (after correction)
- **Company level:** 136.4 GWh supplied, 17.6% not billed (24.0 GWh, about Rs 912m at feeders' own tariffs), Rs 556m unpaid of Rs 4.51bn billed (12.3%), 2,798 outage hours of which 793 were overload.
- **Before and after the meter correction:** supplied energy 137.7 → 136.4 GWh; company loss 18.4% → 17.6%; **Rural loss 27.7% → 24.5%**; Well Side 31.1% → 28.1%; Mango Grove 33.8% → 31.0%. Payments, billing and outages are unchanged, so unpaid and reliability figures do not move. Rural priority scores fell by 0 to 4 points (e.g. Canal 55.5 → 52.5, rank 15 → 22.5 with ties), and Pinewood, Library rose slightly in rank as a result.
- **Not the same reason everywhere:** top-priority feeders split into overload-led (Dry Port, Pinewood, Well Side, Stonebridge, Tubewell, Mango Grove), non-payment-led (Library, Meadow) and loss-led (Greenfield). Across the 40 feeders: 17 overload/reliability, 13 non-payment, 10 losses.
- **Regional averages mislead:** Rural now averages 24.5% loss, but the range inside it is 8% (Pasture) to 31% (Mango Grove). Industrial has the lowest losses (10.7%) but the worst reliability (about 103 outage hours per 1,000 consumers vs 29 in Central). Losses differ by region (Kruskal-Wallis p = 0.002), overload hours do not (p = 0.28), so overload is a feeder problem, not a regional one.
- **Overload and outages:** peak loading and overload-outage hours correlate at Spearman 0.92 (0.73 to 0.93 within regions). Correlation only: feeder age or customer mix could drive both.
- **Losses and non-payment:** correlated at 0.88. This does not show that theft causes non-payment; weak enforcement or low incomes could drive both.

## 4b. Revised investment plan (Rs 70m, memo conditions)
Method as before: benefit = effect range × the base it acts on (Rs loss value, Rs unpaid, or overload hours valued at average demand × tariff × 3), greedy by low-case benefit per rupee, one of smart metering or community programme per feeder. Memo rules: **budget Rs 70m (hard cap) and at least one funded feeder in each region.** The reliability reserve is cut from two transformer upgrades to one (Dry Port, the only feeder above 110% loading), because two would take Rs 30m of the smaller budget.

| Feeder | Region | Actions | Cost (Rs m) |
|---|---|---|---|
| Dry Port | Industrial | Transformer + smart metering | 23 |
| Meadow | Suburban | Smart metering + anti-theft cabling | 20 |
| Library | Central | Smart metering | 8 |
| Museum | Central | Smart metering | 8 |
| Well Side | Rural | Smart metering | 8 |
| Pinewood | Suburban | Community programme | 3 |
| **Total** | | | **70** |

| Strategy | Cost | Annual benefit low / high | Payback low / high |
|---|---|---|---|
| **Revised plan** | Rs 70m | Rs 68.3m / 118.1m | 1.03 / 0.59 years |
| Previous plan (Rs 100m, uncorrected data) | Rs 100m | Rs 84.4m / 146.6m | 1.18 / 0.68 years (no longer allowed) |
| Rejected: cash-recovery only, no regional condition | Rs 68m | Rs 81.6m / 139.2m | 0.83 / 0.49 years |
| Rejected: anti-theft cabling on the 5 highest-loss feeders | Rs 60m | Rs 38.6m / 64.3m | 1.55 / 0.93 years |

**Entered / left the plan**
- **Entered:** no feeder is new.
- **Left:** Steel Yard (transformer upgrade, Rs 15m): the smaller budget cannot carry a second Rs 15m reliability project whose cash benefit is about Rs 0.9m to 1.4m a year. Packaging and Fountain (community programme, Rs 3m each): lowest benefit among the previous plan's feeders once Rs 30m was removed.
- **Changed:** Well Side moves from anti-theft cabling (Rs 12m) to smart metering (Rs 8m): after the correction its loss is lower, so cabling pays less than smart metering, and it keeps the Rural condition satisfied at lower cost. Pinewood moves from smart metering (Rs 8m) to the community programme (Rs 3m) so the budget fits.
- **Unchanged:** Dry Port, Meadow, Library, Museum.

## 5. Who is disadvantaged, and what to tell them
- **Rural consumers.** Rural has four of the top eight priority feeders (Well Side, Stonebridge, Tubewell, Mango Grove) but only Well Side is funded, and Rural receives Rs 8m of 70m (11%). Their losses were overstated by the meter fault for four months. Message: "Your feeder's losses were reported too high because of a faulty grid meter. We have corrected the figures, the correction lowers your area's measured losses, and the figures are not a finding against you. Stonebridge, Tubewell and Mango Grove are first in line next round, and we will publish the review date."
- **Steel Yard, Packaging, Fountain consumers.** They lost planned funding when the budget fell. Message: "Funding was cut by Rs 30m by a lender's decision, not by anything about your area. Steel Yard's overload risk remains and will be reviewed before summer."
- **Industrial consumers on Steel Yard** carry a continued overload risk; reliability there is the worst in the company.

## 6. What we are still uncertain about
1. The 14% fault is confirmed for Rural Sep to Dec only. Whether grid meters in other regions, or Rural months before September, drifted is untested.
2. The correction divides supplied energy by a single factor; the real error may vary by meter and month, so Rural loss may still be mis-stated by a few points.
3. Effect sizes are manufacturers' ranges; actual results may fall outside them.
4. Recovered unpaid bills are treated as recurring annually; if they are one-off, payback is longer.
5. The value of lost supply (3× tariff) is an assumption.
6. Imputed outage durations (70 records) and flagged warnings are unverified.
7. Fairness: the plan meets the "one per region" condition but not proportional need; we cannot judge from this data whether that is acceptable to the regulator.

## 7. Reproducing
`BUDGET=70 CORRECT=1 RESERVE=1 python pipeline.py <folder with raw files>` regenerates every CSV and `plan.json`. `CORRECT=0` reproduces the pre-memo numbers. The two HTML files embed the same exported numbers.
