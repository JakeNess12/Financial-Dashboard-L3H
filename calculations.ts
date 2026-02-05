import { 
  FinancialData, 
  Ratios, 
  GrowthAnalysis, 
  CommonSizeData,
  DCFInputs,
  DCFOutput,
  ExecutiveSummary,
  PorterAnalysis
} from '../types/financial';

// Helper functions
function safeDiv(numerator: number, denominator: number): number {
  if (!denominator || denominator === 0) return 0;
  return numerator / denominator;
}

function average(arr: number[]): number {
  if (arr.length === 0) return 0;
  const filtered = arr.filter(v => v !== 0 && !isNaN(v));
  if (filtered.length === 0) return 0;
  return filtered.reduce((a, b) => a + b, 0) / filtered.length;
}

function getOrZero(items: { [key: string]: number[] } | undefined, key: string, index: number): number {
  return items?.[key]?.[index] ?? 0;
}

// Growth rate calculation
function calcGrowthRate(current: number, previous: number): number {
  if (!previous || previous === 0) return 0;
  return (current - previous) / Math.abs(previous);
}

// CAGR calculation
function calcCAGR(endValue: number, startValue: number, years: number): number {
  if (!startValue || startValue === 0 || years <= 0) return 0;
  if (endValue <= 0 || startValue <= 0) return 0;
  return Math.pow(endValue / startValue, 1 / years) - 1;
}

export function calculateRatios(data: FinancialData): Ratios {
  const { incomeStatement, balanceSheet } = data;
  const years = incomeStatement.years.length;
  
  const ratios: Ratios = {
    profitability: {
      grossMargin: [],
      operatingMargin: [],
      netMargin: [],
      roa: [],
      roe: [],
      roic: [],
    },
    liquidity: {
      currentRatio: [],
      quickRatio: [],
      cashRatio: [],
    },
    leverage: {
      debtToEquity: [],
      debtToAssets: [],
      interestCoverage: [],
      equityMultiplier: [],
    },
    efficiency: {
      assetTurnover: [],
      inventoryTurnover: [],
      receivablesTurnover: [],
      dso: [],
      dio: [],
      dpo: [],
      cashConversionCycle: [],
    },
    dupont: {
      netMargin: [],
      assetTurnover: [],
      equityMultiplier: [],
      roe: [],
    },
  };
  
  for (let i = 0; i < years; i++) {
    const revenue = getOrZero(incomeStatement.items, 'revenue', i);
    const grossProfit = getOrZero(incomeStatement.items, 'grossProfit', i);
    const operatingIncome = getOrZero(incomeStatement.items, 'operatingIncome', i);
    const netIncome = getOrZero(incomeStatement.items, 'netIncome', i);
    const cogs = getOrZero(incomeStatement.items, 'costOfRevenue', i);
    const interestExpense = getOrZero(incomeStatement.items, 'interestExpense', i);
    
    const totalAssets = getOrZero(balanceSheet.items, 'totalAssets', i);
    const totalEquity = getOrZero(balanceSheet.items, 'totalEquity', i);
    const totalLiabilities = getOrZero(balanceSheet.items, 'totalLiabilities', i);
    const currentAssets = getOrZero(balanceSheet.items, 'totalCurrentAssets', i);
    const currentLiabilities = getOrZero(balanceSheet.items, 'totalCurrentLiabilities', i);
    const cash = getOrZero(balanceSheet.items, 'cash', i);
    const inventory = getOrZero(balanceSheet.items, 'inventory', i);
    const receivables = getOrZero(balanceSheet.items, 'accountsReceivable', i);
    const payables = getOrZero(balanceSheet.items, 'accountsPayable', i);
    const longTermDebt = getOrZero(balanceSheet.items, 'longTermDebt', i);
    const shortTermDebt = getOrZero(balanceSheet.items, 'shortTermDebt', i);
    
    const totalDebt = longTermDebt + shortTermDebt;
    
    // Profitability
    ratios.profitability.grossMargin.push(safeDiv(grossProfit, revenue));
    ratios.profitability.operatingMargin.push(safeDiv(operatingIncome, revenue));
    ratios.profitability.netMargin.push(safeDiv(netIncome, revenue));
    ratios.profitability.roa.push(safeDiv(netIncome, totalAssets));
    ratios.profitability.roe.push(safeDiv(netIncome, totalEquity));
    
    // ROIC = NOPAT / Invested Capital
    const taxRate = 0.25; // Assumed
    const nopat = operatingIncome * (1 - taxRate);
    const investedCapital = totalEquity + totalDebt - cash;
    ratios.profitability.roic.push(safeDiv(nopat, investedCapital));
    
    // Liquidity
    ratios.liquidity.currentRatio.push(safeDiv(currentAssets, currentLiabilities));
    ratios.liquidity.quickRatio.push(safeDiv(currentAssets - inventory, currentLiabilities));
    ratios.liquidity.cashRatio.push(safeDiv(cash, currentLiabilities));
    
    // Leverage
    ratios.leverage.debtToEquity.push(safeDiv(totalDebt, totalEquity));
    ratios.leverage.debtToAssets.push(safeDiv(totalDebt, totalAssets));
    ratios.leverage.interestCoverage.push(safeDiv(operatingIncome, Math.abs(interestExpense)));
    ratios.leverage.equityMultiplier.push(safeDiv(totalAssets, totalEquity));
    
    // Efficiency
    ratios.efficiency.assetTurnover.push(safeDiv(revenue, totalAssets));
    ratios.efficiency.inventoryTurnover.push(safeDiv(cogs, inventory));
    ratios.efficiency.receivablesTurnover.push(safeDiv(revenue, receivables));
    
    const dso = safeDiv(365, safeDiv(revenue, receivables));
    const dio = safeDiv(365, safeDiv(cogs, inventory));
    const dpo = safeDiv(365, safeDiv(cogs, payables));
    
    ratios.efficiency.dso.push(dso);
    ratios.efficiency.dio.push(dio);
    ratios.efficiency.dpo.push(dpo);
    ratios.efficiency.cashConversionCycle.push(dso + dio - dpo);
    
    // DuPont
    const netMargin = safeDiv(netIncome, revenue);
    const assetTurnover = safeDiv(revenue, totalAssets);
    const equityMultiplier = safeDiv(totalAssets, totalEquity);
    
    ratios.dupont.netMargin.push(netMargin);
    ratios.dupont.assetTurnover.push(assetTurnover);
    ratios.dupont.equityMultiplier.push(equityMultiplier);
    ratios.dupont.roe.push(netMargin * assetTurnover * equityMultiplier);
  }
  
  return ratios;
}

export function calculateGrowth(data: FinancialData): GrowthAnalysis {
  const { incomeStatement, balanceSheet } = data;
  const years = incomeStatement.years.length;
  
  const growth: GrowthAnalysis = {
    revenueGrowth: [],
    grossProfitGrowth: [],
    operatingIncomeGrowth: [],
    netIncomeGrowth: [],
    assetsGrowth: [],
    equityGrowth: [],
    cagr: {
      revenue: 0,
      netIncome: 0,
      assets: 0,
    },
  };
  
  for (let i = 0; i < years; i++) {
    if (i === years - 1) {
      // No previous year for comparison
      growth.revenueGrowth.push(0);
      growth.grossProfitGrowth.push(0);
      growth.operatingIncomeGrowth.push(0);
      growth.netIncomeGrowth.push(0);
      growth.assetsGrowth.push(0);
      growth.equityGrowth.push(0);
    } else {
      growth.revenueGrowth.push(calcGrowthRate(
        getOrZero(incomeStatement.items, 'revenue', i),
        getOrZero(incomeStatement.items, 'revenue', i + 1)
      ));
      growth.grossProfitGrowth.push(calcGrowthRate(
        getOrZero(incomeStatement.items, 'grossProfit', i),
        getOrZero(incomeStatement.items, 'grossProfit', i + 1)
      ));
      growth.operatingIncomeGrowth.push(calcGrowthRate(
        getOrZero(incomeStatement.items, 'operatingIncome', i),
        getOrZero(incomeStatement.items, 'operatingIncome', i + 1)
      ));
      growth.netIncomeGrowth.push(calcGrowthRate(
        getOrZero(incomeStatement.items, 'netIncome', i),
        getOrZero(incomeStatement.items, 'netIncome', i + 1)
      ));
      growth.assetsGrowth.push(calcGrowthRate(
        getOrZero(balanceSheet.items, 'totalAssets', i),
        getOrZero(balanceSheet.items, 'totalAssets', i + 1)
      ));
      growth.equityGrowth.push(calcGrowthRate(
        getOrZero(balanceSheet.items, 'totalEquity', i),
        getOrZero(balanceSheet.items, 'totalEquity', i + 1)
      ));
    }
  }
  
  // CAGR calculations (from oldest to newest year)
  if (years >= 2) {
    const numYears = years - 1;
    growth.cagr.revenue = calcCAGR(
      getOrZero(incomeStatement.items, 'revenue', 0),
      getOrZero(incomeStatement.items, 'revenue', years - 1),
      numYears
    );
    growth.cagr.netIncome = calcCAGR(
      getOrZero(incomeStatement.items, 'netIncome', 0),
      getOrZero(incomeStatement.items, 'netIncome', years - 1),
      numYears
    );
    growth.cagr.assets = calcCAGR(
      getOrZero(balanceSheet.items, 'totalAssets', 0),
      getOrZero(balanceSheet.items, 'totalAssets', years - 1),
      numYears
    );
  }
  
  return growth;
}

export function calculateCommonSize(data: FinancialData): CommonSizeData {
  const { incomeStatement, balanceSheet } = data;
  const years = incomeStatement.years.length;
  
  const commonSize: CommonSizeData = {
    incomeStatement: {},
    balanceSheet: {},
  };
  
  // Income Statement - as % of revenue
  for (const [key, values] of Object.entries(incomeStatement.items)) {
    commonSize.incomeStatement[key] = values.map((v, i) => {
      const revenue = getOrZero(incomeStatement.items, 'revenue', i);
      return safeDiv(v, revenue);
    });
  }
  
  // Balance Sheet - as % of total assets
  for (const [key, values] of Object.entries(balanceSheet.items)) {
    commonSize.balanceSheet[key] = values.map((v, i) => {
      const totalAssets = getOrZero(balanceSheet.items, 'totalAssets', i);
      return safeDiv(v, totalAssets);
    });
  }
  
  return commonSize;
}

export function calculateDCF(data: FinancialData, inputs: DCFInputs): DCFOutput {
  const { incomeStatement, balanceSheet, cashFlow } = data;
  
  // Get base year metrics (most recent year)
  const baseRevenue = getOrZero(incomeStatement.items, 'revenue', 0);
  const baseEbit = getOrZero(incomeStatement.items, 'operatingIncome', 0);
  const baseDepreciation = getOrZero(incomeStatement.items, 'depreciation', 0) || 
                          getOrZero(cashFlow.items, 'depreciation', 0);
  const baseCapex = Math.abs(getOrZero(cashFlow.items, 'capitalExpenditures', 0));
  
  // Calculate implied rates from historical data if available
  const historicalDepRate = safeDiv(baseDepreciation, baseRevenue);
  const historicalCapexRate = safeDiv(baseCapex, baseRevenue);
  
  // Use provided inputs or fallback to calculated/defaults
  const depRate = inputs.depreciationRate || historicalDepRate || 0.03;
  const capexRate = inputs.capexRate || historicalCapexRate || 0.04;
  const nwcRate = inputs.nwcRate || 0.10;
  const taxRate = inputs.taxRate || 0.25;
  
  const projections: DCFOutput['projections'] = [];
  
  let currentRevenue = baseRevenue;
  let previousNwc = baseRevenue * nwcRate;
  
  for (let year = 1; year <= inputs.projectionYears; year++) {
    // Project revenue
    currentRevenue = currentRevenue * (1 + inputs.revenueGrowthRate);
    
    // Project operating metrics
    const ebit = currentRevenue * inputs.operatingMargin;
    const nopat = ebit * (1 - taxRate);
    const depreciation = currentRevenue * depRate;
    const capex = currentRevenue * capexRate;
    
    // Net working capital
    const currentNwc = currentRevenue * nwcRate;
    const nwcChange = currentNwc - previousNwc;
    previousNwc = currentNwc;
    
    // FCFF calculation
    const fcff = nopat + depreciation - capex - nwcChange;
    
    // Discount factor
    const discountFactor = Math.pow(1 + inputs.wacc, year);
    const pvFcff = fcff / discountFactor;
    
    projections.push({
      year,
      revenue: currentRevenue,
      ebit,
      nopat,
      depreciation,
      capex,
      nwcChange,
      fcff,
      discountFactor,
      pvFcff,
    });
  }
  
  // Terminal value calculation (Gordon Growth)
  const lastFcff = projections[projections.length - 1].fcff;
  const terminalValue = (lastFcff * (1 + inputs.terminalGrowthRate)) / 
                        (inputs.wacc - inputs.terminalGrowthRate);
  
  const pvTerminalValue = terminalValue / Math.pow(1 + inputs.wacc, inputs.projectionYears);
  
  // Sum of PV of projected cash flows
  const pvProjectedCashFlows = projections.reduce((sum, p) => sum + p.pvFcff, 0);
  
  // Enterprise value
  const enterpriseValue = pvProjectedCashFlows + pvTerminalValue;
  
  // Equity value (simplified - would need net debt)
  const cash = getOrZero(balanceSheet.items, 'cash', 0);
  const debt = getOrZero(balanceSheet.items, 'longTermDebt', 0) + 
               getOrZero(balanceSheet.items, 'shortTermDebt', 0);
  const equityValue = enterpriseValue - debt + cash;
  
  // Implied share price
  const impliedSharePrice = equityValue / (inputs.sharesOutstanding || 1);
  
  // Sensitivity analysis
  const waccValues = [
    inputs.wacc - 0.02,
    inputs.wacc - 0.01,
    inputs.wacc,
    inputs.wacc + 0.01,
    inputs.wacc + 0.02,
  ];
  
  const growthValues = [
    inputs.terminalGrowthRate - 0.01,
    inputs.terminalGrowthRate - 0.005,
    inputs.terminalGrowthRate,
    inputs.terminalGrowthRate + 0.005,
    inputs.terminalGrowthRate + 0.01,
  ];
  
  const sensitivityMatrix: number[][] = [];
  
  for (const wacc of waccValues) {
    const row: number[] = [];
    for (const growth of growthValues) {
      // Recalculate terminal value and EV with these assumptions
      const tv = (lastFcff * (1 + growth)) / (wacc - growth);
      const pvTv = tv / Math.pow(1 + wacc, inputs.projectionYears);
      
      // Recalculate PV of projected cash flows with new WACC
      let pvCf = 0;
      for (let i = 0; i < projections.length; i++) {
        pvCf += projections[i].fcff / Math.pow(1 + wacc, i + 1);
      }
      
      const ev = pvCf + pvTv;
      const eq = ev - debt + cash;
      const price = eq / (inputs.sharesOutstanding || 1);
      row.push(price);
    }
    sensitivityMatrix.push(row);
  }
  
  return {
    projections,
    terminalValue,
    pvTerminalValue,
    enterpriseValue,
    equityValue,
    impliedSharePrice,
    sensitivityMatrix: {
      waccValues,
      growthValues,
      prices: sensitivityMatrix,
    },
  };
}

export function generateExecutiveSummary(
  data: FinancialData,
  ratios: Ratios,
  growth: GrowthAnalysis,
  porter: PorterAnalysis,
  dcf: DCFOutput | null,
  companyName: string
): ExecutiveSummary {
  const findings: ExecutiveSummary['keyFindings'] = [];
  const riskFactors: string[] = [];
  
  // Revenue analysis
  const avgRevenueGrowth = average(growth.revenueGrowth);
  if (avgRevenueGrowth > 0.1) {
    findings.push({
      category: 'Growth',
      finding: `Strong revenue growth averaging ${(avgRevenueGrowth * 100).toFixed(1)}% annually`,
      impact: 'positive'
    });
  } else if (avgRevenueGrowth < 0) {
    findings.push({
      category: 'Growth',
      finding: `Revenue declining at ${(avgRevenueGrowth * 100).toFixed(1)}% annually`,
      impact: 'negative'
    });
    riskFactors.push('Declining revenue trend');
  } else {
    findings.push({
      category: 'Growth',
      finding: `Modest revenue growth of ${(avgRevenueGrowth * 100).toFixed(1)}% annually`,
      impact: 'neutral'
    });
  }
  
  // Profitability analysis
  const avgNetMargin = average(ratios.profitability.netMargin);
  if (avgNetMargin > 0.15) {
    findings.push({
      category: 'Profitability',
      finding: `Excellent net margins averaging ${(avgNetMargin * 100).toFixed(1)}%`,
      impact: 'positive'
    });
  } else if (avgNetMargin < 0.05) {
    findings.push({
      category: 'Profitability',
      finding: `Thin net margins at ${(avgNetMargin * 100).toFixed(1)}% average`,
      impact: 'negative'
    });
    riskFactors.push('Low profit margins');
  }
  
  // ROE analysis
  const avgROE = average(ratios.profitability.roe);
  if (avgROE > 0.15) {
    findings.push({
      category: 'Returns',
      finding: `Strong return on equity of ${(avgROE * 100).toFixed(1)}%`,
      impact: 'positive'
    });
  } else if (avgROE < 0.08) {
    findings.push({
      category: 'Returns',
      finding: `Below-average return on equity at ${(avgROE * 100).toFixed(1)}%`,
      impact: 'negative'
    });
  }
  
  // Liquidity analysis
  const currentRatio = ratios.liquidity.currentRatio[0];
  if (currentRatio < 1) {
    findings.push({
      category: 'Liquidity',
      finding: `Current ratio of ${currentRatio.toFixed(2)}x suggests potential liquidity stress`,
      impact: 'negative'
    });
    riskFactors.push('Liquidity concerns with current ratio below 1.0x');
  } else if (currentRatio > 2) {
    findings.push({
      category: 'Liquidity',
      finding: `Strong liquidity with ${currentRatio.toFixed(2)}x current ratio`,
      impact: 'positive'
    });
  }
  
  // Leverage analysis
  const debtToEquity = ratios.leverage.debtToEquity[0];
  if (debtToEquity > 2) {
    findings.push({
      category: 'Leverage',
      finding: `High leverage with debt-to-equity of ${debtToEquity.toFixed(2)}x`,
      impact: 'negative'
    });
    riskFactors.push('Elevated financial leverage');
  } else if (debtToEquity < 0.5) {
    findings.push({
      category: 'Leverage',
      finding: `Conservative capital structure with D/E of ${debtToEquity.toFixed(2)}x`,
      impact: 'positive'
    });
  }
  
  // Porter's Five Forces summary
  const porterScore = porter.overallScore;
  if (porterScore >= 4) {
    findings.push({
      category: 'Competitive Position',
      finding: `Strong competitive moat (Porter score: ${porterScore.toFixed(1)}/5)`,
      impact: 'positive'
    });
  } else if (porterScore <= 2.5) {
    findings.push({
      category: 'Competitive Position',
      finding: `Challenging competitive environment (Porter score: ${porterScore.toFixed(1)}/5)`,
      impact: 'negative'
    });
    riskFactors.push('Weak competitive positioning');
  }
  
  // DCF valuation insight
  let valuationInsight = '';
  if (dcf) {
    valuationInsight = `DCF analysis suggests an implied value of $${dcf.impliedSharePrice.toFixed(2)} per share based on ${(dcf.sensitivityMatrix.waccValues[2] * 100).toFixed(1)}% WACC and ${(dcf.sensitivityMatrix.growthValues[2] * 100).toFixed(1)}% terminal growth assumptions.`;
  }
  
  // Generate BLUF
  const positiveFindings = findings.filter(f => f.impact === 'positive').length;
  const negativeFindings = findings.filter(f => f.impact === 'negative').length;
  
  let overallAssessment: string;
  if (positiveFindings > negativeFindings * 2) {
    overallAssessment = 'FAVORABLE';
  } else if (negativeFindings > positiveFindings * 2) {
    overallAssessment = 'UNFAVORABLE';
  } else {
    overallAssessment = 'MIXED';
  }
  
  const bluf = `**Overall Assessment: ${overallAssessment}**

${companyName || 'The company'} demonstrates ${
  avgRevenueGrowth > 0.05 ? 'solid' : avgRevenueGrowth > 0 ? 'modest' : 'declining'
} revenue performance with ${(growth.cagr.revenue * 100).toFixed(1)}% CAGR. Profitability metrics show ${
  avgNetMargin > 0.1 ? 'healthy' : avgNetMargin > 0.05 ? 'adequate' : 'compressed'
} margins (${(avgNetMargin * 100).toFixed(1)}% net margin). Balance sheet strength is ${
  currentRatio > 1.5 && debtToEquity < 1 ? 'solid' : currentRatio > 1 ? 'adequate' : 'a concern'
} with ${currentRatio.toFixed(2)}x current ratio and ${debtToEquity.toFixed(2)}x D/E. ${
  porter.summary || `Competitive position is ${porterScore >= 3.5 ? 'defensible' : 'challenged'}.`
} ${valuationInsight}

${riskFactors.length > 0 ? `\n**Key Risks:** ${riskFactors.join('; ')}` : ''}`;

  const recommendation = positiveFindings > negativeFindings
    ? 'Based on the analysis, the company shows fundamental strength. Key value drivers include ' + 
      findings.filter(f => f.impact === 'positive').map(f => f.finding.toLowerCase()).slice(0, 2).join(' and ') + '.'
    : 'The analysis highlights several areas of concern that warrant attention. Management should focus on addressing ' +
      findings.filter(f => f.impact === 'negative').map(f => f.category.toLowerCase()).slice(0, 2).join(' and ') + '.';

  return {
    companyName: companyName || 'Company',
    analysisDate: new Date().toISOString().split('T')[0],
    bluf,
    keyFindings: findings,
    recommendation,
    riskFactors,
  };
}

export const defaultDCFInputs: DCFInputs = {
  revenueGrowthRate: 0.05,
  terminalGrowthRate: 0.025,
  operatingMargin: 0.15,
  taxRate: 0.25,
  depreciationRate: 0.03,
  capexRate: 0.04,
  nwcRate: 0.10,
  wacc: 0.10,
  projectionYears: 5,
  sharesOutstanding: 1000000000,
};

export const defaultPorterAnalysis: PorterAnalysis = {
  threatOfNewEntrants: {
    name: 'Threat of New Entrants',
    score: 3,
    evidence: '',
    factors: ['Capital requirements', 'Economies of scale', 'Brand loyalty', 'Regulatory barriers', 'Access to distribution'],
  },
  bargainingPowerSuppliers: {
    name: 'Bargaining Power of Suppliers',
    score: 3,
    evidence: '',
    factors: ['Supplier concentration', 'Switching costs', 'Substitute inputs', 'Supplier forward integration', 'Importance to supplier'],
  },
  bargainingPowerBuyers: {
    name: 'Bargaining Power of Buyers',
    score: 3,
    evidence: '',
    factors: ['Buyer concentration', 'Purchase volume', 'Product differentiation', 'Switching costs', 'Price sensitivity'],
  },
  threatOfSubstitutes: {
    name: 'Threat of Substitutes',
    score: 3,
    evidence: '',
    factors: ['Substitute availability', 'Price-performance tradeoff', 'Switching costs', 'Buyer propensity to substitute'],
  },
  industryRivalry: {
    name: 'Industry Rivalry',
    score: 3,
    evidence: '',
    factors: ['Number of competitors', 'Industry growth', 'Fixed costs', 'Product differentiation', 'Exit barriers'],
  },
  overallScore: 3,
  summary: '',
};
