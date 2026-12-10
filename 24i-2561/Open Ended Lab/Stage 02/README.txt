CITYLIGHT STAGE 3 — D3.JS VERSION

CONTENTS
- index.html: D3.js interactive web visualization
- citylight_data.json: prepared 2025 metrics and feeder-month history
- input_data/: original student CSV files

RUN LOCALLY
1. Extract the ZIP.
2. Open the extracted folder in VS Code.
3. Open Terminal in this folder.
4. Run: python -m http.server 8000
5. Visit http://localhost:8000

Internet is required because D3 v7 is loaded from https://d3js.org/d3.v7.min.js.
Do not double-click index.html; use the local server so d3.json can load citylight_data.json.

D3 FEATURES
- D3 data joins create, update and remove feeder table rows.
- D3 SVG scales, axes, rectangles, paths, circles and transitions create the visualizations.
- Region and name filtering, metric sorting and feeder selection.
- Monthly supplied-versus-billed energy history updates when a feeder is selected.
- Current/expected scenario switch animates changes in the bars and table.

IMPORTANT EXPECTED-SCENARIO LIMITATION
The expected toggle currently uses illustrative assumptions for the five example recipients:
loss rate decreases by 30%, collection shortfall decreases by 10%, and outage hours decrease by 45%.
These are not computed from observed post-investment outcomes. Before final submission, align the recipient list and effectiveness assumptions with your approved Stage 1 investment plan. Do not describe these scenario values as guaranteed.
