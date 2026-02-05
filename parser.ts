import Papa from 'papaparse';
import { StatementData, ParsedFile, LineItemMapping } from '../types/financial';

// Line item mappings for Income Statement
const incomeStatementMappings: LineItemMapping[] = [
  { key: 'revenue', aliases: ['total revenue', 'revenues', 'net revenue', 'net sales', 'sales', 'total net revenue', 'total sales'], required: true },
  { key: 'costOfRevenue', aliases: ['cost of revenue', 'cost of sales', 'cost of goods sold', 'cogs', 'cost of products sold', 'total cost of revenue'], required: true },
  { key: 'grossProfit', aliases: ['gross profit', 'gross margin', 'gross income'], required: false },
  { key: 'researchAndDevelopment', aliases: ['research and development', 'r&d', 'research & development', 'r&d expense', 'research and development expense'], required: false },
  { key: 'sellingGeneralAdmin', aliases: ['selling general and administrative', 'sg&a', 'selling, general and administrative', 'sga', 'general and administrative', 'selling general & administrative'], required: false },
  { key: 'operatingExpenses', aliases: ['operating expenses', 'total operating expenses', 'operating costs'], required: false },
  { key: 'operatingIncome', aliases: ['operating income', 'operating profit', 'ebit', 'income from operations', 'operating earnings'], required: true },
  { key: 'interestExpense', aliases: ['interest expense', 'interest cost', 'interest and debt expense', 'finance costs'], required: false },
  { key: 'interestIncome', aliases: ['interest income', 'interest and investment income'], required: false },
  { key: 'otherIncome', aliases: ['other income', 'other income expense', 'other non-operating income', 'non-operating income'], required: false },
  { key: 'pretaxIncome', aliases: ['income before tax', 'pretax income', 'earnings before tax', 'income before income taxes', 'pre-tax income'], required: false },
  { key: 'taxExpense', aliases: ['income tax expense', 'provision for taxes', 'tax expense', 'income taxes', 'provision for income taxes'], required: false },
  { key: 'netIncome', aliases: ['net income', 'net earnings', 'net profit', 'net income attributable', 'profit for the year'], required: true },
  { key: 'depreciation', aliases: ['depreciation and amortization', 'd&a', 'depreciation', 'depreciation & amortization', 'amortization'], required: false },
  { key: 'ebitda', aliases: ['ebitda', 'earnings before interest taxes depreciation amortization'], required: false },
];

// Line item mappings for Balance Sheet
const balanceSheetMappings: LineItemMapping[] = [
  { key: 'cash', aliases: ['cash and cash equivalents', 'cash', 'cash & equivalents', 'cash and equivalents', 'cash & cash equivalents'], required: true },
  { key: 'shortTermInvestments', aliases: ['short-term investments', 'short term investments', 'marketable securities', 'current investments'], required: false },
  { key: 'accountsReceivable', aliases: ['accounts receivable', 'trade receivables', 'receivables', 'accounts receivable net', 'trade accounts receivable'], required: false },
  { key: 'inventory', aliases: ['inventory', 'inventories', 'total inventory', 'merchandise inventory'], required: false },
  { key: 'otherCurrentAssets', aliases: ['other current assets', 'prepaid expenses', 'other current'], required: false },
  { key: 'totalCurrentAssets', aliases: ['total current assets', 'current assets', 'current assets total'], required: true },
  { key: 'propertyPlantEquipment', aliases: ['property plant and equipment', 'ppe', 'property, plant and equipment', 'net ppe', 'property and equipment net', 'fixed assets'], required: false },
  { key: 'goodwill', aliases: ['goodwill', 'goodwill net'], required: false },
  { key: 'intangibleAssets', aliases: ['intangible assets', 'intangibles', 'other intangible assets'], required: false },
  { key: 'otherAssets', aliases: ['other assets', 'other non-current assets', 'other long-term assets'], required: false },
  { key: 'totalAssets', aliases: ['total assets', 'assets total'], required: true },
  { key: 'accountsPayable', aliases: ['accounts payable', 'trade payables', 'payables', 'trade accounts payable'], required: false },
  { key: 'shortTermDebt', aliases: ['short-term debt', 'short term debt', 'current portion of long-term debt', 'notes payable', 'current debt'], required: false },
  { key: 'accruedLiabilities', aliases: ['accrued liabilities', 'accrued expenses', 'accruals'], required: false },
  { key: 'otherCurrentLiabilities', aliases: ['other current liabilities', 'other payables'], required: false },
  { key: 'totalCurrentLiabilities', aliases: ['total current liabilities', 'current liabilities', 'current liabilities total'], required: true },
  { key: 'longTermDebt', aliases: ['long-term debt', 'long term debt', 'total long-term debt', 'non-current debt', 'long-term borrowings'], required: false },
  { key: 'otherLiabilities', aliases: ['other liabilities', 'other non-current liabilities', 'other long-term liabilities'], required: false },
  { key: 'totalLiabilities', aliases: ['total liabilities', 'liabilities total'], required: true },
  { key: 'commonStock', aliases: ['common stock', 'common shares', 'share capital', 'capital stock'], required: false },
  { key: 'retainedEarnings', aliases: ['retained earnings', 'accumulated deficit', 'retained profit'], required: false },
  { key: 'treasuryStock', aliases: ['treasury stock', 'treasury shares'], required: false },
  { key: 'otherEquity', aliases: ['other equity', 'accumulated other comprehensive income', 'other comprehensive income'], required: false },
  { key: 'totalEquity', aliases: ['total stockholders equity', 'total equity', 'shareholders equity', 'total shareholders equity', 'stockholders equity', 'total shareholder equity'], required: true },
];

// Line item mappings for Cash Flow Statement
const cashFlowMappings: LineItemMapping[] = [
  { key: 'netIncome', aliases: ['net income', 'net earnings', 'profit for the year'], required: false },
  { key: 'depreciation', aliases: ['depreciation and amortization', 'd&a', 'depreciation', 'depreciation & amortization'], required: false },
  { key: 'changesInWorkingCapital', aliases: ['changes in working capital', 'change in working capital', 'working capital changes'], required: false },
  { key: 'operatingCashFlow', aliases: ['net cash from operating activities', 'operating cash flow', 'cfo', 'cash from operations', 'net cash provided by operating activities'], required: true },
  { key: 'capitalExpenditures', aliases: ['capital expenditures', 'capex', 'purchases of property and equipment', 'capital expenditure', 'purchase of property plant and equipment', 'additions to property and equipment'], required: true },
  { key: 'acquisitions', aliases: ['acquisitions', 'business acquisitions', 'acquisition of businesses'], required: false },
  { key: 'investingCashFlow', aliases: ['net cash from investing activities', 'investing cash flow', 'cfi', 'cash from investing', 'net cash used in investing activities'], required: false },
  { key: 'dividendsPaid', aliases: ['dividends paid', 'cash dividends paid', 'dividends'], required: false },
  { key: 'stockRepurchases', aliases: ['stock repurchases', 'share repurchases', 'repurchase of common stock', 'buyback'], required: false },
  { key: 'debtIssuance', aliases: ['debt issuance', 'proceeds from debt', 'borrowings', 'issuance of debt'], required: false },
  { key: 'financingCashFlow', aliases: ['net cash from financing activities', 'financing cash flow', 'cff', 'cash from financing', 'net cash used in financing activities'], required: false },
  { key: 'netChangeInCash', aliases: ['net change in cash', 'change in cash', 'increase decrease in cash'], required: false },
];

function normalizeLineItem(item: string): string {
  return item
    .toLowerCase()
    .replace(/[,.\-()]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function findMatchingKey(lineItem: string, mappings: LineItemMapping[]): string | null {
  const normalized = normalizeLineItem(lineItem);
  
  for (const mapping of mappings) {
    for (const alias of mapping.aliases) {
      if (normalized === normalizeLineItem(alias)) {
        return mapping.key;
      }
    }
  }
  
  // Partial match fallback
  for (const mapping of mappings) {
    for (const alias of mapping.aliases) {
      const normalizedAlias = normalizeLineItem(alias);
      if (normalized.includes(normalizedAlias) || normalizedAlias.includes(normalized)) {
        return mapping.key;
      }
    }
  }
  
  return null;
}

function parseValue(value: string | number | undefined): number {
  if (value === undefined || value === null || value === '') return 0;
  if (typeof value === 'number') return value;
  
  // Remove currency symbols, commas, spaces
  const cleaned = value.toString()
    .replace(/[$€£¥,\s]/g, '')
    .replace(/\(([^)]+)\)/g, '-$1') // Convert (123) to -123
    .trim();
  
  if (cleaned === '' || cleaned === '-') return 0;
  
  const parsed = parseFloat(cleaned);
  return isNaN(parsed) ? 0 : parsed;
}

function detectFormat(rows: string[][]): 'wide' | 'long' {
  if (rows.length < 2) return 'wide';
  
  const headers = rows[0].map(h => h?.toLowerCase() || '');
  
  // Long format typically has columns like: Line Item, Year, Value
  if (headers.includes('year') || headers.includes('period')) {
    if (headers.includes('value') || headers.includes('amount')) {
      return 'long';
    }
  }
  
  // Check if columns after first look like years
  const potentialYears = headers.slice(1);
  const yearPattern = /^(fy\s*)?(20\d{2}|19\d{2}|\d{2})$/i;
  const yearMatches = potentialYears.filter(h => yearPattern.test(h.trim())).length;
  
  if (yearMatches >= potentialYears.length * 0.5) {
    return 'wide';
  }
  
  return 'wide'; // Default to wide
}

function parseWideFormat(rows: string[][], mappings: LineItemMapping[]): StatementData {
  const headers = rows[0];
  const years = headers.slice(1).map(h => {
    const match = h.match(/(20\d{2}|19\d{2})/);
    return match ? match[1] : h;
  });
  
  const items: { [key: string]: number[] } = {};
  const raw: { [key: string]: number[] } = {};
  
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[0]) continue;
    
    const lineItem = row[0].toString().trim();
    if (!lineItem) continue;
    
    const values = row.slice(1).map(parseValue);
    raw[lineItem] = values;
    
    const key = findMatchingKey(lineItem, mappings);
    if (key) {
      items[key] = values;
    }
  }
  
  return { years, items, raw };
}

function parseLongFormat(rows: string[][], mappings: LineItemMapping[]): StatementData {
  const headers = rows[0].map(h => h?.toLowerCase() || '');
  
  const lineItemCol = headers.findIndex(h => h.includes('line') || h.includes('item') || h.includes('account'));
  const yearCol = headers.findIndex(h => h.includes('year') || h.includes('period') || h.includes('date'));
  const valueCol = headers.findIndex(h => h.includes('value') || h.includes('amount') || h.includes('balance'));
  
  if (lineItemCol === -1 || yearCol === -1 || valueCol === -1) {
    // Fall back to assuming columns 0, 1, 2
    return parseLongFormatSimple(rows, mappings);
  }
  
  const dataMap: { [lineItem: string]: { [year: string]: number } } = {};
  const yearsSet = new Set<string>();
  
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || !row[lineItemCol]) continue;
    
    const lineItem = row[lineItemCol].toString().trim();
    const year = row[yearCol]?.toString().trim() || '';
    const value = parseValue(row[valueCol]);
    
    if (!lineItem || !year) continue;
    
    const yearMatch = year.match(/(20\d{2}|19\d{2})/);
    const normalizedYear = yearMatch ? yearMatch[1] : year;
    
    yearsSet.add(normalizedYear);
    
    if (!dataMap[lineItem]) {
      dataMap[lineItem] = {};
    }
    dataMap[lineItem][normalizedYear] = value;
  }
  
  const years = Array.from(yearsSet).sort().reverse();
  const items: { [key: string]: number[] } = {};
  const raw: { [key: string]: number[] } = {};
  
  for (const [lineItem, yearData] of Object.entries(dataMap)) {
    const values = years.map(y => yearData[y] || 0);
    raw[lineItem] = values;
    
    const key = findMatchingKey(lineItem, mappings);
    if (key) {
      items[key] = values;
    }
  }
  
  return { years, items, raw };
}

function parseLongFormatSimple(rows: string[][], mappings: LineItemMapping[]): StatementData {
  const dataMap: { [lineItem: string]: { [year: string]: number } } = {};
  const yearsSet = new Set<string>();
  
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row || row.length < 3) continue;
    
    const lineItem = row[0]?.toString().trim() || '';
    const year = row[1]?.toString().trim() || '';
    const value = parseValue(row[2]);
    
    if (!lineItem || !year) continue;
    
    const yearMatch = year.match(/(20\d{2}|19\d{2})/);
    const normalizedYear = yearMatch ? yearMatch[1] : year;
    
    yearsSet.add(normalizedYear);
    
    if (!dataMap[lineItem]) {
      dataMap[lineItem] = {};
    }
    dataMap[lineItem][normalizedYear] = value;
  }
  
  const years = Array.from(yearsSet).sort().reverse();
  const items: { [key: string]: number[] } = {};
  const raw: { [key: string]: number[] } = {};
  
  for (const [lineItem, yearData] of Object.entries(dataMap)) {
    const values = years.map(y => yearData[y] || 0);
    raw[lineItem] = values;
    
    const key = findMatchingKey(lineItem, mappings);
    if (key) {
      items[key] = values;
    }
  }
  
  return { years, items, raw };
}

function detectStatementType(items: { [key: string]: number[] }): 'income' | 'balance' | 'cashflow' | null {
  const incomeKeys = ['revenue', 'netIncome', 'operatingIncome', 'grossProfit'];
  const balanceKeys = ['totalAssets', 'totalLiabilities', 'totalEquity', 'totalCurrentAssets'];
  const cashFlowKeys = ['operatingCashFlow', 'capitalExpenditures', 'investingCashFlow', 'financingCashFlow'];
  
  const incomeMatches = incomeKeys.filter(k => items[k]?.some(v => v !== 0)).length;
  const balanceMatches = balanceKeys.filter(k => items[k]?.some(v => v !== 0)).length;
  const cashFlowMatches = cashFlowKeys.filter(k => items[k]?.some(v => v !== 0)).length;
  
  if (balanceMatches >= 2) return 'balance';
  if (cashFlowMatches >= 2) return 'cashflow';
  if (incomeMatches >= 2) return 'income';
  
  return null;
}

function validateStatement(data: StatementData, type: 'income' | 'balance' | 'cashflow', mappings: LineItemMapping[]): string[] {
  const errors: string[] = [];
  
  const requiredItems = mappings.filter(m => m.required);
  
  for (const item of requiredItems) {
    if (!data.items[item.key] || data.items[item.key].every(v => v === 0)) {
      errors.push(`Missing required line item: ${item.aliases[0]} (looked for: ${item.aliases.slice(0, 3).join(', ')}...)`);
    }
  }
  
  return errors;
}

export function parseCSV(fileContent: string, expectedType?: 'income' | 'balance' | 'cashflow'): ParsedFile {
  const errors: string[] = [];
  const warnings: string[] = [];
  
  const result = Papa.parse<string[]>(fileContent, {
    skipEmptyLines: true,
    header: false,
  });
  
  if (result.errors.length > 0) {
    errors.push(...result.errors.map(e => `Parse error: ${e.message}`));
  }
  
  const rows = result.data;
  
  if (rows.length < 2) {
    errors.push('File must contain at least a header row and one data row');
    return { type: expectedType || 'income', data: { years: [], items: {}, raw: {} }, errors, warnings };
  }
  
  const format = detectFormat(rows);
  
  // Try all mappings to detect type
  let incomeData = format === 'wide' 
    ? parseWideFormat(rows, incomeStatementMappings)
    : parseLongFormat(rows, incomeStatementMappings);
    
  let balanceData = format === 'wide'
    ? parseWideFormat(rows, balanceSheetMappings)
    : parseLongFormat(rows, balanceSheetMappings);
    
  let cashFlowData = format === 'wide'
    ? parseWideFormat(rows, cashFlowMappings)
    : parseLongFormat(rows, cashFlowMappings);
  
  // Auto-detect type if not specified
  let type = expectedType;
  if (!type) {
    const detectedType = detectStatementType({
      ...incomeData.items,
      ...balanceData.items,
      ...cashFlowData.items,
    });
    
    if (detectedType) {
      type = detectedType;
      warnings.push(`Auto-detected statement type: ${type}`);
    } else {
      type = 'income';
      warnings.push('Could not auto-detect statement type, defaulting to Income Statement');
    }
  }
  
  let data: StatementData;
  let mappings: LineItemMapping[];
  
  switch (type) {
    case 'income':
      data = incomeData;
      mappings = incomeStatementMappings;
      break;
    case 'balance':
      data = balanceData;
      mappings = balanceSheetMappings;
      break;
    case 'cashflow':
      data = cashFlowData;
      mappings = cashFlowMappings;
      break;
  }
  
  // Validate required fields
  const validationErrors = validateStatement(data, type, mappings);
  errors.push(...validationErrors);
  
  // Calculate derived fields
  if (type === 'income') {
    // Calculate gross profit if not present
    if (!data.items.grossProfit && data.items.revenue && data.items.costOfRevenue) {
      data.items.grossProfit = data.items.revenue.map((r, i) => r - (data.items.costOfRevenue?.[i] || 0));
    }
    
    // Calculate EBITDA if we have the components
    if (!data.items.ebitda && data.items.operatingIncome && data.items.depreciation) {
      data.items.ebitda = data.items.operatingIncome.map((op, i) => op + (data.items.depreciation?.[i] || 0));
    }
  }
  
  return { type, data, errors, warnings };
}

export function getMappingsForType(type: 'income' | 'balance' | 'cashflow'): LineItemMapping[] {
  switch (type) {
    case 'income': return incomeStatementMappings;
    case 'balance': return balanceSheetMappings;
    case 'cashflow': return cashFlowMappings;
  }
}
