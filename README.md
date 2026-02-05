# Financial Statement Analysis Dashboard

An interactive dashboard for analyzing company financial statements with 6 graded sections:
1. Porter's Five Forces Analysis
2. Income Statement Analysis
3. Balance Sheet Analysis
4. Financial Ratios
5. DCF Valuation Model
6. BLUF Executive Summary

## File Tree

```
financial-dashboard/
├── README.md
├── package.json
├── tsconfig.json
├── tsconfig.node.json
├── vite.config.ts
├── index.html
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── App.css
│   ├── index.css
│   ├── types/
│   │   └── financial.ts
│   ├── utils/
│   │   ├── parser.ts
│   │   ├── calculations.ts
│   │   └── formatters.ts
│   ├── components/
│   │   ├── FileUpload.tsx
│   │   ├── TabNavigation.tsx
│   │   ├── PortersFiveForces.tsx
│   │   ├── IncomeStatement.tsx
│   │   ├── BalanceSheet.tsx
│   │   ├── Ratios.tsx
│   │   ├── DCFValuation.tsx
│   │   ├── ExecutiveSummary.tsx
│   │   ├── DataTable.tsx
│   │   └── Charts.tsx
│   └── data/
│       └── sampleData.ts
└── sample-data/
    ├── income_statement.csv
    ├── balance_sheet.csv
    └── cash_flow.csv
```

## Quick Start

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Input Data Schema

### Option 1: Wide Format (Recommended)
Each row is a line item, columns are years:

**income_statement.csv**
```csv
Line Item,2023,2022,2021
Total Revenue,394328000000,365817000000,365817000000
Cost of Revenue,214137000000,212981000000,212981000000
Gross Profit,180191000000,152836000000,152836000000
...
```

### Option 2: Long Format
Each row is a single data point:

```csv
Line Item,Year,Value
Total Revenue,2023,394328000000
Total Revenue,2022,365817000000
Cost of Revenue,2023,214137000000
...
```

## Supported Line Item Names

The parser recognizes common variations:

### Income Statement
- Revenue: "Total Revenue", "Revenues", "Net Revenue", "Net Sales", "Sales"
- Cost of Revenue: "Cost of Revenue", "Cost of Sales", "Cost of Goods Sold", "COGS"
- Gross Profit: "Gross Profit", "Gross Margin"
- Operating Expenses: "Operating Expenses", "Total Operating Expenses"
- Operating Income: "Operating Income", "Operating Profit", "EBIT"
- Net Income: "Net Income", "Net Earnings", "Net Profit"
- Interest Expense: "Interest Expense", "Interest Cost"
- Tax Expense: "Income Tax Expense", "Provision for Taxes"
- D&A: "Depreciation and Amortization", "D&A", "Depreciation"

### Balance Sheet
- Total Assets: "Total Assets"
- Current Assets: "Total Current Assets", "Current Assets"
- Cash: "Cash and Cash Equivalents", "Cash", "Cash & Equivalents"
- Accounts Receivable: "Accounts Receivable", "Trade Receivables", "Receivables"
- Inventory: "Inventory", "Inventories", "Total Inventory"
- Total Liabilities: "Total Liabilities"
- Current Liabilities: "Total Current Liabilities", "Current Liabilities"
- Accounts Payable: "Accounts Payable", "Trade Payables"
- Long-term Debt: "Long-Term Debt", "Long Term Debt", "Total Long-Term Debt"
- Total Equity: "Total Stockholders Equity", "Total Equity", "Shareholders Equity"

### Cash Flow Statement
- Operating Cash Flow: "Net Cash from Operating Activities", "Operating Cash Flow", "CFO"
- Investing Cash Flow: "Net Cash from Investing Activities", "Investing Cash Flow", "CFI"
- Financing Cash Flow: "Net Cash from Financing Activities", "Financing Cash Flow", "CFF"
- CapEx: "Capital Expenditures", "CapEx", "Purchases of Property and Equipment"

## Calculations Implemented

### Common-Size Analysis
- Income Statement: All items as % of Revenue
- Balance Sheet: All items as % of Total Assets

### Growth Rates
- Year-over-year growth for all major line items
- CAGR for multi-year periods

### Profitability Ratios
- Gross Margin = Gross Profit / Revenue
- Operating Margin = Operating Income / Revenue
- Net Margin = Net Income / Revenue
- ROA = Net Income / Total Assets
- ROE = Net Income / Total Equity
- ROIC = NOPAT / Invested Capital

### Liquidity Ratios
- Current Ratio = Current Assets / Current Liabilities
- Quick Ratio = (Current Assets - Inventory) / Current Liabilities
- Cash Ratio = Cash / Current Liabilities

### Leverage Ratios
- Debt-to-Equity = Total Debt / Total Equity
- Debt-to-Assets = Total Debt / Total Assets
- Interest Coverage = EBIT / Interest Expense
- Equity Multiplier = Total Assets / Total Equity

### Efficiency Ratios
- Asset Turnover = Revenue / Total Assets
- Inventory Turnover = COGS / Inventory
- Receivables Turnover = Revenue / Accounts Receivable
- Days Sales Outstanding = 365 / Receivables Turnover
- Days Inventory Outstanding = 365 / Inventory Turnover

### DuPont Analysis
- ROE = Net Margin × Asset Turnover × Equity Multiplier

### DCF Valuation
- FCFF = EBIT(1-t) + D&A - CapEx - ΔNWC
- WACC = (E/V × Re) + (D/V × Rd × (1-t))
- Terminal Value = FCFF × (1+g) / (WACC - g)
- Enterprise Value = Σ(FCFF / (1+WACC)^t) + TV/(1+WACC)^n

## Porter's Five Forces

Interactive scoring (1-5) with evidence fields for:
1. Threat of New Entrants
2. Bargaining Power of Suppliers
3. Bargaining Power of Buyers
4. Threat of Substitutes
5. Industry Rivalry
