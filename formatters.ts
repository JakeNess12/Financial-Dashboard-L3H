// Number formatting utilities

export function formatCurrency(value: number, compact: boolean = false): string {
  if (value === 0 || isNaN(value)) return '$0';
  
  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  
  if (compact) {
    if (absValue >= 1e12) {
      return `${sign}$${(absValue / 1e12).toFixed(2)}T`;
    } else if (absValue >= 1e9) {
      return `${sign}$${(absValue / 1e9).toFixed(2)}B`;
    } else if (absValue >= 1e6) {
      return `${sign}$${(absValue / 1e6).toFixed(2)}M`;
    } else if (absValue >= 1e3) {
      return `${sign}$${(absValue / 1e3).toFixed(1)}K`;
    }
  }
  
  return `${sign}$${absValue.toLocaleString('en-US', { maximumFractionDigits: 0 })}`;
}

export function formatNumber(value: number, decimals: number = 0): string {
  if (isNaN(value)) return '—';
  return value.toLocaleString('en-US', { 
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals 
  });
}

export function formatPercent(value: number, decimals: number = 1): string {
  if (isNaN(value) || !isFinite(value)) return '—';
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatRatio(value: number, decimals: number = 2): string {
  if (isNaN(value) || !isFinite(value)) return '—';
  return `${value.toFixed(decimals)}x`;
}

export function formatDays(value: number): string {
  if (isNaN(value) || !isFinite(value)) return '—';
  return `${Math.round(value)} days`;
}

export function getChangeColor(value: number): string {
  if (value > 0) return 'var(--color-accent-success)';
  if (value < 0) return 'var(--color-accent-danger)';
  return 'var(--color-text-secondary)';
}

export function getChangeArrow(value: number): string {
  if (value > 0) return '↑';
  if (value < 0) return '↓';
  return '→';
}

export function formatLineItemName(key: string): string {
  const nameMap: { [key: string]: string } = {
    // Income Statement
    revenue: 'Total Revenue',
    costOfRevenue: 'Cost of Revenue',
    grossProfit: 'Gross Profit',
    researchAndDevelopment: 'R&D Expense',
    sellingGeneralAdmin: 'SG&A Expense',
    operatingExpenses: 'Operating Expenses',
    operatingIncome: 'Operating Income',
    interestExpense: 'Interest Expense',
    interestIncome: 'Interest Income',
    otherIncome: 'Other Income/Expense',
    pretaxIncome: 'Pre-tax Income',
    taxExpense: 'Tax Expense',
    netIncome: 'Net Income',
    depreciation: 'D&A',
    ebitda: 'EBITDA',
    
    // Balance Sheet
    cash: 'Cash & Equivalents',
    shortTermInvestments: 'Short-term Investments',
    accountsReceivable: 'Accounts Receivable',
    inventory: 'Inventory',
    otherCurrentAssets: 'Other Current Assets',
    totalCurrentAssets: 'Total Current Assets',
    propertyPlantEquipment: 'Property, Plant & Equipment',
    goodwill: 'Goodwill',
    intangibleAssets: 'Intangible Assets',
    otherAssets: 'Other Assets',
    totalAssets: 'Total Assets',
    accountsPayable: 'Accounts Payable',
    shortTermDebt: 'Short-term Debt',
    accruedLiabilities: 'Accrued Liabilities',
    otherCurrentLiabilities: 'Other Current Liabilities',
    totalCurrentLiabilities: 'Total Current Liabilities',
    longTermDebt: 'Long-term Debt',
    otherLiabilities: 'Other Liabilities',
    totalLiabilities: 'Total Liabilities',
    commonStock: 'Common Stock',
    retainedEarnings: 'Retained Earnings',
    treasuryStock: 'Treasury Stock',
    otherEquity: 'Other Equity',
    totalEquity: 'Total Stockholders\' Equity',
    
    // Cash Flow
    changesInWorkingCapital: 'Changes in Working Capital',
    operatingCashFlow: 'Cash from Operations',
    capitalExpenditures: 'Capital Expenditures',
    acquisitions: 'Acquisitions',
    investingCashFlow: 'Cash from Investing',
    dividendsPaid: 'Dividends Paid',
    stockRepurchases: 'Stock Repurchases',
    debtIssuance: 'Debt Issuance/Repayment',
    financingCashFlow: 'Cash from Financing',
    netChangeInCash: 'Net Change in Cash',
    
    // Ratios
    grossMargin: 'Gross Margin',
    operatingMargin: 'Operating Margin',
    netMargin: 'Net Margin',
    roa: 'Return on Assets (ROA)',
    roe: 'Return on Equity (ROE)',
    roic: 'Return on Invested Capital (ROIC)',
    currentRatio: 'Current Ratio',
    quickRatio: 'Quick Ratio',
    cashRatio: 'Cash Ratio',
    debtToEquity: 'Debt-to-Equity',
    debtToAssets: 'Debt-to-Assets',
    interestCoverage: 'Interest Coverage',
    equityMultiplier: 'Equity Multiplier',
    assetTurnover: 'Asset Turnover',
    inventoryTurnover: 'Inventory Turnover',
    receivablesTurnover: 'Receivables Turnover',
    dso: 'Days Sales Outstanding',
    dio: 'Days Inventory Outstanding',
    dpo: 'Days Payables Outstanding',
    cashConversionCycle: 'Cash Conversion Cycle',
  };
  
  return nameMap[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase());
}

export function getRatioFormat(key: string): (value: number) => string {
  const percentRatios = [
    'grossMargin', 'operatingMargin', 'netMargin', 'roa', 'roe', 'roic',
    'debtToAssets', 'revenueGrowth', 'grossProfitGrowth', 'operatingIncomeGrowth',
    'netIncomeGrowth', 'assetsGrowth', 'equityGrowth'
  ];
  
  const ratioRatios = [
    'currentRatio', 'quickRatio', 'cashRatio', 'debtToEquity', 
    'interestCoverage', 'equityMultiplier', 'assetTurnover',
    'inventoryTurnover', 'receivablesTurnover'
  ];
  
  const daysRatios = ['dso', 'dio', 'dpo', 'cashConversionCycle'];
  
  if (percentRatios.includes(key)) return formatPercent;
  if (ratioRatios.includes(key)) return formatRatio;
  if (daysRatios.includes(key)) return formatDays;
  
  return (v) => formatNumber(v, 2);
}
