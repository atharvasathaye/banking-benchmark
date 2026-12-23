# Methodology

How each number on the page is produced, and where it can mislead.

## Complaint counts

Counts come from the CFPB consumer complaint API:

```
GET https://www.consumerfinance.gov/data-research/consumer-complaints/search/api/v1/
    ?company=<entity name>&size=0&no_aggs=true&date_received_min=2020-01-01
```

With `size=0` the API returns only `hits.total.value`, the number of matching complaints, so there is nothing to page through.

The window starts on January 1, 2020. Truist formed from the BB&T and SunTrust merger in December 2019, so an all-time count would set a few years of Truist against well over a decade of history for the other banks.

The `company` parameter needs the exact entity name CFPB uses. A near miss returns zero rather than an error, which is why the refresh script and `data.js` share one list and a test checks they match:

```
BANK OF AMERICA, NATIONAL ASSOCIATION
JPMORGAN CHASE & CO.
WELLS FARGO & COMPANY
TRUIST FINANCIAL CORPORATION
PNC Bank N.A.
FIFTH THIRD FINANCIAL CORPORATION
```

`node scripts/fetch-cfpb.js --write` updates the counts and the as-of date in `data.js`. The monthly workflow runs it, then `npm test`, then commits. Deposits and app-store figures are not touched by the script.

## Complaints per $100B of deposits

`complaints / deposits_billions * 100`

Deposits come from the FDIC Summary of Deposits; the period used is noted at the top of `data.js`. Deposits are reported the same way for every bank, which account counts are not.

## Truist complaints by product

`TRUIST_CATEGORIES` in `data.js` splits Truist's complaints across CFPB product tags: checking or savings, mortgage, credit card or prepaid card, student loan, vehicle loan or lease, debt collection, and other. These shares were pulled once from CFPB product filters and are not refreshed by the monthly job.

## App store figures

Ratings, review counts and the 1-to-5-star split are copied from each bank's App Store and Google Play listings. App Store review totals reset with new app versions, so the star split is the better comparison across banks. J.D. Power awards are noted where a bank won one in the 2025 or 2026 mobile banking studies.

## RICE scoring

`RICE = reach × impact × (confidence / 100) / effort`

| Input | Meaning |
|---|---|
| Reach | Truist customers a year likely to hit the problem, estimated by applying complaint and review shares to about 7 million active mobile users (Truist 10-K) |
| Impact | 1 to 5: 5 for issues tied to customers leaving, 3 to 4 for high-friction problems, 1 to 2 for minor usability issues |
| Confidence | How far the evidence can be trusted, marked down because complaints and reviews are self-selected |
| Effort | Rough engineer-quarters, from comparable builds |

Scores are computed in `data.js` when the page loads and sort the opportunity matrix and roadmap. The P0 to P2 labels are set by hand and do not always follow the RICE order.

## Limits

1. **Self-selection.** People who file CFPB complaints are not a random sample of customers, so the rates show relative pain, not total volume.
2. **Review skew.** App reviews cluster at 1 and 5 stars, and in-app rating prompts push the 5-star share up.
3. **Geography.** Truist is concentrated in the Southeast; the other five are national.
4. **Product mix.** Normalizing by deposits adjusts for size, not for how much mortgage or card business each bank does.
