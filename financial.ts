// Financial Statement Types

export interface FinancialData {
  incomeStatement: StatementData;
  balanceSheet: StatementData;
  cashFlow: StatementData;
}

export interface StatementData {
  years: string[];
  items: { [key: string]: number[] };
  raw: { [key: string]: number[] }; // Original line item names
}

export interface ParsedFile {
  type: 'income' | 'balance' | 'cashflow';
  data: StatementData;
  errors: string[];
  warnings: string[];
}

// Normalized line item keys
export type IncomeStatementKey = 
  | 'revenue'
  | 'costOfRevenue'
  | 'grossProfit'
  | 'researchAndDevelopment'
  | 'sellingGeneralAdmin'
  | 'operatingExpenses'
  | 'operatingIncome'
  | 'interestExpense'
  | 'interestIncome'
  | 'otherIncome'
  | 'pretaxIncome'
  | 'taxExpense'
  | 'netIncome'
  | 'depreciation'
  | 'ebitda';

export type BalanceSheetKey =
  | 'cash'
  | 'shortTermInvestments'
  | 'accountsReceivable'
  | 'inventory'
  | 'otherCurrentAssets'
  | 'totalCurrentAssets'
  | 'propertyPlantEquipment'
  | 'goodwill'
  | 'intangibleAssets'
  | 'otherAssets'
  | 'totalAssets'
  | 'accountsPayable'
  | 'shortTermDebt'
  | 'accruedLiabilities'
  | 'otherCurrentLiabilities'
  | 'totalCurrentLiabilities'
  | 'longTermDebt'
  | 'otherLiabilities'
  | 'totalLiabilities'
  | 'commonStock'
  | 'retainedEarnings'
  | 'treasuryStock'
  | 'otherEquity'
  | 'totalEquity';

export type CashFlowKey =
  | 'netIncome'
  | 'depreciation'
  | 'changesInWorkingCapital'
  | 'operatingCashFlow'
  | 'capitalExpenditures'
  | 'acquisitions'
  | 'investingCashFlow'
  | 'dividendsPaid'
  | 'stockRepurchases'
  | 'debtIssuance'
  | 'financingCashFlow'
  | 'netChangeInCash';

// Calculated Ratios
export interface Ratios {
  profitability: {
    grossMargin: number[];
    operatingMargin: number[];
    netMargin: number[];
    roa: number[];
    roe: number[];
    roic: number[];
  };
  liquidity: {
    currentRatio: number[];
    quickRatio: number[];
    cashRatio: number[];
  };
  leverage: {
    debtToEquity: number[];
    debtToAssets: number[];
    interestCoverage: number[];
    equityMultiplier: number[];
  };
  efficiency: {
    assetTurnover: number[];
    inventoryTurnover: number[];
    receivablesTurnover: number[];
    dso: number[];
    dio: number[];
    dpo: number[];
    cashConversionCycle: number[];
  };
  dupont: {
    netMargin: number[];
    assetTurnover: number[];
    equityMultiplier: number[];
    roe: number[];
  };
}

// Growth Analysis
export interface GrowthAnalysis {
  revenueGrowth: number[];
  grossProfitGrowth: number[];
  operatingIncomeGrowth: number[];
  netIncomeGrowth: number[];
  assetsGrowth: number[];
  equityGrowth: number[];
  cagr: {
    revenue: number;
    netIncome: number;
    assets: number;
  };
}

// Common Size Statements
export interface CommonSizeData {
  incomeStatement: { [key: string]: number[] }; // % of revenue
  balanceSheet: { [key: string]: number[] }; // % of total assets
}

// DCF Model
export interface DCFInputs {
  revenueGrowthRate: number;
  terminalGrowthRate: number;
  operatingMargin: number;
  taxRate: number;
  depreciationRate: number;
  capexRate: number;
  nwcRate: number;
  wacc: number;
  projectionYears: number;
  sharesOutstanding: number;
}

export interface DCFOutput {
  projections: {
    year: number;
    revenue: number;
    ebit: number;
    nopat: number;
    depreciation: number;
    capex: number;
    nwcChange: number;
    fcff: number;
    discountFactor: number;
    pvFcff: number;
  }[];
  terminalValue: number;
  pvTerminalValue: number;
  enterpriseValue: number;
  equityValue: number;
  impliedSharePrice: number;
  sensitivityMatrix: {
    waccValues: number[];
    growthValues: number[];
    prices: number[][];
  };
}

// Porter's Five Forces
export interface PorterForce {
  name: string;
  score: number; // 1-5
  evidence: string;
  factors: string[];
}

export interface PorterAnalysis {
  threatOfNewEntrants: PorterForce;
  bargainingPowerSuppliers: PorterForce;
  bargainingPowerBuyers: PorterForce;
  threatOfSubstitutes: PorterForce;
  industryRivalry: PorterForce;
  overallScore: number;
  summary: string;
}

// Executive Summary
export interface ExecutiveSummary {
  companyName: string;
  analysisDate: string;
  bluf: string;
  keyFindings: {
    category: string;
    finding: string;
    impact: 'positive' | 'negative' | 'neutral';
  }[];
  recommendation: string;
  riskFactors: string[];
}

// App State
export interface AppState {
  financialData: FinancialData | null;
  ratios: Ratios | null;
  growth: GrowthAnalysis | null;
  commonSize: CommonSizeData | null;
  dcfInputs: DCFInputs;
  dcfOutput: DCFOutput | null;
  porterAnalysis: PorterAnalysis;
  companyName: string;
  errors: string[];
  warnings: string[];
  activeTab: TabName;
}

export type TabName = 
  | 'upload'
  | 'porter'
  | 'income'
  | 'balance'
  | 'ratios'
  | 'dcf'
  | 'summary';

// Line item mapping configuration
export interface LineItemMapping {
  key: string;
  aliases: string[];
  required: boolean;
}
