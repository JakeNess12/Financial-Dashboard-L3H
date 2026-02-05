# DCF Engine Changes — Assumptions and Rationale

## What changed

The DCF tab previously used **hardcoded** ratios for D&A (2.5% of revenue), CapEx (3% of revenue), and NWC (8% of revenue). That made FCFF and the resulting valuation generic and often wrong for each company.

## New behavior

### 1. Historical FCFF from financial statements

- **EBIT** = Operating Income from the income statement (unchanged).
- **Tax rate** = Median effective tax rate (tax expense / pre-tax income) over available years, **clamped to [10%, 30%]** so one-off tax items don’t distort the rate.
- **NOPAT** = EBIT × (1 − tax rate).
- **D&A** = From segment/cash-flow data: `SEGMENTS_FULL[ticker].capexDa.daTotal` (depreciation & amortization by year). No cash flow statement exists in the app, so D&A is taken from the segment CapEx/D&A dataset.
- **CapEx** = From the same source: `capexDa.capexTotal`. Treated as a **cash outflow** (positive number in FCFF: NOPAT + D&A − CapEx − ΔNWC).
- **NWC** = Operating working capital from the balance sheet:
  - OCA = Current assets − Cash (no short-term investments in the data).
  - OCL = Current liabilities − Short-term debt − Current portion of long-term debt.
  - NWC = OCA − OCL.
- **ΔNWC** = NWC for year t − NWC for year t−1. For years without a balance sheet, NWC is estimated from revenue × (NWC / revenue) of an adjacent year where we have data.

Historical FCFF is computed for every year where we have income statement and (where possible) balance sheet and segment data (e.g. 2022–2024 for the three companies).

### 2. Projection defaults (no fixed %)

- **D&A %** default = median(D&A / revenue) over historical years.
- **CapEx %** default = median(CapEx / revenue).
- **NWC %** default = median(NWC / revenue).

If a company has no or insufficient history, fallbacks are 2.5%, 3%, and 8% respectively. The user can **override** D&A%, CapEx%, and NWC% in the Assumptions panel; “Use hist.” resets to the historical median (null override).

### 3. Terminal value

- **Gordon growth** (unchanged): TV = (last FCFF × (1 + g)) / (WACC − g).
- **Exit multiple**: TV = Y5 metric × multiple, where metric is either **EBIT** or **EBITDA** (EBITDA = EBIT + D&A for that year). The multiple is a user input (e.g. 10×).

### 4. Sanity panel

- **FCFF margin** by year = FCFF / Revenue.
- **Reinvestment rate** = (CapEx − D&A + ΔNWC) / NOPAT for each projection year.
- **Implied EV/EBIT** and **EV/EBITDA** at the resulting enterprise value (using Y5 EBIT and EBITDA).

### 5. Units and robustness

- All financials are in **$M**; shares in **millions**; implied share price = equity value / shares (no 1,000× error).
- Missing D&A or CapEx for a year falls back to the historical median ratio; missing NWC uses the estimated NWC from revenue when the balance sheet is missing for that year.

## Verification

In development (`process.env.NODE_ENV === 'development'`), when historical FCFF is computed for **LHX**, the console logs one line per historical year with: `year`, `revenue`, `ebit`, `nopat`, `da`, `capex`, `deltaNwc`, `fcff`. Use that to confirm the components and sign of CapEx/ΔNWC.

## File changed

- **`src/DefenseIndustryDashboard.tsx`**: All DCF logic (historical FCFF, medians, `DcfInputs` type, projection loop, terminal value, sanity panel, optional overrides, and BLUF/summary use of the new engine).
