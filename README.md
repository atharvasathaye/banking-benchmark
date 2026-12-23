# Banking Benchmark

How Truist's digital banking compares with Bank of America, JPMorgan Chase, Wells Fargo, PNC and Fifth Third on consumer complaints and app ratings, and which product fixes to sequence first.

**Live page:** https://atharvasathaye.github.io/banking-benchmark

<!-- Visuals to add:
     1. docs/hero.png       - top of the live page with the complaint-rate chart
     2. docs/rice_matrix.png - RICE matrix and backlog table
-->

Raw complaint counts make the biggest banks look worst. A product team needs complaints in proportion to bank size, plus a ranked list of fixes it can defend.

## Complaints per deposit dollar

CFPB complaints received since January 1, 2020 (when Truist began operating as a merged bank), pulled December 2, 2026 and refreshed monthly:

| Institution | Complaints since 2020 | Per $100B deposits |
|---|---:|---:|
| Bank of America | 105,207 | 5,537.2 |
| JPMorgan Chase | 115,858 | 4,827.4 |
| Wells Fargo | 103,689 | 7,738.0 |
| Truist | 25,931 | 6,434.5 |
| PNC Bank | 20,526 | 4,887.1 |
| Fifth Third | 10,458 | 6,262.3 |

- 381,669 complaints in total. Once you divide by deposits, Truist has the second-highest rate of the six, behind Wells Fargo.
- Chase has the most complaints in absolute terms but the lowest rate per deposit dollar.
- The backlog ranks fixes by RICE (reach x impact x confidence / effort), using complaint and review volumes as the reach and impact inputs.

The table is a snapshot. The live page reads current counts from `data.js`.

## Data

- **CFPB complaints:** public API, `GET /data-research/consumer-complaints/search/api/v1/?company=<entity>&size=0&date_received_min=2020-01-01`. A GitHub Actions workflow re-pulls counts on the 1st of each month.
- **Deposits:** FDIC Summary of Deposits, Q1 2026. Rate = complaints / deposits in billions x 100.
- **App ratings:** iOS and Google Play ratings and review counts entered from the store listings. J.D. Power awards are noted where a bank won one.

See [METHODOLOGY.md](METHODOLOGY.md) for definitions and limits.

## How it updates

```mermaid
flowchart LR
    cfpb[("CFPB complaint API")] -->|"1st of each month"| fetch["scripts/fetch-cfpb.js --write"]
    fdic[("FDIC deposits, Q1 2026")] -.->|entered by hand| data
    stores[("App Store and Google Play")] -.->|entered by hand| data
    fetch -->|patches complaint counts| data["data.js"]
    data --> test{"npm test"}
    test -->|pass| commit["commit to master"]
    commit --> pages["GitHub Pages"]
    data --> charts["charts.js + app.js"] --> pages
```

Only the complaint counts refresh on their own. Deposits and app ratings are typed into `data.js`, so they stay at the dates above until someone updates them.

## How it's built

Plain HTML, CSS and JavaScript with no build step and no charting library. Charts are drawn on HTML5 Canvas.

```
data.js              datasets, derived rates and RICE scores
charts.js            canvas charts (donut, bar) and DOM builders
app.js               page state and scroll animations
scripts/fetch-cfpb.js  pulls current complaint counts from the CFPB API (Node, no dependencies)
.github/workflows/refresh-data.yml  monthly refresh
```

RICE scores are computed when the page loads:

```js
OPPORTUNITIES.forEach(o => {
  o.rice = Math.round((o.reach * o.impact * (o.confidence / 100)) / o.effort);
});
```

## Running it

```bash
git clone https://github.com/atharvasathaye/banking-benchmark
cd banking-benchmark
npx serve .                         # open http://localhost:3000
node scripts/fetch-cfpb.js          # dry run against the CFPB API
node scripts/fetch-cfpb.js --write  # update complaint counts in data.js
npm test                            # check data.js math and the refresh script
```

## Limits

- App review themes come from keyword counts on visible reviews, not a full scrape.
- RICE reach uses active-user ratios and is meant for order-of-magnitude ranking.
- Complaint counts start in 2020 so Truist is compared over the same period as its peers.

## Next steps

- Date filter (2022 onward) for a cleaner post-merger comparison.
- Quarterly complaint trend per bank.
- Scheduled Play Store pull for ratings instead of manual entry.
