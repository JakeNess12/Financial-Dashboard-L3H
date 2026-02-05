import React, { useMemo, useState } from 'react';
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertTriangle, Building2, CheckCircle, ChevronDown, ChevronRight, DollarSign, FileText, LayoutGrid, MinusCircle, Scale, Calculator, Shield, TrendingUp } from 'lucide-react';

type CompanyTicker = 'LHX' | 'NOC' | 'RTX';

type IncomeStatement = {
  years: string[];
  revenue: number[];
  costOfSales: number[];
  grossProfit: number[];
  rd: number[];
  sga: number[];
  otherOp: number[];
  operatingIncome: number[];
  interestAndOther: number[];
  pretaxIncome: number[];
  taxExpense: number[];
  netIncome: number[];
  /** For display: operatingExpenses = rd + sga + otherOp; or use standalone if provided */
  operatingExpenses?: number[];
  interestOther?: number[];
  ebt?: number[];
};

type BalanceSheetBase = {
  years: string[];
  totalCurrentAssets: number[];
  totalAssets: number[];
  totalCurrentLiabilities: number[];
  totalLiabilities: number[];
  totalEquity: number[];
  cash: number[];
  goodwill: number[];
  intangibles: number[];
  longTermDebt: number[];
};

type BalanceSheetLHXRTX = BalanceSheetBase & {
  receivables: number[];
  contractAssets: number[];
  inventory: number[];
  ppe: number[];
  shortTermDebt?: number[];
  currentDebtPortion?: number[];
  accountsPayable: number[];
};

type BalanceSheetNOC = BalanceSheetBase & {
  receivables: number[];
  unbilledReceivables: number[];
  inventory: number[];
  ppe: number[];
  accountsPayable: number[];
};

type Company = {
  ticker: CompanyTicker;
  name: string;
  color: string;
  incomeStatement: IncomeStatement;
  balanceSheet: BalanceSheetLHXRTX | BalanceSheetNOC;
};

const companies: Record<CompanyTicker, Company> = {
  LHX: {
    ticker: 'LHX',
    name: 'L3Harris Technologies',
    color: '#3b82f6',
    incomeStatement: {
      years: ['2024', '2023', '2022'],
      revenue: [21325, 19419, 17062],
      costOfSales: [15801, 14306, 12135],
      grossProfit: [5524, 5113, 4927],
      rd: [1050, 980, 900],
      sga: [1912, 2080, 1900],
      otherOp: [644, 627, 1000],
      operatingIncome: [1918, 1426, 1127],
      interestAndOther: [-321, -205, 146],
      pretaxIncome: [1597, 1221, 1273],
      taxExpense: [85, 23, 212],
      netIncome: [1512, 1198, 1061],
      operatingExpenses: [3606, 3687, 3800],
      interestOther: [-321, -205, 146],
      ebt: [1597, 1221, 1273],
    },
    balanceSheet: {
      years: ['2024', '2023'],
      cash: [615, 560],
      receivables: [1072, 1230],
      contractAssets: [3230, 3196],
      inventory: [1330, 1472],
      totalCurrentAssets: [8218, 8055],
      ppe: [2806, 2862],
      goodwill: [20325, 19979],
      intangibles: [7639, 8540],
      totalAssets: [42001, 41687],
      shortTermDebt: [515, 1602],
      currentDebtPortion: [640, 363],
      accountsPayable: [2005, 2106],
      totalCurrentLiabilities: [7633, 8004],
      longTermDebt: [11081, 11160],
      totalLiabilities: [22422, 22858],
      totalEquity: [19579, 18829],
    },
  },
  NOC: {
    ticker: 'NOC',
    name: 'Northrop Grumman',
    color: '#10b981',
    incomeStatement: {
      years: ['2024', '2023', '2022'],
      revenue: [41033, 39290, 36602],
      costOfSales: [32671, 32739, 29128],
      grossProfit: [8362, 6551, 7474],
      rd: [0, 0, 0],
      sga: [3992, 4014, 3873],
      otherOp: [0, 0, 0],
      operatingIncome: [4370, 2537, 3601],
      interestAndOther: [646, -191, 2235],
      pretaxIncome: [5016, 2346, 5836],
      taxExpense: [842, 290, 940],
      netIncome: [4174, 2056, 4896],
      operatingExpenses: [3992, 4014, 3873],
      interestOther: [646, -191, 2235],
      ebt: [5016, 2346, 5836],
    },
    balanceSheet: {
      years: ['2024', '2023'],
      cash: [4353, 3109],
      receivables: [1272, 1454],
      unbilledReceivables: [5908, 5693],
      inventory: [1455, 1109],
      totalCurrentAssets: [14274, 13706],
      ppe: [10536, 9653],
      goodwill: [17512, 17517],
      intangibles: [254, 305],
      totalAssets: [49359, 46544],
      accountsPayable: [2599, 2110],
      totalCurrentLiabilities: [14128, 11942],
      longTermDebt: [14692, 13786],
      totalLiabilities: [34069, 31749],
      totalEquity: [15290, 14795],
    },
  },
  RTX: {
    ticker: 'RTX',
    name: 'RTX Corporation',
    color: '#8b5cf6',
    incomeStatement: {
      years: ['2024', '2023', '2022'],
      revenue: [80738, 68920, 67074],
      costOfSales: [65460, 56745, 53286],
      grossProfit: [15278, 12175, 13788],
      rd: [0, 0, 0],
      sga: [8740, 8614, 8284],
      otherOp: [0, 0, 0],
      operatingIncome: [6538, 3561, 5504],
      interestAndOther: [-344, 275, 613],
      pretaxIncome: [6194, 3836, 6117],
      taxExpense: [1181, 456, 790],
      netIncome: [4774, 3195, 5197],
      operatingExpenses: [8740, 8614, 8284],
      interestOther: [-344, 275, 613],
      ebt: [6194, 3836, 6117],
    },
    balanceSheet: {
      years: ['2024', '2023'],
      cash: [5578, 6587],
      receivables: [10976, 10838],
      contractAssets: [14570, 12139],
      inventory: [12768, 11777],
      totalCurrentAssets: [51133, 48417],
      ppe: [16089, 15748],
      goodwill: [52789, 53699],
      intangibles: [33443, 35399],
      totalAssets: [162861, 161869],
      shortTermDebt: [183, 189],
      currentDebtPortion: [2352, 1283],
      accountsPayable: [12897, 10698],
      totalCurrentLiabilities: [51499, 46761],
      longTermDebt: [38726, 42355],
      totalLiabilities: [100903, 100424],
      totalEquity: [61923, 61410],
    },
  },
};

const BALANCE_SHEET_AS_REPORTED: Record<CompanyTicker, Record<string, string>> = {
  LHX: { cash: 'Cash and cash equivalents', receivables: 'Receivables, net', contractAssets: 'Contract assets', inventory: 'Inventories, net', totalCurrentAssets: 'Total current assets', ppe: 'Property, plant and equipment, net', goodwill: 'Goodwill', intangibles: 'Intangible assets, net', totalAssets: 'Total assets', shortTermDebt: 'Short-term debt', currentDebtPortion: 'Current portion of long-term debt, net', accountsPayable: 'Accounts payable', totalCurrentLiabilities: 'Total current liabilities', longTermDebt: 'Long-term debt, net', totalLiabilities: 'Total liabilities', totalEquity: 'Total equity' },
  NOC: { cash: 'Cash and cash equivalents', receivables: 'Accounts receivable, net', unbilledReceivables: 'Unbilled receivables, net', inventory: 'Inventoried costs, net', totalCurrentAssets: 'Total current assets', ppe: 'Property, plant and equipment, net', goodwill: 'Goodwill', intangibles: 'Intangible assets, net', totalAssets: 'Total assets', accountsPayable: 'Trade accounts payable', totalCurrentLiabilities: 'Total current liabilities', longTermDebt: 'Long-term debt, net of current portion', totalLiabilities: 'Total liabilities', totalEquity: 'Total shareholders\' equity' },
  RTX: { cash: 'Cash and cash equivalents', receivables: 'Accounts receivable, net', contractAssets: 'Contract assets', inventory: 'Inventory, net', totalCurrentAssets: 'Total Current Assets', ppe: 'Fixed assets, net', goodwill: 'Goodwill', intangibles: 'Intangible assets, net', totalAssets: 'Total assets', shortTermDebt: 'Short-term borrowings', currentDebtPortion: 'Long-term debt currently due', accountsPayable: 'Accounts payable', totalCurrentLiabilities: 'Total current liabilities', longTermDebt: 'Long-term debt', totalLiabilities: 'Total liabilities', totalEquity: 'Total equity' },
};

type AsReportedLine = { label: string; values: number[]; isTotal?: boolean };
type AsReportedSection = { section: string; lines: AsReportedLine[] };

const AS_REPORTED_BALANCE_SHEET: Record<CompanyTicker, { years: string[]; sections: AsReportedSection[] }> = {
  LHX: {
    years: ['2024', '2023'],
    sections: [
      { section: 'Current assets', lines: [{ label: 'Cash and cash equivalents', values: [615, 560] }, { label: 'Receivables, net', values: [1072, 1230] }, { label: 'Contract assets', values: [3230, 3196] }, { label: 'Inventories, net', values: [1330, 1472] }, { label: 'Income taxes receivable', values: [379, 61] }, { label: 'Other current assets', values: [461, 430] }, { label: 'Assets of business held for sale', values: [1131, 1106] }, { label: 'Total current assets', values: [8218, 8055], isTotal: true }] },
      { section: 'Non-current assets', lines: [{ label: 'Property, plant and equipment, net', values: [2806, 2862] }, { label: 'Goodwill', values: [20325, 19979] }, { label: 'Intangible assets, net', values: [7639, 8540] }, { label: 'Deferred income taxes', values: [120, 91] }, { label: 'Other non-current assets', values: [2893, 2160] }, { label: 'Total assets', values: [42001, 41687], isTotal: true }] },
      { section: 'Current liabilities', lines: [{ label: 'Short-term debt', values: [515, 1602] }, { label: 'Current portion of long-term debt, net', values: [640, 363] }, { label: 'Accounts payable', values: [2005, 2106] }, { label: 'Contract liabilities', values: [2142, 1900] }, { label: 'Compensation and benefits', values: [419, 544] }, { label: 'Other current liabilities', values: [1648, 1129] }, { label: 'Total current liabilities', values: [7633, 8004], isTotal: true }] },
      { section: 'Non-current liabilities', lines: [{ label: 'Long-term debt, net', values: [11081, 11160] }, { label: 'Deferred income taxes', values: [942, 815] }, { label: 'Other long-term liabilities', values: [2766, 2879] }, { label: 'Total liabilities', values: [22422, 22858], isTotal: true }] },
      { section: 'Equity', lines: [{ label: 'Preferred stock', values: [0, 0] }, { label: 'Common stock', values: [190, 190] }, { label: 'Paid-in capital', values: [15558, 15553] }, { label: 'Retained earnings', values: [3739, 3220] }, { label: 'Accumulated other comprehensive income (loss)', values: [27, -198] }, { label: 'Total shareholders\' equity', values: [19514, 18765], isTotal: true }, { label: 'Noncontrolling interests', values: [65, 64] }, { label: 'Total equity', values: [19579, 18829], isTotal: true }] },
      { section: '', lines: [{ label: 'Total liabilities and equity', values: [42001, 41687], isTotal: true }] },
    ],
  },
  NOC: {
    years: ['2024', '2023'],
    sections: [
      { section: 'Current assets', lines: [{ label: 'Cash and cash equivalents', values: [4353, 3109] }, { label: 'Accounts receivable, net', values: [1272, 1454] }, { label: 'Unbilled receivables, net', values: [5908, 5693] }, { label: 'Inventoried costs, net', values: [1455, 1109] }, { label: 'Prepaid expenses and other current assets', values: [1286, 2341] }, { label: 'Total current assets', values: [14274, 13706], isTotal: true }] },
      { section: 'Non-current assets', lines: [{ label: 'Property, plant and equipment, net', values: [10536, 9653] }, { label: 'Operating lease right-of-use assets', values: [1770, 1818] }, { label: 'Goodwill', values: [17512, 17517] }, { label: 'Intangible assets, net', values: [254, 305] }, { label: 'Deferred tax assets', values: [1599, 1020] }, { label: 'Other non-current assets', values: [1230, 1194] }, { label: 'Total assets', values: [49359, 46544], isTotal: true }] },
      { section: 'Current liabilities', lines: [{ label: 'Trade accounts payable', values: [2599, 2110] }, { label: 'Accrued employee compensation', values: [2271, 2251] }, { label: 'Advance payments and billings in excess of costs incurred', values: [4070, 4193] }, { label: 'Other current liabilities', values: [5188, 3388] }, { label: 'Total current liabilities', values: [14128, 11942], isTotal: true }] },
      { section: 'Non-current liabilities', lines: [{ label: 'Long-term debt, net of current portion', values: [14692, 13786] }, { label: 'Pension and other postretirement benefit plan liabilities', values: [1120, 1290] }, { label: 'Operating lease liabilities', values: [1798, 1892] }, { label: 'Other non-current liabilities', values: [2331, 2839] }, { label: 'Total liabilities', values: [34069, 31749], isTotal: true }] },
      { section: 'Equity', lines: [{ label: 'Preferred stock', values: [0, 0] }, { label: 'Common stock', values: [145, 150] }, { label: 'Retained earnings', values: [15297, 14773] }, { label: 'Accumulated other comprehensive loss', values: [-152, -128] }, { label: 'Total shareholders\' equity', values: [15290, 14795], isTotal: true }] },
      { section: '', lines: [{ label: 'Total liabilities and equity', values: [49359, 46544], isTotal: true }] },
    ],
  },
  RTX: {
    years: ['2024', '2023'],
    sections: [
      { section: 'Current assets', lines: [{ label: 'Cash and cash equivalents', values: [5578, 6587] }, { label: 'Accounts receivable, net', values: [10976, 10838] }, { label: 'Contract assets', values: [14570, 12139] }, { label: 'Inventory, net', values: [12768, 11777] }, { label: 'Other assets, current', values: [7241, 7076] }, { label: 'Total Current Assets', values: [51133, 48417], isTotal: true }] },
      { section: 'Non-current assets', lines: [{ label: 'Customer financing assets', values: [2246, 2392] }, { label: 'Fixed assets, net', values: [16089, 15748] }, { label: 'Goodwill', values: [52789, 53699] }, { label: 'Intangible assets, net', values: [33443, 35399] }, { label: 'Other assets', values: [5297, 4576] }, { label: 'Total assets', values: [162861, 161869], isTotal: true }] },
      { section: 'Current liabilities', lines: [{ label: 'Short-term borrowings', values: [183, 189] }, { label: 'Accounts payable', values: [12897, 10698] }, { label: 'Accrued employee compensation', values: [2620, 2491] }, { label: 'Contract liabilities', values: [18616, 17183] }, { label: 'Long-term debt currently due', values: [2352, 1283] }, { label: 'Total current liabilities', values: [51499, 46761], isTotal: true }] },
      { section: 'Non-current liabilities', lines: [{ label: 'Long-term debt', values: [38726, 42355] }, { label: 'Operating lease liabilities, non-current', values: [1632, 1412] }, { label: 'Future pension and postretirement benefit obligations', values: [2104, 2385] }, { label: 'Other long-term liabilities', values: [6942, 7511] }, { label: 'Total liabilities', values: [100903, 100424], isTotal: true }] },
      { section: 'Equity', lines: [{ label: 'Preferred stock', values: [0, 0] }, { label: 'Common stock', values: [37434, 37055] }, { label: 'Treasury stock', values: [-27112, -26977] }, { label: 'Retained earnings', values: [53589, 52154] }, { label: 'Accumulated other comprehensive loss', values: [-3755, -2419] }, { label: 'Total shareowners\' equity', values: [60156, 59798], isTotal: true }, { label: 'Noncontrolling interest', values: [1767, 1612] }, { label: 'Total equity', values: [61923, 61410], isTotal: true }] },
      { section: '', lines: [{ label: 'Total liabilities and equity', values: [162861, 161869], isTotal: true }] },
    ],
  },
};

type SegmentFullData = {
  years: string[];
  segmentDescriptions: { name: string; description: string }[];
  operating: { name: string; revenue: number[]; operatingIncome: number[] }[];
  geographic: { revenue: { label: string; values: number[] }[]; longLivedAssets: { label: string; values: number[] }[] };
  capexDa: { capexBySegment: { name: string; values: number[] }[]; capexTotal: number[]; daTotal: number[]; daBySegment?: { name: string; values: number[] }[]; longLivedAssetsTotal?: number[] };
  segmentAssets: { name: string; values: number[] }[] | null;
};

/** Segment abbreviation → full name for display on Segments tab. */
const SEGMENT_ABBREVIATIONS: Record<CompanyTicker, { abbr: string; full: string }[] | null> = {
  LHX: [
    { abbr: 'SAS', full: 'Space & Airborne Systems' },
    { abbr: 'IMS', full: 'Integrated Mission Systems' },
    { abbr: 'CS', full: 'Communication Systems' },
    { abbr: 'AR', full: 'Aerojet Rocketdyne' },
  ],
  NOC: [
    { abbr: 'Aeronautics', full: 'Aeronautics Systems' },
    { abbr: 'Defense', full: 'Defense Systems' },
  ],
  RTX: null, // full names used
};

const SEGMENTS_FULL: Record<CompanyTicker, SegmentFullData> = {
  LHX: {
    years: ['2024', '2023', '2022'],
    segmentDescriptions: [
      { name: 'SAS', description: 'Space payloads/sensors/full-mission solutions; classified intel & cyber; airborne combat systems; mission networks (ATM).' },
      { name: 'IMS', description: 'ISR; passive sensing/targeting; electronic attack; autonomy; power/comms; networks; sensors; aviation products; pilot training.' },
      { name: 'CS', description: 'Tactical radios; SATCOM; integrated vision systems; avionics; public safety & professional communications.' },
      { name: 'AR (Aerojet Rocketdyne)', description: 'Propulsion and power systems for defense, space, and civil/commercial uses.' },
    ],
    operating: [
      { name: 'SAS', revenue: [6869, 6856, 6647], operatingIncome: [812, 756, 665] },
      { name: 'IMS', revenue: [6842, 6630, 6277], operatingIncome: [838, 459, 494] },
      { name: 'CS', revenue: [5459, 5070, 5250], operatingIncome: [1324, 1229, 667] },
      { name: 'AR', revenue: [2347, 1052, 0], operatingIncome: [294, 122, 0] },
    ],
    geographic: { revenue: [{ label: 'U.S. operations', values: [19614, 18799, 17504] }, { label: 'International operations', values: [1711, 1601, 1429] }], longLivedAssets: [{ label: 'U.S. operations', values: [1396, 1431, 1433] }, { label: 'International operations', values: [67, 53, 54] }] },
    capexDa: { capexBySegment: [{ name: 'SAS', values: [140, 170, 111] }, { name: 'IMS', values: [118, 130, 69] }, { name: 'CS', values: [50, 62, 24] }, { name: 'AR', values: [49, 30, 8] }, { name: 'Corporate', values: [51, 57, 40] }], capexTotal: [408, 449, 252], daTotal: [1071, 1050, 1005] },
    segmentAssets: [{ name: 'SAS', values: [12409, 12451] }, { name: 'IMS', values: [11218, 11069] }, { name: 'CS', values: [13845, 13824] }, { name: 'AR', values: [15772, 1606] }, { name: 'Total segment assets', values: [53327, 39003] }, { name: 'Unallocated corporate assets', values: [15289, 13204] }, { name: 'Total assets (consolidated)', values: [68616, 52207] }],
  },
  NOC: {
    years: ['2024', '2023', '2022'],
    segmentDescriptions: [
      { name: 'Aeronautics Systems', description: 'Military aircraft systems and related mission solutions.' },
      { name: 'Defense Systems', description: 'Strategic deterrent, tactical weapons, missile defense, sustainment/training.' },
      { name: 'Mission Systems', description: 'C4ISR, sensors, EW, cyber, microelectronics, navigation, maritime systems.' },
      { name: 'Space Systems', description: 'Satellites/spacecraft, ground systems, missile defense/interceptors, launch systems.' },
    ],
    operating: [
      { name: 'Aeronautics', revenue: [12030, 10786, 10531], operatingIncome: [1182, -473, 1116] },
      { name: 'Defense', revenue: [8560, 8289, 7629], operatingIncome: [866, 829, 781] },
      { name: 'Mission Systems', revenue: [11399, 10895, 10396], operatingIncome: [1598, 1609, 1618] },
      { name: 'Space Systems', revenue: [11731, 11873, 10570], operatingIncome: [1254, 1130, 1078] },
    ],
    geographic: { revenue: [{ label: 'United States', values: [36033, 34729, 32328] }, { label: 'Asia / Pacific', values: [1552, 1457, 1319] }, { label: 'Europe', values: [2837, 2448, 2450] }, { label: 'Other', values: [611, 656, 505] }], longLivedAssets: [] },
    capexDa: { capexBySegment: [{ name: 'Aeronautics', values: [596, 558, 454] }, { name: 'Defense', values: [235, 261, 235] }, { name: 'Mission Systems', values: [381, 413, 312] }, { name: 'Space Systems', values: [340, 335, 259] }, { name: 'Corporate', values: [215, 208, 175] }], capexTotal: [1767, 1775, 1435], daTotal: [1370, 1338, 1342], daBySegment: [{ name: 'Aeronautics', values: [375, 358, 322] }, { name: 'Defense', values: [174, 175, 174] }, { name: 'Mission Systems', values: [250, 247, 242] }, { name: 'Space Systems', values: [290, 302, 323] }, { name: 'Corporate', values: [281, 256, 281] }] },
    segmentAssets: null,
  },
  RTX: {
    years: ['2024', '2023', '2022'],
    segmentDescriptions: [
      { name: 'Collins Aerospace', description: 'Aerospace/defense systems + aftermarket services/support.' },
      { name: 'Pratt & Whitney', description: 'Aircraft engines and engine services/support.' },
      { name: 'Raytheon', description: 'Defense products and services across integrated air & missile defense, missiles, and other advanced capabilities.' },
    ],
    operating: [
      { name: 'Collins Aerospace', revenue: [27784, 26253, 23052], operatingIncome: [3440, 3825, 2816] },
      { name: 'Pratt & Whitney', revenue: [18283, 18296, 20530], operatingIncome: [-565, -1455, 1075] },
      { name: 'Raytheon', revenue: [26817, 26350, 25176], operatingIncome: [2500, 2379, 2448] },
    ],
    geographic: { revenue: [{ label: 'U.S. origin', values: [40329, 39032, 35906] }, { label: 'Other countries', values: [30492, 28640, 27355] }], longLivedAssets: [{ label: 'U.S.', values: [18440, 18417, 17380] }, { label: 'Other countries', values: [1695, 1222, 1095] }] },
    capexDa: { capexBySegment: [{ name: 'Collins Aerospace', values: [1098, 994, 932] }, { name: 'Pratt & Whitney', values: [1398, 1143, 874] }, { name: 'Raytheon', values: [1386, 1120, 947] }], capexTotal: [3882, 3257, 2753], daTotal: [4364, 4211, 4108], longLivedAssetsTotal: [20135, 19639, 18475] },
    segmentAssets: [{ name: 'Collins Aerospace', values: [42731, 43985] }, { name: 'Pratt & Whitney', values: [30473, 32658] }, { name: 'Raytheon', values: [29726, 30714] }, { name: 'Total segment assets', values: [102930, 107357] }, { name: 'Eliminations & other', values: [23200, 22033] }, { name: 'Corporate', values: [36731, 32479] }, { name: 'Total assets (RTX)', values: [162861, 161869] }],
  },
};

function getStandardizedRollupItems(company: CompanyTicker, key: string): string[] {
  const single = BALANCE_SHEET_AS_REPORTED[company][key];
  if (single) return [single];
  const data = AS_REPORTED_BALANCE_SHEET[company];
  if (!data) return [];
  const sections = data.sections;
  const nonTotalLines = (sec: AsReportedSection) => sec.lines.filter((l) => !l.isTotal).map((l) => l.label);
  const findSection = (name: string) => sections.find((s) => s.section === name);
  switch (key) {
    case 'totalCurrentAssets': return nonTotalLines(findSection('Current assets') ?? { section: '', lines: [] });
    case 'totalAssets': return [...nonTotalLines(findSection('Current assets') ?? { section: '', lines: [] }), ...nonTotalLines(findSection('Non-current assets') ?? { section: '', lines: [] })];
    case 'totalCurrentLiabilities': return nonTotalLines(findSection('Current liabilities') ?? { section: '', lines: [] });
    case 'totalLiabilities': return [...nonTotalLines(findSection('Current liabilities') ?? { section: '', lines: [] }), ...nonTotalLines(findSection('Non-current liabilities') ?? { section: '', lines: [] })];
    case 'totalEquity': return nonTotalLines(findSection('Equity') ?? { section: '', lines: [] });
    case 'totalLiabEquity': { const last = sections[sections.length - 1]; const line = last?.lines.find((l) => /total liabilities and equity/i.test(l.label)); return line ? [line.label] : []; }
    default: return [];
  }
}

type Polarity = 'higher_is_better' | 'lower_is_better';

// Single source of truth for row polarity (used by YoY highlighting and peer comparison)
const INCOME_ROW_POLARITY: Record<string, Polarity> = {
  revenue: 'higher_is_better',
  costOfSales: 'lower_is_better',
  grossProfit: 'higher_is_better',
  operatingExpenses: 'lower_is_better',
  operatingIncome: 'higher_is_better',
  interestOther: 'higher_is_better', // more positive = better; less negative = better
  interestAndOther: 'higher_is_better',
  ebt: 'higher_is_better',
  pretaxIncome: 'higher_is_better',
  taxExpense: 'lower_is_better',
  netIncome: 'higher_is_better',
};
const BALANCE_ROW_POLARITY: Record<string, Polarity> = {
  cash: 'higher_is_better',
  receivables: 'higher_is_better',
  contractAssets: 'higher_is_better',
  unbilledReceivables: 'higher_is_better',
  inventory: 'higher_is_better',
  totalCurrentAssets: 'higher_is_better',
  ppe: 'higher_is_better',
  goodwill: 'higher_is_better',
  intangibles: 'higher_is_better',
  totalAssets: 'higher_is_better',
  shortTermDebt: 'lower_is_better',
  currentDebtPortion: 'lower_is_better',
  accountsPayable: 'lower_is_better',
  totalCurrentLiabilities: 'lower_is_better',
  longTermDebt: 'lower_is_better',
  totalLiabilities: 'lower_is_better',
  totalEquity: 'higher_is_better',
  totalLiabEquity: 'higher_is_better',
};

// Explicit map for tricky labels (normalized: lowercase, no & or extra punctuation)
function buildLabelPolarityMap(): Record<string, Polarity> {
  const m: Record<string, Polarity> = {};
  const lower: [string, Polarity][] = [
    ['interest and other', 'higher_is_better'], ['other income (expense)', 'higher_is_better'], ['other income expense', 'higher_is_better'],
    ['income tax expense', 'lower_is_better'], ['tax expense', 'lower_is_better'],
    ['cost of sales', 'lower_is_better'], ['cogs', 'lower_is_better'], ['cost of revenue', 'lower_is_better'],
    ['operating expenses', 'lower_is_better'], ['sga', 'lower_is_better'], ['r&d', 'lower_is_better'], ['rd', 'lower_is_better'],
    ['revenue', 'higher_is_better'], ['net sales', 'higher_is_better'], ['total revenue', 'higher_is_better'],
    ['gross profit', 'higher_is_better'], ['operating income', 'higher_is_better'], ['ebit', 'higher_is_better'],
    ['earnings before tax', 'higher_is_better'], ['ebt', 'higher_is_better'], ['pretax income', 'higher_is_better'],
    ['net income', 'higher_is_better'],
    ['short-term debt', 'lower_is_better'], ['short term debt', 'lower_is_better'], ['long-term debt', 'lower_is_better'], ['long term debt', 'lower_is_better'],
    ['current portion of long-term debt', 'lower_is_better'], ['total current liabilities', 'lower_is_better'],
    ['total liabilities', 'lower_is_better'], ['total equity', 'higher_is_better'], ['total shareholders equity', 'higher_is_better'],
    ['total liabilities and equity', 'higher_is_better'], ['accounts payable', 'lower_is_better'],
    ['total assets', 'higher_is_better'], ['total current assets', 'higher_is_better'], ['cash and cash equivalents', 'higher_is_better'],
  ];
  lower.forEach(([k, p]) => { m[k] = p; });
  return m;
}
const LABEL_POLARITY = buildLabelPolarityMap();
const EXPENSE_LIKE_KEYWORDS = ['expense', 'cost', 'tax', 'interest', 'debt', 'liabilit'];
function normalizeLabel(s: string): string {
  return s.toLowerCase().replace(/&/g, ' and ').replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();
}
function getPolarity(key: string, label?: string, context?: 'income' | 'balance'): Polarity {
  const byKey = context === 'balance' ? BALANCE_ROW_POLARITY[key] : INCOME_ROW_POLARITY[key];
  if (byKey) return byKey;
  if (label) {
    const norm = normalizeLabel(label);
    const byLabel = LABEL_POLARITY[norm];
    if (byLabel) return byLabel;
    if (EXPENSE_LIKE_KEYWORDS.some((k) => norm.includes(k))) return 'lower_is_better';
  }
  return 'higher_is_better';
}
function getYoyChange(prior: number, current: number): number | null {
  if (prior === 0 || !Number.isFinite(prior) || !Number.isFinite(current)) return null;
  return (current - prior) / prior;
}
// Good/bad for styling: >+15% or <-15% with polarity. Arrow still shows raw direction.
function isYoyGood(prior: number, current: number, polarity: Polarity): boolean | null {
  const yoy = getYoyChange(prior, current);
  if (yoy == null) return null;
  if (yoy > 0.15) return polarity === 'higher_is_better';
  if (yoy < -0.15) return polarity === 'lower_is_better';
  return null; // small move: no good/bad accent
}
function isYoyBad(prior: number, current: number, polarity: Polarity): boolean | null {
  const yoy = getYoyChange(prior, current);
  if (yoy == null) return null;
  if (yoy > 0.15) return polarity === 'lower_is_better';
  if (yoy < -0.15) return polarity === 'higher_is_better';
  return null;
}

function formatCurrency(n: number, compact = false) { if (compact && Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(1)}B`; return `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}`; }
function formatPercent(p: number) { return `${(p * 100).toFixed(2)}%`; }
function formatRatio(r: number) { return r.toFixed(2); }
const COLORS = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#ef4444', '#06b6d4'];

// All ratios use latest year (index 0). Formulas: margins = line/revenue; ROA = NI/Assets; ROE = NI/Equity; current = CA/CL; D/E = TL/TE; D/A = TL/TA; turnover = revenue/TA; growth = (curr-prior)/prior.
const calculateRatios = (company: Company) => {
  const is = company.incomeStatement; const bs = company.balanceSheet;
  const rev = is.revenue[0]; const ni = is.netIncome[0]; const ta = bs.totalAssets[0]; const te = bs.totalEquity[0]; const tl = bs.totalLiabilities[0]; const ca = bs.totalCurrentAssets[0]; const cl = bs.totalCurrentLiabilities[0];
  return {
    grossMargin: rev ? is.grossProfit[0] / rev : 0,
    operatingMargin: rev ? is.operatingIncome[0] / rev : 0,
    netMargin: rev ? ni / rev : 0,
    roa: ta ? ni / ta : 0,
    roe: te ? ni / te : 0,
    currentRatio: cl ? ca / cl : 0,
    debtToEquity: te ? tl / te : 0,
    debtToAssets: ta ? tl / ta : 0,
    assetTurnover: ta ? rev / ta : 0,
    equityMultiplier: te ? ta / te : 0,
    revenueGrowth: is.revenue[1] ? (rev - is.revenue[1]) / is.revenue[1] : 0,
    netIncomeGrowth: is.netIncome[1] ? (ni - is.netIncome[1]) / is.netIncome[1] : 0,
  };
};

const SHARES_OUTSTANDING: Record<CompanyTicker, number> = { LHX: 189, NOC: 197, RTX: 1470 };

// --- DCF: Historical FCFF from financial statements (all figures $M) ---
type HistoricalFCFFYear = { year: string; revenue: number; ebit: number; taxRate: number; nopat: number; da: number; capex: number; nwc: number; deltaNwc: number; fcff: number };
type HistoricalMedians = { taxRate: number; daPct: number; capexPct: number; nwcPct: number };

function getNWCFromBalanceSheet(bs: BalanceSheetBase & { shortTermDebt?: number[]; currentDebtPortion?: number[] }, yearIndex: number): number {
  const ca = bs.totalCurrentAssets[yearIndex] ?? 0;
  const cash = bs.cash[yearIndex] ?? 0;
  const cl = bs.totalCurrentLiabilities[yearIndex] ?? 0;
  const stDebt = bs.shortTermDebt?.[yearIndex] ?? 0;
  const currentPortion = bs.currentDebtPortion?.[yearIndex] ?? 0;
  const oca = ca - cash;
  const ocl = cl - stDebt - currentPortion;
  return oca - ocl;
}

function getHistoricalFCFF(ticker: CompanyTicker): HistoricalFCFFYear[] {
  const company = companies[ticker];
  const is = company.incomeStatement;
  const bs = company.balanceSheet;
  const bsExt = bs as BalanceSheetBase & { shortTermDebt?: number[]; currentDebtPortion?: number[] };
  const seg = SEGMENTS_FULL[ticker];
  const years = is.years;
  const taxRates: number[] = [];
  for (let i = 0; i < years.length; i++) {
    const ebt = is.pretaxIncome?.[i] ?? is.ebt?.[i];
    const taxExp = is.taxExpense[i];
    if (ebt != null && ebt > 0 && taxExp != null) taxRates.push(Math.max(0.1, Math.min(0.3, taxExp / ebt)));
  }
  const medianTaxRate = taxRates.length > 0 ? taxRates.slice().sort((a, b) => a - b)[Math.floor(taxRates.length / 2)] : 0.21;
  const rev = (i: number) => is.revenue[i] ?? 0;
  const ebit = (i: number) => is.operatingIncome[i] ?? 0;
  const da = (i: number) => (seg?.capexDa?.daTotal?.[i] != null ? seg.capexDa.daTotal[i] : 0);
  const capex = (i: number) => (seg?.capexDa?.capexTotal?.[i] != null ? Math.abs(seg.capexDa.capexTotal[i]) : 0);
  const bsYearIndex = (yearLabel: string) => bs.years.indexOf(yearLabel);
  const nwcByIndex: (number | null)[] = [];
  for (let i = 0; i < years.length; i++) {
    const bi = bsYearIndex(years[i]);
    if (bi >= 0) {
      nwcByIndex.push(getNWCFromBalanceSheet(bsExt, bi));
    } else if (i + 1 < years.length && bsYearIndex(years[i + 1]) >= 0) {
      const nwcNext = getNWCFromBalanceSheet(bsExt, bsYearIndex(years[i + 1]));
      const revNext = rev(i + 1);
      nwcByIndex.push(revNext && rev(i) ? (nwcNext / revNext) * rev(i) : 0);
    } else {
      nwcByIndex.push(null);
    }
  }
  const result: HistoricalFCFFYear[] = [];
  for (let i = 0; i < years.length; i++) {
    const revenue = rev(i);
    const ebitVal = ebit(i);
    const nopat = revenue && ebitVal != null ? ebitVal * (1 - medianTaxRate) : 0;
    const daVal = da(i);
    const capexVal = capex(i);
    const nwc = nwcByIndex[i] ?? 0;
    const nwcNext = i + 1 < years.length ? nwcByIndex[i + 1] : null;
    const deltaNwc = nwcNext != null ? nwc - nwcNext : 0;
    const fcff = nopat + daVal - capexVal - deltaNwc;
    result.push({ year: years[i], revenue, ebit: ebitVal, taxRate: medianTaxRate, nopat, da: daVal, capex: capexVal, nwc, deltaNwc, fcff });
  }
  if (typeof process !== 'undefined' && process.env?.NODE_ENV === 'development' && ticker === 'LHX') {
    console.log('[DCF] Historical FCFF components', ticker, result.map((r) => ({ year: r.year, revenue: r.revenue, ebit: r.ebit, nopat: r.nopat, da: r.da, capex: r.capex, deltaNwc: r.deltaNwc, fcff: r.fcff })));
  }
  return result;
}

function getHistoricalMedians(ticker: CompanyTicker): HistoricalMedians {
  const hist = getHistoricalFCFF(ticker);
  const taxRates = hist.map((h) => h.taxRate);
  const taxRate = taxRates.length > 0 ? taxRates.slice().sort((a, b) => a - b)[Math.floor(taxRates.length / 2)] : 0.21;
  const daPcts = hist.filter((h) => h.revenue > 0).map((h) => h.da / h.revenue);
  const capexPcts = hist.filter((h) => h.revenue > 0).map((h) => h.capex / h.revenue);
  const nwcPcts = hist.filter((h) => h.revenue > 0).map((h) => h.nwc / h.revenue);
  const median = (arr: number[]) => (arr.length > 0 ? arr.slice().sort((a, b) => a - b)[Math.floor(arr.length / 2)] : 0);
  return {
    taxRate: Math.max(0.1, Math.min(0.3, taxRate)),
    daPct: median(daPcts) || 0.025,
    capexPct: median(capexPcts) || 0.03,
    nwcPct: median(nwcPcts) || 0.08,
  };
}

const tabs = [{ id: 'overview', label: 'Overview', icon: Building2 }, { id: 'porter', label: "Porter's 5", icon: Shield }, { id: 'income', label: 'Income', icon: TrendingUp }, { id: 'balance', label: 'Balance', icon: Scale }, { id: 'segments', label: 'Segments', icon: LayoutGrid }, { id: 'ratios', label: 'Ratios', icon: Calculator }, { id: 'dcf', label: 'DCF', icon: DollarSign }, { id: 'summary', label: 'BLUF', icon: FileText }] as const;
type TabId = (typeof tabs)[number]['id'];

type BLUFImpact = 'positive' | 'neutral' | 'negative';
function getBLUFAssessment(selectedCompany: CompanyTicker, porter: { scores: Record<string, number> }): { assessment: 'FAVORABLE' | 'MIXED' | 'UNFAVORABLE'; findings: { category: string; finding: string; impact: BLUFImpact }[] } {
  const company = companies[selectedCompany];
  const r = calculateRatios(company);
  const is = company.incomeStatement;
  const revenueGrowth = is.revenue[1] ? (is.revenue[0] - is.revenue[1]) / is.revenue[1] : 0;
  const porterScore = 6 - Object.values(porter.scores).reduce((a, b) => a + b, 0) / 5;
  const tickers: CompanyTicker[] = ['LHX', 'NOC', 'RTX'];
  const peerRevs = Object.fromEntries(tickers.map((t) => [t, companies[t].incomeStatement.revenue[0]])) as Record<CompanyTicker, number>;
  const peerMargins = Object.fromEntries(tickers.map((t) => [t, calculateRatios(companies[t]).netMargin])) as Record<CompanyTicker, number>;
  const peerRoe = Object.fromEntries(tickers.map((t) => [t, calculateRatios(companies[t]).roe])) as Record<CompanyTicker, number>;
  const peerGrowth = Object.fromEntries(tickers.map((t) => {
    const rev = companies[t].incomeStatement.revenue;
    return [t, rev[1] && rev[1] > 0 ? (rev[0] - rev[1]) / rev[1] : 0];
  })) as Record<CompanyTicker, number>;
  const peerDE = Object.fromEntries(tickers.map((t) => [t, calculateRatios(companies[t]).debtToEquity])) as Record<CompanyTicker, number>;
  const revLabel = tickers.filter((t) => peerRevs[t] > is.revenue[0]).length + 1 === 1 ? 'largest' : tickers.filter((t) => peerRevs[t] > is.revenue[0]).length + 1 === 2 ? 'mid-scale' : 'smallest';
  const marginLabel = tickers.filter((t) => peerMargins[t] > r.netMargin).length + 1 === 1 ? 'highest' : tickers.filter((t) => peerMargins[t] > r.netMargin).length + 1 === 2 ? 'mid' : 'lowest';
  const growthLabel = tickers.filter((t) => peerGrowth[t] > revenueGrowth).length + 1 === 1 ? 'strongest' : tickers.filter((t) => peerGrowth[t] > revenueGrowth).length + 1 === 2 ? 'mid' : 'weakest';
  const findings: { category: string; finding: string; impact: BLUFImpact }[] = [
    { category: 'Revenue', finding: `Revenue ${formatCurrency(is.revenue[0], true)} (${revLabel} of three peers); YoY growth ${formatPercent(revenueGrowth)} (${growthLabel})`, impact: revenueGrowth > 0.05 ? 'positive' : revenueGrowth > 0 ? 'neutral' : 'negative' },
    { category: 'Profitability', finding: `Net margin ${formatPercent(r.netMargin)} — ${marginLabel} among LHX/NOC/RTX (peers: NOC ${formatPercent(peerMargins.NOC)}, RTX ${formatPercent(peerMargins.RTX)})`, impact: r.netMargin > 0.07 ? 'positive' : r.netMargin > 0.05 ? 'neutral' : 'negative' },
    { category: 'Returns', finding: `ROE ${formatPercent(r.roe)} (vs NOC ${formatPercent(peerRoe.NOC)}, RTX ${formatPercent(peerRoe.RTX)})`, impact: r.roe > 0.12 ? 'positive' : r.roe > 0.08 ? 'neutral' : 'negative' },
    { category: 'Liquidity', finding: `Current ratio ${formatRatio(r.currentRatio)}`, impact: r.currentRatio > 1.2 ? 'positive' : r.currentRatio > 1 ? 'neutral' : 'negative' },
    { category: 'Leverage', finding: `Debt-to-Equity ${formatRatio(r.debtToEquity)} (peers: NOC ${formatRatio(peerDE.NOC)}, RTX ${formatRatio(peerDE.RTX)})`, impact: r.debtToEquity < 1.5 ? 'positive' : r.debtToEquity < 2.5 ? 'neutral' : 'negative' },
    { category: 'Competition', finding: `Porter score ${porterScore.toFixed(1)}/5 (industry attractiveness)`, impact: porterScore >= 3.5 ? 'positive' : porterScore >= 2.5 ? 'neutral' : 'negative' },
  ];
  const positiveCount = findings.filter((f) => f.impact === 'positive').length;
  const negativeCount = findings.filter((f) => f.impact === 'negative').length;
  const assessment = positiveCount > negativeCount + 1 ? 'FAVORABLE' : negativeCount > positiveCount + 1 ? 'UNFAVORABLE' : 'MIXED';
  return { assessment, findings };
}

function OverviewTab({ selectedCompany, setSelectedCompany, setActiveTab, porter, dcfPrice, sharesOutstanding }: { selectedCompany: CompanyTicker; setSelectedCompany: (t: CompanyTicker) => void; setActiveTab?: (t: TabId) => void; porter?: PorterState; dcfPrice?: number | null; sharesOutstanding?: number }) {
  const companyList = useMemo(() => Object.values(companies), []);
  const latestYear = companyList[0]?.incomeStatement.years[0] ?? '2024';

  const comparisonData = useMemo(() => companyList.map((c) => ({
    name: c.ticker,
    revenue: c.incomeStatement.revenue[0],
    netIncome: c.incomeStatement.netIncome[0],
    assets: c.balanceSheet.totalAssets[0],
    equity: c.balanceSheet.totalEquity[0],
  })), [companyList]);
  const marginComparison = useMemo(() => companyList.map((c) => {
    const r = calculateRatios(c);
    return { name: c.ticker, grossMargin: r.grossMargin * 100, operatingMargin: r.operatingMargin * 100, netMargin: r.netMargin * 100, fill: c.color };
  }), [companyList]);

  const selectedCompanyData = companies[selectedCompany];
  const selectedRatios = useMemo(() => calculateRatios(selectedCompanyData), [selectedCompany]);
  const peerHighlights = useMemo(() => {
    const revs = companyList.map((c) => ({ t: c.ticker, v: c.incomeStatement.revenue[0] }));
    const ni = companyList.map((c) => ({ t: c.ticker, v: c.incomeStatement.netIncome[0] }));
    const nm = companyList.map((c) => ({ t: c.ticker, v: calculateRatios(c).netMargin }));
    const growth = companyList.map((c) => ({ t: c.ticker, v: calculateRatios(c).revenueGrowth }));
    const revRank = [...revs].sort((a, b) => b.v - a.v).findIndex((x) => x.t === selectedCompany) + 1;
    const niRank = [...ni].sort((a, b) => b.v - a.v).findIndex((x) => x.t === selectedCompany) + 1;
    const nmRank = [...nm].sort((a, b) => b.v - a.v).findIndex((x) => x.t === selectedCompany) + 1;
    const growthRank = [...growth].sort((a, b) => b.v - a.v).findIndex((x) => x.t === selectedCompany) + 1;
    const highlights: string[] = [];
    if (revRank === 1) highlights.push('Largest revenue among the three');
    else if (revRank === 3) highlights.push('Smallest revenue (focused scale)');
    if (nmRank === 1) highlights.push('Highest net margin among peers');
    else if (nmRank === 3) highlights.push('Lowest net margin vs. peers');
    if (growthRank === 1 && selectedRatios.revenueGrowth > 0) highlights.push(`Strongest revenue growth (${(selectedRatios.revenueGrowth * 100).toFixed(1)}% YoY)`);
    if (niRank === 1) highlights.push('Highest net income of the three');
    if (highlights.length === 0) highlights.push(`Net margin ${(selectedRatios.netMargin * 100).toFixed(2)}% · ROE ${(selectedRatios.roe * 100).toFixed(2)}%`);
    return highlights.slice(0, 4);
  }, [selectedCompany, companyList, selectedRatios.netMargin, selectedRatios.roe, selectedRatios.revenueGrowth]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-gray-100">Defense industry snapshot</h2>
        <p className="text-sm text-gray-500 mt-0.5">LHX vs. NOC vs. RTX · Latest: {latestYear}</p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        {companyList.map((c) => {
          const r = calculateRatios(c);
          const isSelected = selectedCompany === c.ticker;
          return (
            <div key={c.ticker} role="button" tabIndex={0} onClick={() => setSelectedCompany(c.ticker)} onKeyDown={(e) => e.key === 'Enter' && setSelectedCompany(c.ticker)} className={`rounded-xl p-4 border cursor-pointer transition-all text-left ${isSelected ? 'ring-2 ring-offset-2 ring-offset-gray-900' : 'border-gray-700 hover:border-gray-600'} bg-gray-800/50`} style={isSelected ? { borderColor: c.color } : undefined}>
              <div className="flex justify-between items-start mb-3">
                <span className="text-lg font-bold" style={{ color: c.color }}>{c.ticker}</span>
                {isSelected && <span className="text-xs bg-gray-700 text-gray-300 px-2 py-0.5 rounded">Focus</span>}
              </div>
              <div className="text-xs text-gray-500 mb-3">{c.name}</div>
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                <div className="flex justify-between"><span className="text-gray-500">Revenue</span><span className="font-mono text-gray-200">{formatCurrency(c.incomeStatement.revenue[0], true)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Net Income</span><span className="font-mono text-gray-200">{formatCurrency(c.incomeStatement.netIncome[0], true)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">Net Margin</span><span className={`font-mono ${r.netMargin >= 0.08 ? 'text-emerald-400' : r.netMargin >= 0.05 ? 'text-amber-400' : 'text-gray-300'}`}>{formatPercent(r.netMargin)}</span></div>
                <div className="flex justify-between"><span className="text-gray-500">ROE</span><span className="font-mono text-gray-300">{formatPercent(r.roe)}</span></div>
                <div className="flex justify-between col-span-2"><span className="text-gray-500">Revenue growth YoY</span><span className={`font-mono ${r.revenueGrowth >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>{r.revenueGrowth >= 0 ? '↑' : '↓'} {formatPercent(r.revenueGrowth)}</span></div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Revenue & Net Income ({latestYear}, $B)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={comparisonData} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
              <XAxis type="number" stroke="#9ca3af" fontSize={11} tickFormatter={(v: number) => `$${(v / 1000).toFixed(0)}B`} />
              <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={12} width={48} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => formatCurrency(v)} />
              <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]} isAnimationActive={false}>
                {comparisonData.map((_, i) => <Cell key={`rev-${i}`} fill={companyList[i].color} />)}
              </Bar>
              <Bar dataKey="netIncome" name="Net Income" radius={[0, 4, 4, 0]} fill="#14b8a6" isAnimationActive={false} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Profit margins (%)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={marginComparison} layout="vertical" margin={{ left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
              <XAxis type="number" stroke="#9ca3af" fontSize={11} domain={[0, 35]} tickFormatter={(v) => `${v}%`} />
              <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={12} width={48} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => `${Number(v).toFixed(1)}%`} />
              <Bar dataKey="grossMargin" name="Gross" radius={[0, 2, 2, 0]} fill="#3b82f6">{marginComparison.map((_, i) => <Cell key={`g-${i}`} fill="#3b82f6" />)}</Bar>
              <Bar dataKey="operatingMargin" name="Operating" radius={[0, 2, 2, 0]} fill="#10b981">{marginComparison.map((_, i) => <Cell key={`o-${i}`} fill="#10b981" />)}</Bar>
              <Bar dataKey="netMargin" name="Net" radius={[0, 2, 2, 0]} fill="#8b5cf6">{marginComparison.map((_, i) => <Cell key={`n-${i}`} fill="#8b5cf6" />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-4">
          <h3 className="text-sm font-semibold text-gray-200 mb-2">Focus: {selectedCompany}</h3>
          <p className="text-xs text-gray-500 mb-3">Quick takeaways for the selected company</p>
          <ul className="space-y-1.5 text-sm text-gray-300">
            {peerHighlights.map((line, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="text-emerald-500 mt-0.5">●</span>
                <span>{line}</span>
              </li>
            ))}
          </ul>
          <button type="button" onClick={() => setActiveTab?.('summary')} className="mt-3 text-xs text-blue-400 hover:text-blue-300">See full BLUF →</button>
        </div>

      <h3 className="text-base font-semibold text-gray-200 mt-8 mb-3">Section summaries</h3>
      <p className="text-sm text-gray-500 mb-4">Key visuals and descriptions from each area — use the links to open the full tab.</p>
      <div className="grid md:grid-cols-2 gap-6">
        {(() => {
          const c = selectedCompanyData;
          const is = c.incomeStatement;
          const bs = c.balanceSheet;
          const r = selectedRatios;
          const revenueTrendData = is.years.map((y, i) => ({ year: y, revenue: is.revenue[i] })).reverse();
          const segData = SEGMENTS_FULL[selectedCompany];
          const segmentPieData = segData?.operating.map((s) => ({ name: s.name, value: s.revenue[0] ?? 0 })).filter((d) => d.value > 0) ?? [];
          const te0 = bs.totalEquity[0];
          const eqMult = te0 && te0 > 0 ? bs.totalAssets[0] / te0 : 0;
          const cl = bs.totalCurrentLiabilities[0];
          const currentRatio = cl && cl > 0 ? bs.totalCurrentAssets[0] / cl : 0;
          const porterForBluf = porter ?? { scores: { threatOfNewEntrants: 2, supplierPower: 3, buyerPower: 4, threatOfSubstitutes: 2, industryRivalry: 3 } };
          const blufAssessment = getBLUFAssessment(selectedCompany, porterForBluf);
          const porterScore = porter ? 6 - Object.values(porter.scores).reduce((a, b) => a + b, 0) / 5 : null;
          const impliedEquity = dcfPrice != null && sharesOutstanding && sharesOutstanding > 0 ? dcfPrice * sharesOutstanding : null;
          const cardClass = 'bg-gray-800/50 rounded-xl border border-gray-700 p-5 flex flex-col min-h-[280px]';
          return (
            <>
              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3"><TrendingUp size={20} className="text-blue-400" /><h4 className="text-base font-semibold text-gray-200">Income</h4></div>
                <p className="text-sm text-gray-400 mb-3">Revenue {formatCurrency(is.revenue[0], true)} ({is.revenue[1] ? formatPercent((is.revenue[0] - is.revenue[1]) / is.revenue[1]) : '—'} YoY). Net income {formatCurrency(is.netIncome[0], true)} ({formatPercent(r.netMargin)} margin).</p>
                <div className="flex-1 min-h-[140px]">
                  <ResponsiveContainer width="100%" height={140}>
                    <LineChart data={revenueTrendData} margin={{ top: 8, right: 8, left: 8, bottom: 8 }}>
                      <Line type="monotone" dataKey="revenue" stroke={c.color} strokeWidth={2} dot={{ r: 4 }} />
                      <XAxis dataKey="year" tick={{ fontSize: 12 }} stroke="#6b7280" />
                      <YAxis hide tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}B`} />
                      <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '6px', fontSize: 12, color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => [formatCurrency(v, true), 'Revenue']} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                <button type="button" onClick={() => setActiveTab?.('income')} className="mt-3 text-sm text-blue-400 hover:text-blue-300 self-start">Income statement →</button>
              </div>

              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3"><Scale size={20} className="text-emerald-400" /><h4 className="text-base font-semibold text-gray-200">Balance sheet</h4></div>
                <p className="text-sm text-gray-400 mb-2">Assets {formatCurrency(bs.totalAssets[0], true)}, equity {formatCurrency(bs.totalEquity[0], true)}. Current ratio {currentRatio ? formatRatio(currentRatio) : '—'}, D/E {te0 ? formatRatio(bs.totalLiabilities[0] / te0) : '—'}.</p>
                <ul className="text-sm text-gray-500 space-y-1 mb-2">
                  <li>Total assets: {formatCurrency(bs.totalAssets[0], true)}</li>
                  <li>Total equity: {formatCurrency(bs.totalEquity[0], true)}</li>
                  <li>Current ratio: {currentRatio ? formatRatio(currentRatio) : '—'} · D/E: {te0 ? formatRatio(bs.totalLiabilities[0] / te0) : '—'}</li>
                </ul>
                <button type="button" onClick={() => setActiveTab?.('balance')} className="mt-auto text-sm text-blue-400 hover:text-blue-300 self-start">Balance sheet →</button>
              </div>

              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3"><Shield size={20} className="text-amber-400" /><h4 className="text-base font-semibold text-gray-200">Porter&apos;s 5</h4></div>
                {porterScore != null ? <p className="text-sm text-gray-400 mb-2">Industry attractiveness <strong className="text-gray-200">{porterScore.toFixed(1)}/5</strong> {porterScore >= 3.5 ? '(favorable)' : porterScore >= 2.5 ? '(moderate)' : '(challenging)'}.</p> : null}
                <p className="text-sm text-gray-400 flex-1">Defense has high barriers (clearances, capital), strong buyer power (U.S. government), and moderate rivalry among primes. LHX competes with NOC and RTX in space, C4ISR, and mission systems.</p>
                <button type="button" onClick={() => setActiveTab?.('porter')} className="mt-3 text-sm text-blue-400 hover:text-blue-300 self-start">Porter&apos;s 5 →</button>
              </div>

              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3"><LayoutGrid size={20} className="text-purple-400" /><h4 className="text-base font-semibold text-gray-200">Segments</h4></div>
                {segmentPieData.length > 0 ? (
                  <>
                    <p className="text-sm text-gray-400 mb-3">Revenue mix (latest year) by operating segment.</p>
                    <div className="flex-1 min-h-[220px] flex items-center justify-center">
                      <ResponsiveContainer width="100%" height={220}>
                        <PieChart margin={{ top: 10, right: 10, bottom: 10, left: 10 }}>
                          <Pie data={segmentPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine>
                            {segmentPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip formatter={(v: number) => [formatCurrency(v, true), 'Revenue']} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', fontSize: 12, color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </>
                ) : <p className="text-sm text-gray-500 flex-1">Segment data in Segments tab.</p>}
                <button type="button" onClick={() => setActiveTab?.('segments')} className="mt-3 text-sm text-blue-400 hover:text-blue-300 self-start">Segments →</button>
              </div>

              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3"><Calculator size={20} className="text-cyan-400" /><h4 className="text-base font-semibold text-gray-200">Ratios</h4></div>
                <p className="text-sm text-gray-400 mb-2">DuPont: ROE = Net margin × Asset turnover × Equity mult.</p>
                <p className="text-sm font-mono text-gray-300">{formatPercent(r.netMargin)} × {formatRatio(r.assetTurnover)} × {formatRatio(eqMult)} = <strong className="text-blue-400">{formatPercent(r.roe)}</strong></p>
                <p className="text-sm text-gray-500 mt-2">Liquidity: {formatRatio(r.currentRatio)} · Leverage: {formatRatio(r.debtToEquity)} D/E</p>
                <button type="button" onClick={() => setActiveTab?.('ratios')} className="mt-auto text-sm text-blue-400 hover:text-blue-300 self-start">Ratios →</button>
              </div>

              <div className={cardClass}>
                <div className="flex items-center gap-2 mb-3"><DollarSign size={20} className="text-green-400" /><h4 className="text-base font-semibold text-gray-200">DCF</h4></div>
                {dcfPrice != null && impliedEquity != null ? (
                  <p className="text-sm text-gray-400 flex-1">Implied share price <strong className="text-gray-200">${dcfPrice.toFixed(2)}</strong>. Implied equity value <strong className="text-gray-200">{formatCurrency(impliedEquity, true)}</strong> ({sharesOutstanding}M shares).</p>
                ) : (
                  <p className="text-sm text-gray-500 flex-1">Run the DCF model with your assumptions (revenue growth, margin, WACC) to see an implied share price and equity value.</p>
                )}
                <button type="button" onClick={() => setActiveTab?.('dcf')} className="mt-3 text-sm text-blue-400 hover:text-blue-300 self-start">DCF model →</button>
              </div>

              <div className={`${cardClass} md:col-span-2`}>
                <div className="flex items-center gap-2 mb-3"><FileText size={20} className="text-blue-400" /><h4 className="text-base font-semibold text-gray-200">BLUF</h4></div>
                <p className="text-sm text-gray-400 mb-2"><strong className={blufAssessment.assessment === 'FAVORABLE' ? 'text-green-400' : blufAssessment.assessment === 'UNFAVORABLE' ? 'text-red-400' : 'text-yellow-400'}>{blufAssessment.assessment}</strong> — {c.name} is {blufAssessment.assessment === 'FAVORABLE' ? 'strong on margins, returns, or balance sheet vs. peers' : blufAssessment.assessment === 'UNFAVORABLE' ? 'under pressure on margins, returns, or leverage vs. peers' : 'mixed relative to peers'}.</p>
                <p className="text-sm text-gray-500 flex-1">See the BLUF tab for the full narrative, peer comparisons, and DCF valuation in context.</p>
                <button type="button" onClick={() => setActiveTab?.('summary')} className="mt-3 text-sm text-blue-400 hover:text-blue-300 self-start">Full BLUF →</button>
              </div>
            </>
          );
        })()}
      </div>
    </div>
  );
}

type PorterState = {
  scores: Record<string, number>;
  evidence: Record<string, string>;
  summary: string;
};

const PORTER_FORCES = [
  { key: 'threatOfNewEntrants', name: 'Threat of New Entrants', radarLabel: 'Entrants', detailKey: 'newEntrants' as const, low: 'High Barriers', high: 'Low Barriers', hint: 'Defense: Very high barriers (security clearances, long contracts, capital requirements)' },
  { key: 'supplierPower', name: 'Supplier Power', radarLabel: 'Suppliers', detailKey: 'supplierPower' as const, low: 'Weak', high: 'Strong', hint: 'Specialized components, but large buyers have leverage' },
  { key: 'buyerPower', name: 'Buyer Power', radarLabel: 'Buyers', detailKey: 'buyerPower' as const, low: 'Weak', high: 'Strong', hint: 'Government is primary buyer - significant power in negotiations' },
  { key: 'threatOfSubstitutes', name: 'Threat of Substitutes', radarLabel: 'Substitutes', detailKey: 'substitutes' as const, low: 'Few', high: 'Many', hint: 'Limited substitutes for defense systems' },
  { key: 'industryRivalry', name: 'Industry Rivalry', radarLabel: 'Rivalry', detailKey: 'rivalry' as const, low: 'Low', high: 'Intense', hint: 'Concentrated industry, but intense competition for contracts' },
];

// Detailed analysis content from L3Harris Porter's Five Forces PDF (main + three-company evidence pack)
const PORTER_DETAILED = {
  companySnapshot: 'L3Harris Technologies (LHX) operates as a "Trusted Disruptor" in the aerospace and defense sector, focusing on agile, high-technology solutions rather than heavy metal platforms. The company is organized into four segments: Space & Airborne Systems (mission solutions, cyber, space payloads), Integrated Mission Systems (ISR, maritime power, electro-optical/infrared sensors), Communication Systems (tactical radios, broadband), and Aerojet Rocketdyne (propulsion systems for missiles and space). LHX competes primarily against Tier 1 defense primes Northrop Grumman (NOC) and RTX Corp (RTX), with direct overlap in critical segments: NOC in space systems, cyber, and mission electronics; RTX in avionics, electronic warfare, and integrated air and missile defense. Segment maps and contract/backlog evidence show LHX’s positioning between platform primes and pure-play tech.',
  financialContext: 'LHX maintains the highest Gross Margin (25.90%) among peers (NOC 20.38%, RTX 18.92%), suggesting stronger unit-level pricing power from its product mix. Despite that, Operating Margin (8.99%) trails NOC (10.65%), indicating higher relative SG&A or R&D burdens. Scale advantage sits with RTX ($80.7B) and NOC ($41B) versus LHX ($21.3B), granting them greater capacity to absorb fixed costs and fund R&D. The disparity between gross and operating margins suggests intense competition in the "middle tier" where LHX must spend aggressively on R&D to defend its niche. Funded vs. unfunded backlog ($23.3B vs. $10.9B) drives visibility and risk.',
  rivalry: { thesis: 'Rivalry is high due to the U.S. government\'s consolidation of contract vehicles (IDIQ), overlapping capabilities of defense titans, and competitors acting as both partners and aggressive rivals.', evidence: 'The sector is characterized by a "frenemy" dynamic: LHX competes with NOC, RTX, Lockheed, and Boeing for prime contracts while also acting as a subcontractor. IDIQ contracts force continuous price competition. LHX faces direct friction with RTX in electronic warfare and avionics (Collins vs. LHX Space & Airborne); RTX notes "highly competitive pricing" and substantial upfront investment to win work. NOC competes aggressively in C4ISR and cyber. Bid protests are a standard tactic. High rivalry limits pricing power—73% of LHX revenue is fixed-price, exposing the company to inflation risk. Win rates and recompete outcomes are critical metrics.', implications: 'Margin compression is a key risk as platform spending yields to systems spending; NOC and RTX are pivoting toward LHX\'s stronghold. Monitor book-to-bill and win rates on recompetes. Diversification across programs and contract types (cost-plus vs. fixed-price) can soften volatility.', outlook: 'Rivalry will likely intensify through 2026–2030 as systems and software budgets grow and primes compete for the same IDIQ pools.' },
  newEntrants: { thesis: 'The barrier to entry is effectively a fortress: classified security clearances, high capital intensity, and complex regulatory certifications insulate incumbents.', evidence: 'Cleared workforce is the most potent barrier—personnel with Top Secret/SCI clearances are scarce; new entrants face a years-long clearance process. ITAR, FCPA, and CMMC Level 2 require mature, expensive infrastructure. LHX spent $515M on company-funded R&D in 2024; NOC notes specialized assets and nuclear-certified facilities are prerequisites. Non-traditional entrants in space/data often lack the "past performance" record the DoD requires. Evidence from the three-company pack shows defense-specific assets (facilities, clearances, contract history) that cannot be quickly replicated.', implications: 'Barriers protect LHX\'s long-term returns; difficulty replicating a cleared workforce allows premium pricing on classified programs. Competition remains an oligopoly. M&A by non-defense players (e.g., tech acquiring cleared firms) is a watch item.', outlook: 'Threat may creep from Low to Moderate if DoD accelerates COTS adoption (e.g., Anduril, Palantir). Watch for "non-traditional" contracting policy shifts and OTAs that favor new entrants.' },
  buyerPower: { thesis: 'The U.S. Government acts as a monopsony with virtually unlimited leverage: unilateral contract termination, margin dictation, and shifting financial risk to the contractor.', evidence: '76% of LHX FY2024 revenue from U.S. Government (vs. 40% RTX, 87% NOC). DoD can terminate for convenience, modify schedules, or withhold payments (DCAA/DCMA audits). 73% of revenue is fixed-price—buyer caps cost, forcing LHX to absorb overruns (e.g., NOC\'s $1.56B B-21 loss). Congressional appropriations control the "oxygen" of the industry; CRs can halt discretionary programs. Unfunded backlog ($10.9B for LHX) is at the mercy of Congress. Contract structures (cost-plus vs. fixed-price, progress payments) directly drive cash and margin risk.', implications: 'High buyer power creates a permanent ceiling on net margins (~7% vs. commercial tech 20%+). Lean cost structure is essential. Unfunded backlog is a key risk; funded backlog provides better visibility. Pricing discipline and contract mix matter more than top-line growth alone.', outlook: 'Buyer power remains High. Geopolitical urgency may loosen some fixed-price rigidity. Monitor Cost-Plus vs. Fixed-Price mix in backlog and progress-payment terms.' },
  supplierPower: { thesis: 'Moderate to High: LHX faces significant vulnerability from single-source suppliers for critical microelectronics and raw materials, and a structural shortage of skilled, cleared labor.', evidence: 'Single-source dependencies eliminate negotiating leverage. RTX and NOC cite scarcity in microelectronics and specialty metals (cobalt, titanium); geopolitical tensions impact delivery and costs. Labor is a unique "supplier"—demand for cleared engineers exceeds supply, driving wages and attrition. NOC notes "increased competition for talent" from commercial tech. Evidence pack highlights purchase obligations ($9.2B) and inventory levels as indicators of supply chain and working capital pressure.', implications: 'Supply chain bottlenecks drag working capital (inventory buildup). If LHX cannot pass supplier costs to government (fixed-price), gross margins compress. "War for Talent" pressures the operating margin gap vs. NOC. Dual-sourcing and vertical integration (where economic) can reduce single-point risk.', outlook: 'Supplier power likely remains elevated; decoupling from China/Russia keeps raw material costs volatile. Watch Purchase Obligations ($9.2B) and inventory levels; labor retention and clearance pipeline are strategic priorities.' },
  substitutes: { thesis: 'Moderate: Traditional hardware is being substituted by software-defined systems, AI, and autonomous swarms, forcing LHX to pivot from "metal" to "code."', evidence: 'RTX identifies autonomous swarms and "connected battlespace" as low-cost substitutes for expensive manned platforms. NOC highlights that open-architecture software can displace proprietary legacy hardware. LHX faces risk that COTS and AI could render military-spec electronics obsolete. DoD\'s push for "digital engineering" favors competitors who fuse hardware with AI quickly. The five-forces matrix and segment evidence show LHX’s exposure in C2, ISR, and communications—all areas where software and autonomy are substituting legacy hardware.', implications: 'LHX must sustain high R&D ($515M) to transition into a "software-prime." Failure to adapt shrinks addressable market as DoD shifts budget from legacy sustainment to new tech. Acquisitions and partnerships in software/AI are likely to continue.', outlook: 'By 2030, AI-driven command systems may replace legacy C2 hardware. LHX\'s "Trusted Disruptor" strategy depends on becoming the substitute rather than the victim.' },
  askTheNextQuestion: ['Backlog Quality: Margin profile difference between $23.3B funded vs. $10.9B unfunded backlog?', 'Competitor Overlap: % of LHX revenue from programs where they subcontract to NOC or RTX?', 'Fixed-Price Risk: Within 73% fixed-price, what portion is development (high risk) vs. production (lower risk)?', 'Supply Chain: % of microelectronics single-sourced and timeline to qualify alternatives?', 'R&D Allocation: How much of LHX R&D is allocated to AI and software-defined fusion vs. legacy hardware?'],
};

function PorterAnalysis({ porter, setPorter }: { porter: PorterState; setPorter: (p: PorterState) => void }) {
  const avgScore = Object.values(porter.scores).reduce((a, b) => a + b, 0) / 5;
  const overallScore = 6 - avgScore; // attractiveness 1–5: 5 = best (all sliders low), 1 = worst
  // Radar: value = 6 - score so slider 1 (favorable) => 5 on chart, slider 5 (unfavorable) => 1
  const radarData = PORTER_FORCES.map((f) => ({ name: f.radarLabel, value: 6 - porter.scores[f.key], fullMark: 5 }));
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex-1 min-w-[200px]">
            <div className="text-sm text-gray-400 uppercase tracking-wide">Industry Attractiveness Score</div>
            <div className="text-4xl font-bold text-blue-400">{overallScore.toFixed(1)} / 5</div>
            <div className="text-sm text-gray-400 mt-1">{overallScore >= 4 ? 'Highly Attractive' : overallScore >= 3 ? 'Moderately Attractive' : 'Challenging'}</div>
            <div className="text-xs text-gray-500 mt-2">Defense & Aerospace — Slider 1 = favorable (high barriers, weak rivals). Radar matches your scores.</div>
          </div>
          <div className="flex-1 flex items-center justify-center min-h-[200px]" style={{ maxWidth: 280 }}>
            <ResponsiveContainer width="100%" height={200}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 11 }} />
                <Radar name="Strength" dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.35} />
                <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(value: number) => [`${value} / 5`, 'Strength']} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-blue-500/30 bg-gray-800/40 p-4 space-y-3">
        <h3 className="text-sm font-semibold text-gray-200">Context — L3Harris & peers</h3>
        <p className="text-sm text-gray-300 leading-relaxed">{PORTER_DETAILED.companySnapshot}</p>
        <p className="text-sm text-gray-300 leading-relaxed">{PORTER_DETAILED.financialContext}</p>
      </div>

      <div className="space-y-4">
        {PORTER_FORCES.map((force) => {
          const detail = PORTER_DETAILED[force.detailKey];
          return (
            <div key={force.key} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
              <div className="flex justify-between items-center mb-2">
                <span className="font-medium text-gray-200">{force.name}</span>
                <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm" style={{ backgroundColor: porter.scores[force.key] <= 2 ? '#10b981' : porter.scores[force.key] >= 4 ? '#ef4444' : '#f59e0b' }}>{porter.scores[force.key]}</span>
              </div>
              <div className="text-xs text-gray-500 mb-3 italic">{force.hint}</div>
              <div className="flex justify-between text-xs text-gray-500 mb-1"><span>{force.low}</span><span>{force.high}</span></div>
              <input type="range" min={1} max={5} value={porter.scores[force.key]} onChange={(e) => setPorter({ ...porter, scores: { ...porter.scores, [force.key]: parseInt(e.target.value, 10) } })} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500" />
              {detail && (
                <div className="mt-4 p-3 bg-gray-900/50 rounded-lg border border-gray-700 space-y-3 text-sm text-gray-300">
                  <div><span className="text-gray-400 font-medium">Thesis:</span> <span className="leading-relaxed">{detail.thesis}</span></div>
                  <div><span className="text-gray-400 font-medium">Evidence:</span> <span className="leading-relaxed">{detail.evidence}</span></div>
                  <div><span className="text-gray-400 font-medium">Strategic & financial implications:</span> <span className="leading-relaxed">{detail.implications}</span></div>
                  <div><span className="text-gray-400 font-medium">Forward outlook:</span> <span className="leading-relaxed">{detail.outlook}</span></div>
                </div>
              )}
              <textarea placeholder="Add your own evidence and notes..." value={porter.evidence[force.key] || ''} onChange={(e) => setPorter({ ...porter, evidence: { ...porter.evidence, [force.key]: e.target.value } })} className="w-full mt-3 bg-gray-900/50 border border-gray-700 rounded-lg p-2 text-sm text-gray-300 placeholder-gray-600 resize-none" rows={2} />
            </div>
          );
        })}
      </div>
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <label className="block text-sm font-medium text-gray-300 mb-2">Competitive Summary</label>
        <textarea placeholder="Summarize competitive position in the defense industry..." value={porter.summary} onChange={(e) => setPorter({ ...porter, summary: e.target.value })} className="w-full bg-gray-900/50 border border-gray-700 rounded-lg p-3 text-gray-300 placeholder-gray-600 resize-none" rows={4} />
      </div>

      <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-2">Ask the next question</h3>
        <ul className="list-disc list-inside space-y-1.5 text-sm text-gray-500">
          {PORTER_DETAILED.askTheNextQuestion.map((q, i) => (
            <li key={i}>{q}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}

const INCOME_TABLE_ROWS = [
  { key: 'revenue', label: 'Net Sales', highlight: true },
  { key: 'costOfSales', label: 'Cost of Sales' },
  { key: 'grossProfit', label: 'Gross Profit', highlight: true },
  { key: 'operatingExpenses', label: 'Operating Expenses' },
  { key: 'operatingIncome', label: 'Operating Income (EBIT)', highlight: true },
  { key: 'interestOther', label: 'Interest & Other' },
  { key: 'ebt', label: 'Earnings Before Tax' },
  { key: 'taxExpense', label: 'Tax Expense' },
  { key: 'netIncome', label: 'Net Income', highlight: true },
];

function getIncomeLine(c: Company, key: string): number[] | undefined {
  const is = c.incomeStatement as IncomeStatement & Record<string, number[] | undefined>;
  let arr = is[key];
  if (Array.isArray(arr)) return arr;
  if (key === 'interestOther') arr = is.interestAndOther ?? is.interestOther;
  if (key === 'ebt') arr = is.pretaxIncome ?? is.ebt;
  return Array.isArray(arr) ? arr : undefined;
}

function IncomeStatementTab({ selectedCompany }: { selectedCompany: CompanyTicker }) {
  const company = companies[selectedCompany];
  const is = company.incomeStatement;
  const ratios = calculateRatios(company);
  const revenueGrowth = is.revenue[1] ? (is.revenue[0] - is.revenue[1]) / is.revenue[1] : 0;
  const niGrowth = is.netIncome[1] ? (is.netIncome[0] - is.netIncome[1]) / is.netIncome[1] : 0;
  const revGood = is.revenue[1] != null && is.revenue[0] != null && isYoyGood(is.revenue[1], is.revenue[0], 'higher_is_better');
  const revBad = is.revenue[1] != null && is.revenue[0] != null && isYoyBad(is.revenue[1], is.revenue[0], 'higher_is_better');
  const niGood = is.netIncome[1] != null && is.netIncome[0] != null && isYoyGood(is.netIncome[1], is.netIncome[0], 'higher_is_better');
  const niBad = is.netIncome[1] != null && is.netIncome[0] != null && isYoyBad(is.netIncome[1], is.netIncome[0], 'higher_is_better');
  const chartData = useMemo(() => is.years.map((year, i) => ({ year, revenue: is.revenue[i], grossProfit: is.grossProfit[i], operatingIncome: is.operatingIncome[i], netIncome: is.netIncome[i] })).reverse(), [is]);
  const marginData = useMemo(() => is.years.map((year, i) => {
  const rev = is.revenue[i];
  const safe = rev != null && rev !== 0;
  return {
    year,
    grossMargin: safe ? (is.grossProfit[i] / rev) * 100 : 0,
    operatingMargin: safe ? (is.operatingIncome[i] / rev) * 100 : 0,
    netMargin: safe ? (is.netIncome[i] / rev) * 100 : 0,
  };
}).reverse(), [is]);
  const isTyped = is as IncomeStatement & Record<string, number[] | undefined>;

  // Horizontal peer comparison (all 3 companies stacked): one row per metric, latest year
  const peerComparisonHorizontal = useMemo(() => {
    const rev0 = (t: CompanyTicker) => companies[t].incomeStatement.revenue[0] || 1;
    return [
      { metric: 'Revenue ($B)', LHX: companies.LHX.incomeStatement.revenue[0] / 1000, NOC: companies.NOC.incomeStatement.revenue[0] / 1000, RTX: companies.RTX.incomeStatement.revenue[0] / 1000 },
      { metric: 'Cost of Sales %', LHX: (companies.LHX.incomeStatement.costOfSales[0] / rev0('LHX')) * 100, NOC: (companies.NOC.incomeStatement.costOfSales[0] / rev0('NOC')) * 100, RTX: (companies.RTX.incomeStatement.costOfSales[0] / rev0('RTX')) * 100 },
      { metric: 'Gross Margin %', LHX: (companies.LHX.incomeStatement.grossProfit[0] / rev0('LHX')) * 100, NOC: (companies.NOC.incomeStatement.grossProfit[0] / rev0('NOC')) * 100, RTX: (companies.RTX.incomeStatement.grossProfit[0] / rev0('RTX')) * 100 },
      { metric: 'Operating Margin %', LHX: (companies.LHX.incomeStatement.operatingIncome[0] / rev0('LHX')) * 100, NOC: (companies.NOC.incomeStatement.operatingIncome[0] / rev0('NOC')) * 100, RTX: (companies.RTX.incomeStatement.operatingIncome[0] / rev0('RTX')) * 100 },
      { metric: 'Net Margin %', LHX: (companies.LHX.incomeStatement.netIncome[0] / rev0('LHX')) * 100, NOC: (companies.NOC.incomeStatement.netIncome[0] / rev0('NOC')) * 100, RTX: (companies.RTX.incomeStatement.netIncome[0] / rev0('RTX')) * 100 },
      { metric: 'Net Income ($B)', LHX: companies.LHX.incomeStatement.netIncome[0] / 1000, NOC: companies.NOC.incomeStatement.netIncome[0] / 1000, RTX: companies.RTX.incomeStatement.netIncome[0] / 1000 },
    ];
  }, []);

  // Per (rowKey, yearIndex): % of revenue for each company, and rank (1=best, 2=middle, 3=worst, 0=tie/neutral). Denominator = company's own revenue (Net Sales) for that year.
  const PEER_RANK_EPSILON = 0.0025; // 0.25 percentage points — within this = tie → neutral
  const peerPctRank = useMemo(() => {
    const tickers: CompanyTicker[] = ['LHX', 'NOC', 'RTX'];
    const map: Record<string, Record<number, { rank: number; pct: number }>> = {};
    INCOME_TABLE_ROWS.forEach((row) => {
      const polarity = getPolarity(row.key, row.label, 'income');
      const byYear: Record<number, { rank: number; pct: number }> = {};
      is.years.forEach((_, yi) => {
        // Use each company's own revenue (Net Sales) as denominator for % of revenue
        const revs = tickers.map((t) => {
          const r = companies[t].incomeStatement.revenue[yi];
          return r != null && Number.isFinite(r) && r !== 0 ? r : null;
        });
        const vals = tickers.map((t, idx) => {
          const arr = getIncomeLine(companies[t], row.key);
          const rev = revs[idx];
          if (rev == null || !arr || arr[yi] == null || !Number.isFinite(arr[yi])) return null;
          const pct = arr[yi] / rev;
          return Number.isFinite(pct) ? pct : null;
        });
        const valid = vals.map((v, i) => (v != null ? { pct: v, ticker: tickers[i] } : null)).filter(Boolean) as { pct: number; ticker: CompanyTicker }[];
        const selectedPct = vals[tickers.indexOf(selectedCompany)];
        if (selectedPct == null || !Number.isFinite(selectedPct)) {
          if (row.key === 'revenue') console.warn('[Income peer rank] Null/NaN value for', row.key, 'year', is.years[yi], selectedCompany);
          byYear[yi] = { rank: 0, pct: selectedPct ?? 0 };
          return;
        }
        if (valid.length === 0) {
          byYear[yi] = { rank: 0, pct: selectedPct };
          return;
        }
        valid.sort((a, b) => (polarity === 'higher_is_better' ? b.pct - a.pct : a.pct - b.pct));
        // Group by tie (within 0.25 pp)
        const groups: { pct: number; tickers: CompanyTicker[] }[] = [];
        valid.forEach((v) => {
          const last = groups[groups.length - 1];
          if (last && Math.abs(v.pct - last.pct) < PEER_RANK_EPSILON) last.tickers.push(v.ticker);
          else groups.push({ pct: v.pct, tickers: [v.ticker] });
        });
        const firstGroup = groups[0];
        const lastGroup = groups[groups.length - 1];
        const inFirst = firstGroup?.tickers.includes(selectedCompany);
        const inLast = lastGroup?.tickers.includes(selectedCompany);
        let rank: number;
        if (inFirst && firstGroup!.tickers.length === 1) rank = 1;
        else if (inLast && lastGroup!.tickers.length === 1) rank = 3;
        else if (inFirst || inLast) rank = 0; // tie at top or bottom → neutral
        else rank = 2; // middle
        byYear[yi] = { rank, pct: selectedPct };

        if (row.key === 'revenue' && typeof console !== 'undefined' && console.log) {
          console.log('[Income peer rank] Net Sales', is.years[yi], { LHX: vals[0] != null ? `${(vals[0] * 100).toFixed(2)}%` : null, NOC: vals[1] != null ? `${(vals[1] * 100).toFixed(2)}%` : null, RTX: vals[2] != null ? `${(vals[2] * 100).toFixed(2)}%` : null, selected: selectedCompany, rank: rank === 0 ? 'tie/neutral' : rank });
        }
      });
      map[row.key] = byYear;
    });
    return map;
  }, [is.years, selectedCompany]);
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl font-bold" style={{ color: company.color }}>{company.ticker}</span>
        <span className="text-gray-400">{company.name}</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-xs text-gray-500 uppercase">Revenue ({is.years[0]})</div>
          <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(is.revenue[0], true)}</div>
          <div className={`text-sm ${revGood ? 'text-green-400' : revBad ? 'text-red-400' : 'text-gray-400'}`}>{revenueGrowth >= 0 ? '↑' : '↓'} {formatPercent(revenueGrowth)} YoY</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-xs text-gray-500 uppercase">Gross Profit</div>
          <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(is.grossProfit[0], true)}</div>
          <div className="text-sm text-gray-500">{formatPercent(ratios.grossMargin)} margin</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-xs text-gray-500 uppercase">Operating Income</div>
          <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(is.operatingIncome[0], true)}</div>
          <div className="text-sm text-gray-500">{formatPercent(ratios.operatingMargin)} margin</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-xs text-gray-500 uppercase">Net Income</div>
          <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(is.netIncome[0], true)}</div>
          <div className={`text-sm ${niGood ? 'text-green-400' : niBad ? 'text-red-400' : 'text-gray-400'}`}>{niGrowth >= 0 ? '↑' : '↓'} {formatPercent(niGrowth)} YoY</div>
        </div>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Revenue & Profits Trend ($M)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={11} tickFormatter={(v: number) => `${(v / 1000).toFixed(0)}B`} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => formatCurrency(v)} />
              <Legend />
              <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="grossProfit" fill="#10b981" name="Gross Profit" radius={[4, 4, 0, 0]} />
              <Bar dataKey="netIncome" fill="#8b5cf6" name="Net Income" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Margin Trends (%)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={marginData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={11} domain={[0, 35]} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => `${Number(v).toFixed(1)}%`} />
              <Legend />
              <Line type="monotone" dataKey="grossMargin" stroke="#3b82f6" strokeWidth={2} name="Gross" dot />
              <Line type="monotone" dataKey="operatingMargin" stroke="#10b981" strokeWidth={2} name="Operating" dot />
              <Line type="monotone" dataKey="netMargin" stroke="#8b5cf6" strokeWidth={2} name="Net" dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-700">
          <h3 className="font-medium text-gray-200">Income Statement Detail</h3>
          <p className="text-xs text-gray-500 mt-1">$ and YoY (↑/↓ %) in each column; arrow color = good/bad by polarity. &quot;% rev&quot; uses each company&apos;s own revenue; peer rank (green/amber/red) applies only to that line; ties within 0.25% = neutral.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-900/50">
              <tr><th className="text-left p-3 text-gray-400 font-medium">Line Item</th>{is.years.map((y) => <th key={y} className="text-right p-3 text-gray-400 font-medium">{y}</th>)}</tr>
            </thead>
            <tbody>
              {INCOME_TABLE_ROWS.map((row) => {
                const arr = isTyped[row.key];
                if (!arr || !Array.isArray(arr)) return null;
                const polarity = getPolarity(row.key, row.label, 'income');
                const rankByYear = peerPctRank[row.key];
                return (
                  <tr key={row.key} className={row.highlight ? 'bg-blue-900/20' : 'hover:bg-gray-700/30'}>
                    <td className="p-3 text-gray-300">{row.label}</td>
                    {is.years.map((_, i) => {
                      const priorVal = arr[i + 1];
                      const currVal = arr[i];
                      const yoyChange = priorVal != null && currVal != null ? getYoyChange(priorVal, currVal) : null;
                      const bigChange = yoyChange != null && (yoyChange > 0.15 || yoyChange < -0.15);
                      const good = priorVal != null && currVal != null && isYoyGood(priorVal, currVal, polarity);
                      const bad = priorVal != null && currVal != null && isYoyBad(priorVal, currVal, polarity);
                      const revI = is.revenue[i] || 1;
                      const pctRev = currVal != null ? currVal / revI : null;
                      const rankInfo = rankByYear?.[i];
                      const rank = rankInfo?.rank ?? 0;
                      // Peer-rank styling only on the "% rev" line, not on $ or YoY
                      const pctRevWrapClass = rank === 1 ? 'bg-emerald-500/15 text-emerald-400' : rank === 3 ? 'bg-red-500/15 text-red-400' : rank === 2 ? 'bg-amber-500/10 text-amber-400' : 'text-gray-500';
                      return (
                        <td key={i} className={`text-right p-3 font-mono text-gray-300 align-top ${bigChange ? 'ring-1 ring-amber-500/50 bg-amber-500/10' : ''}`}>
                          <div>{formatCurrency(arr[i])}</div>
                          {i < is.years.length - 1 && (
                            <div className="text-xs mt-0.5">
                              {priorVal != null && currVal != null && yoyChange != null ? (
                                <span className={good === true ? 'text-emerald-400' : bad === true ? 'text-red-400' : 'text-gray-400'}>
                                  {currVal >= priorVal ? '↑' : '↓'} {Math.abs(yoyChange * 100).toFixed(2)}%
                                </span>
                              ) : (
                                <span className="text-gray-500">—</span>
                              )}
                            </div>
                          )}
                          {pctRev != null && (
                            <div className={`text-xs mt-0.5 font-normal rounded px-1 -mx-1 w-fit ml-auto ${pctRevWrapClass}`}>
                              {(pctRev * 100).toFixed(1)}% rev
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-4">Peer comparison — all companies (latest year)</h3>
        <p className="text-xs text-gray-500 mb-3">Horizontal view: each row is a metric, bars = LHX vs NOC vs RTX. Compare cost of sales %, margins, and income across the three.</p>
        <ResponsiveContainer width="100%" height={320}>
          <BarChart data={peerComparisonHorizontal} layout="vertical" margin={{ left: 8, right: 16 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
            <XAxis type="number" stroke="#9ca3af" fontSize={11} />
            <YAxis type="category" dataKey="metric" stroke="#9ca3af" fontSize={11} width={130} />
            <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number, name: string, props: { payload?: { metric?: string } }) => { const m = props.payload?.metric ?? ''; const isDollar = m.includes('$B'); return [isDollar ? `$${Number(v).toFixed(2)}B` : `${Number(v).toFixed(1)}%`, name]; }} />
            <Legend />
            <Bar dataKey="LHX" fill={companies.LHX.color} name="LHX" radius={[0, 2, 2, 0]} />
            <Bar dataKey="NOC" fill={companies.NOC.color} name="NOC" radius={[0, 2, 2, 0]} />
            <Bar dataKey="RTX" fill={companies.RTX.color} name="RTX" radius={[0, 2, 2, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function BalanceSheetTab({ selectedCompany }: { selectedCompany: CompanyTicker }) {
  const [yearIndex, setYearIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'standardized' | 'as-reported'>('standardized');
  const [expandedRowKey, setExpandedRowKey] = useState<string | null>(null);
  const company = companies[selectedCompany];
  const bs = company.balanceSheet;
  const yi = yearIndex;
  const totalAssetsYi = bs.totalAssets[yi] || 1;
  const b = bs as BalanceSheetLHXRTX & BalanceSheetNOC;
  const assetPieces = [{ name: 'Cash', value: bs.cash[yi] }, { name: 'Receivables', value: b.receivables?.[yi] ?? 0 }, { name: 'Contract/Unbilled', value: b.contractAssets?.[yi] ?? b.unbilledReceivables?.[yi] ?? 0 }, { name: 'Inventory', value: b.inventory?.[yi] ?? 0 }, { name: 'PP&E', value: b.ppe?.[yi] ?? 0 }, { name: 'Goodwill', value: bs.goodwill[yi] }, { name: 'Intangibles', value: bs.intangibles[yi] }];
  const assetSum = assetPieces.reduce((s, d) => s + d.value, 0);
  const otherAssets = Math.max(0, totalAssetsYi - assetSum);
  const assetComposition = [...assetPieces.filter((d) => d.value > 0), ...(otherAssets > 0 ? [{ name: 'Other assets', value: otherAssets }] : [])];
  const capitalStructure = [{ name: 'Current Liab', value: bs.totalCurrentLiabilities[yi] }, { name: 'Long-term Debt', value: bs.longTermDebt[yi] }, { name: 'Other Liab', value: Math.max(0, bs.totalLiabilities[yi] - bs.totalCurrentLiabilities[yi] - bs.longTermDebt[yi]) }, { name: 'Equity', value: bs.totalEquity[yi] }];

  const standardizedRows = [
    { key: 'cash', label: 'Cash and equivalents' }, { key: 'receivables', label: 'Receivables' }, { key: 'contractAssets', label: 'Contract assets' }, { key: 'unbilledReceivables', label: 'Unbilled receivables' }, { key: 'inventory', label: 'Inventory' }, { key: 'totalCurrentAssets', label: 'Total current assets', isTotal: true },
    { key: 'ppe', label: 'Property, plant & equipment' }, { key: 'goodwill', label: 'Goodwill' }, { key: 'intangibles', label: 'Intangible assets' }, { key: 'totalAssets', label: 'Total assets', isTotal: true },
    { key: 'shortTermDebt', label: 'Short-term debt' }, { key: 'currentDebtPortion', label: 'Current portion of long-term debt' }, { key: 'accountsPayable', label: 'Accounts payable' }, { key: 'totalCurrentLiabilities', label: 'Total current liabilities', isTotal: true },
    { key: 'longTermDebt', label: 'Long-term debt' }, { key: 'totalLiabilities', label: 'Total liabilities', isTotal: true }, { key: 'totalEquity', label: 'Total equity', isTotal: true }, { key: 'totalLiabEquity', label: 'Total liabilities and equity', isTotal: true },
  ];

  // Build balance mix rows for one company (asset & cap % of total assets by year)
  const buildMixRows = (c: Company) => {
    const bl = c.balanceSheet as BalanceSheetLHXRTX & BalanceSheetNOC;
    const sheet = c.balanceSheet;
    return sheet.years.map((year, i) => {
      const tot = sheet.totalAssets[i] || 1;
      const cash = (sheet.cash[i] ?? 0) / tot * 100;
      const receivables = ((bl.receivables?.[i] ?? 0) / tot) * 100;
      const contract = ((bl.contractAssets?.[i] ?? bl.unbilledReceivables?.[i] ?? 0) / tot) * 100;
      const inventory = ((bl.inventory?.[i] ?? 0) / tot) * 100;
      const ppe = ((bl.ppe?.[i] ?? 0) / tot) * 100;
      const goodwill = (sheet.goodwill[i] ?? 0) / tot * 100;
      const intangibles = (sheet.intangibles[i] ?? 0) / tot * 100;
      const assetSum = (sheet.cash[i] ?? 0) + (bl.receivables?.[i] ?? 0) + (bl.contractAssets?.[i] ?? bl.unbilledReceivables?.[i] ?? 0) + (bl.inventory?.[i] ?? 0) + (bl.ppe?.[i] ?? 0) + (sheet.goodwill[i] ?? 0) + (sheet.intangibles[i] ?? 0);
      const otherPct = Math.max(0, (sheet.totalAssets[i] ?? 0) - assetSum) / tot * 100;
      const currLiab = (sheet.totalCurrentLiabilities[i] ?? 0) / tot * 100;
      const ltDebt = (sheet.longTermDebt[i] ?? 0) / tot * 100;
      const otherLiab = Math.max(0, (sheet.totalLiabilities[i] ?? 0) - (sheet.totalCurrentLiabilities[i] ?? 0) - (sheet.longTermDebt[i] ?? 0)) / tot * 100;
      const equity = (sheet.totalEquity[i] ?? 0) / tot * 100;
      return {
        name: `${c.ticker} ${year}`,
        Cash: cash, Receivables: receivables, 'Contract/Unbilled': contract, Inventory: inventory, 'PP&E': ppe, Goodwill: goodwill, Intangibles: intangibles, 'Other assets': otherPct,
        'Current Liab': currLiab, 'LT Debt': ltDebt, 'Other Liab': otherLiab, Equity: equity,
      };
    });
  };

  const assetKeys = ['Cash', 'Receivables', 'Contract/Unbilled', 'Inventory', 'PP&E', 'Goodwill', 'Intangibles', 'Other assets'] as const;
  const capKeys = ['Current Liab', 'LT Debt', 'Other Liab', 'Equity'] as const;
  const balanceMixAllCompanies = useMemo(() => {
    const tickers: CompanyTicker[] = ['LHX', 'NOC', 'RTX'];
    const rows: { name: string; Cash: number; Receivables: number; 'Contract/Unbilled': number; Inventory: number; 'PP&E': number; Goodwill: number; Intangibles: number; 'Other assets': number; 'Current Liab': number; 'LT Debt': number; 'Other Liab': number; Equity: number }[] = [];
    tickers.forEach((t) => {
      const companyRows = buildMixRows(companies[t]);
      rows.push(...companyRows);
    });
    return rows;
  }, []);

  const assetColors = ['#3b82f6', '#10b981', '#8b5cf6', '#f59e0b', '#06b6d4', '#ec4899', '#84cc16', '#64748b'];
  const capColors = ['#f59e0b', '#ef4444', '#94a3b8', '#22c55e'];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2"><span className="text-2xl font-bold" style={{ color: company.color }}>{company.ticker}</span><span className="text-gray-400">{company.name}</span></div>

      <div className="rounded-xl border-2 border-gray-600 bg-gray-800/40 p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-sm font-medium text-gray-300">Summary for selected year — applies only to this box and the two charts below</span>
          <div className="flex rounded-lg p-0.5 bg-gray-800/80 border border-gray-600">
            {bs.years.map((y, i) => (
              <button key={y} type="button" onClick={() => setYearIndex(i)} className={`px-3 py-1.5 rounded-md text-sm font-medium ${yearIndex === i ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>{y}</button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="text-xs text-gray-500 uppercase">Total Assets</div>
            <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(bs.totalAssets[yi], true)}</div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="text-xs text-gray-500 uppercase">Total Equity</div>
            <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(bs.totalEquity[yi], true)}</div>
          </div>
          {(() => {
            const cl = bs.totalCurrentLiabilities[yi];
            const te = bs.totalEquity[yi];
            const currentRatio = cl && cl > 0 ? bs.totalCurrentAssets[yi] / cl : 0;
            const debtToEquity = te && te > 0 ? bs.totalLiabilities[yi] / te : 0;
            return (
              <>
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="text-xs text-gray-500 uppercase">Current Ratio</div>
            <div className="text-xl font-bold text-gray-100 font-mono">{currentRatio ? formatRatio(currentRatio) : '—'}</div>
            <div className={`text-sm ${currentRatio >= 1.5 ? 'text-green-400' : currentRatio >= 1 ? 'text-yellow-400' : currentRatio > 0 ? 'text-red-400' : 'text-gray-500'}`}>
              {currentRatio >= 1.5 ? 'Strong' : currentRatio >= 1 ? 'Adequate' : currentRatio > 0 ? 'Weak' : '—'}
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="text-xs text-gray-500 uppercase">Debt/Equity</div>
            <div className="text-xl font-bold text-gray-100 font-mono">{debtToEquity ? formatRatio(debtToEquity) : '—'}</div>
            <div className={`text-sm ${debtToEquity <= 1 ? 'text-green-400' : debtToEquity <= 2 ? 'text-yellow-400' : debtToEquity > 0 ? 'text-red-400' : 'text-gray-500'}`}>
              {debtToEquity <= 1 ? 'Conservative' : debtToEquity <= 2 ? 'Moderate' : debtToEquity > 0 ? 'High' : '—'}
            </div>
          </div>
              </>
            );
          })()}
        </div>
        <div className="grid md:grid-cols-2 gap-4">
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-300 mb-4">Asset Composition</h3>
            <div className="flex items-center">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart><Pie data={assetComposition} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={1}>{assetComposition.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v: number) => formatCurrency(v, true)} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} /></PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1">
                {assetComposition.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-gray-400 flex-1">{item.name}</span>
                    <span className="text-gray-500 font-mono">{formatPercent(item.value / bs.totalAssets[yi])}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <h3 className="text-sm font-medium text-gray-300 mb-4">Capital Structure</h3>
            <div className="flex items-center">
              <ResponsiveContainer width="55%" height={200}>
                <PieChart><Pie data={capitalStructure} cx="50%" cy="50%" innerRadius={50} outerRadius={85} dataKey="value" paddingAngle={1}>{capitalStructure.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip formatter={(v: number) => formatCurrency(v, true)} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} /></PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-1">
                {capitalStructure.map((item, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs">
                    <div className="w-3 h-3 rounded" style={{ background: COLORS[i % COLORS.length] }} />
                    <span className="text-gray-400 flex-1">{item.name}</span>
                    <span className="text-gray-500 font-mono">{formatPercent(item.value / bs.totalAssets[yi])}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
        <div className="p-4 border-b border-gray-700 flex flex-wrap items-center justify-between gap-3">
          <div><h3 className="font-medium text-gray-200">Balance sheet detail</h3><p className="text-xs text-gray-500 mt-0.5">Common-size % = % of total assets.</p></div>
          <div className="flex rounded-lg p-0.5 bg-gray-800/80 border border-gray-600">
            <button type="button" onClick={() => setViewMode('standardized')} className={`px-3 py-1.5 rounded-md text-sm font-medium ${viewMode === 'standardized' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>Standardized</button>
            <button type="button" onClick={() => setViewMode('as-reported')} className={`px-3 py-1.5 rounded-md text-sm font-medium ${viewMode === 'as-reported' ? 'bg-blue-600 text-white' : 'text-gray-400 hover:text-gray-200'}`}>As-reported</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-900/50">
              <tr><th className="text-left p-3 text-gray-400 font-medium">Line item</th>{bs.years.map((y) => <React.Fragment key={y}><th className="text-right p-3 text-gray-400 w-24">$</th><th className="text-right p-3 text-gray-400 w-16">%</th></React.Fragment>)}</tr>
            </thead>
            <tbody>
              {viewMode === 'standardized' ? standardizedRows.map((row) => {
                const arr = row.key === 'totalLiabEquity' ? bs.totalAssets : (bs as unknown as Record<string, number[] | undefined>)[row.key];
                if (!arr) return null;
                const polarity = getPolarity(row.key, row.label, 'balance');
                const rollupItems = getStandardizedRollupItems(selectedCompany, row.key);
                const isExpanded = expandedRowKey === row.key;
                return (
                  <tr key={row.key} className={row.isTotal ? 'bg-blue-900/20' : 'hover:bg-gray-700/30'}>
                    <td className={`p-3 align-top ${row.isTotal ? 'font-bold text-gray-100' : 'text-gray-300'}`}>
                      <div className="flex items-center gap-1">
                        {rollupItems.length > 0 && (
                          <button type="button" onClick={() => setExpandedRowKey(isExpanded ? null : row.key)} className="text-gray-500 hover:text-gray-300 p-0.5 rounded" title="What's included?">
                            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                          </button>
                        )}
                        <span>{row.label}</span>
                      </div>
                      {isExpanded && rollupItems.length > 0 && (
                        <div className="text-xs text-gray-500 mt-1 pl-5 font-normal"><span className="text-gray-400">Includes:</span><ul className="list-disc list-inside mt-0.5 space-y-0.5">{rollupItems.map((item, idx) => <li key={idx}>{item}</li>)}</ul></div>
                      )}
                    </td>
                    {bs.years.map((_, i) => {
                      const val = arr[i]; const tot = bs.totalAssets[i]; const pct = tot ? val / tot : null;
                      const priorVal = arr[i + 1]; const currVal = arr[i];
                      const yoyChange = i < bs.years.length - 1 && priorVal != null && currVal != null ? getYoyChange(priorVal, currVal) : null;
                      const bigChange = yoyChange != null && (yoyChange > 0.15 || yoyChange < -0.15);
                      const good = priorVal != null && currVal != null && isYoyGood(priorVal, currVal, polarity);
                      const bad = priorVal != null && currVal != null && isYoyBad(priorVal, currVal, polarity);
                      return (
                        <React.Fragment key={i}>
                          <td className={`text-right p-3 font-mono text-gray-300 ${bigChange ? 'ring-1 ring-amber-500/50 bg-amber-500/10' : ''}`}>
                            {val != null ? formatCurrency(val) : '—'}
                            {bigChange && yoyChange != null && <span className={`block text-xs ${good === true ? 'text-emerald-400' : bad === true ? 'text-red-400' : 'text-gray-400'}`}>{currVal != null && priorVal != null && currVal >= priorVal ? '↑' : '↓'} {Math.abs(yoyChange * 100).toFixed(2)}%</span>}
                          </td>
                          <td className="text-right p-3 font-mono text-gray-500">{pct != null ? formatPercent(pct) : '—'}</td>
                        </React.Fragment>
                      );
                    })}
                  </tr>
                );
              }) : (() => {
                const data = AS_REPORTED_BALANCE_SHEET[selectedCompany];
                const allLines = data.sections.flatMap((s) => s.lines);
                const totalAssetsByYear = allLines.find((l) => /total assets/i.test(l.label) && l.label.toLowerCase() !== 'total current assets')?.values ?? bs.totalAssets;
                const tot = (i: number) => (totalAssetsByYear[i] != null && totalAssetsByYear[i] !== 0 ? totalAssetsByYear[i] : 1);
                return data.sections.map((sec, secIdx) => (
                  <React.Fragment key={secIdx}>
                    {sec.section ? <tr className="bg-gray-700/50"><td colSpan={1 + data.years.length * 2} className="p-2 text-gray-400 font-semibold text-sm uppercase">{sec.section}</td></tr> : null}
                    {sec.lines.map((line, lineIdx) => {
                      const isTotal = line.isTotal === true;
                      const polarity = getPolarity('', line.label, 'balance');
                      return (
                        <tr key={`${secIdx}-${lineIdx}`} className={isTotal ? 'bg-blue-900/20' : 'hover:bg-gray-700/30'}>
                          <td className={`p-3 ${isTotal ? 'font-bold text-gray-100' : 'text-gray-300'}`}>{line.label}</td>
                          {data.years.map((_, i) => {
                            const val = line.values[i]; const pct = tot(i) ? val / tot(i) : null;
                            const priorVal = line.values[i + 1]; const currVal = line.values[i];
                            const yoyChange = i < data.years.length - 1 && priorVal != null && currVal != null ? getYoyChange(priorVal, currVal) : null;
                            const bigChange = yoyChange != null && (yoyChange > 0.15 || yoyChange < -0.15);
                            const good = priorVal != null && currVal != null && isYoyGood(priorVal, currVal, polarity);
                            const bad = priorVal != null && currVal != null && isYoyBad(priorVal, currVal, polarity);
                            return (
                              <React.Fragment key={i}>
                                <td className={`text-right p-3 font-mono text-gray-300 ${bigChange ? 'ring-1 ring-amber-500/50 bg-amber-500/10' : ''}`}>
                                  {val != null ? formatCurrency(val) : '—'}
                                  {bigChange && yoyChange != null && <span className={`block text-xs ${good === true ? 'text-emerald-400' : bad === true ? 'text-red-400' : 'text-gray-400'}`}>{currVal != null && priorVal != null && currVal >= priorVal ? '↑' : '↓'} {Math.abs(yoyChange * 100).toFixed(2)}%</span>}
                                </td>
                                <td className={`text-right p-3 font-mono ${isTotal ? 'font-bold text-gray-200' : 'text-gray-500'}`}>{pct != null ? formatPercent(pct) : '—'}</td>
                              </React.Fragment>
                            );
                          })}
                        </tr>
                      );
                    })}
                  </React.Fragment>
                ));
              })()}
            </tbody>
          </table>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-4">Balance sheet mix by year — all companies (100% = total assets)</h3>
        <p className="text-xs text-gray-500 mb-3">Horizontal bars: each row is one company-year. Compare asset composition and capital structure across LHX, NOC, RTX and all years.</p>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-xs font-medium text-gray-400 mb-2">Asset composition</h4>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={balanceMixAllCompanies} layout="vertical" margin={{ top: 4, right: 8, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={10} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} width={72} />
                <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => [`${Number(v).toFixed(1)}%`, '']} />
                <Legend wrapperStyle={{ fontSize: 9 }} />
                {assetKeys.map((k, i) => <Bar key={k} dataKey={k} stackId="assets" fill={assetColors[i]} name={k} radius={i === assetKeys.length - 1 ? [0, 2, 2, 0] : 0} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div>
            <h4 className="text-xs font-medium text-gray-400 mb-2">Capital structure</h4>
            <ResponsiveContainer width="100%" height={380}>
              <BarChart data={balanceMixAllCompanies} layout="vertical" margin={{ top: 4, right: 8, left: 4, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
                <XAxis type="number" stroke="#9ca3af" fontSize={10} domain={[0, 100]} tickFormatter={(v) => `${v}%`} />
                <YAxis type="category" dataKey="name" stroke="#9ca3af" fontSize={10} width={72} />
                <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => [`${Number(v).toFixed(1)}%`, '']} />
                <Legend wrapperStyle={{ fontSize: 9 }} />
                {capKeys.map((k, i) => <Bar key={k} dataKey={k} stackId="cap" fill={capColors[i]} name={k} radius={i === capKeys.length - 1 ? [0, 2, 2, 0] : 0} />)}
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}

function SegmentsTab({ selectedCompany }: { selectedCompany: CompanyTicker }) {
  const data = SEGMENTS_FULL[selectedCompany];
  const company = companies[selectedCompany];
  const { years, segmentDescriptions, operating, geographic, capexDa, segmentAssets } = data;
  const fmt = (n: number) => n >= 0 ? `$${n.toLocaleString('en-US', { maximumFractionDigits: 0 })}` : `($${Math.abs(n).toLocaleString('en-US', { maximumFractionDigits: 0 })})`;
  const formatCurrencyShort = (n: number) => n >= 1000 ? `$${(n / 1000).toFixed(1)}B` : `$${n}M`;

  const segmentBarData = useMemo(() => operating.map((s, i) => ({ segment: s.name, revenue: s.revenue[0] ?? 0, operatingIncome: s.operatingIncome[0] ?? 0, margin: s.revenue[0] && s.revenue[0] !== 0 && s.operatingIncome[0] != null ? (s.operatingIncome[0] / s.revenue[0]) * 100 : 0, fill: COLORS[i % COLORS.length] })), [operating]);
  const geoPieData = useMemo(() => geographic.revenue.map((r) => ({ name: r.label, value: r.values[0] ?? 0 })).filter((d) => d.value > 0), [geographic.revenue]);
  const capexBarData = useMemo(() => capexDa.capexBySegment.map((row, i) => ({ name: row.name, capEx: row.values[0] ?? 0, fill: COLORS[i % COLORS.length] })), [capexDa.capexBySegment]);

  const Section = ({ title, icon: Icon, children }: { title: string; icon?: React.ElementType; children: React.ReactNode }) => (
    <div className="bg-gray-800/50 rounded-xl border border-gray-700 overflow-hidden shadow-lg">
      <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-700 bg-gradient-to-r from-gray-800/80 to-gray-800/40">
        {Icon && <div className="w-10 h-10 rounded-lg bg-gray-700/80 flex items-center justify-center text-blue-400"><Icon size={20} /></div>}
        <h3 className="text-base font-semibold text-gray-100">{title}</h3>
      </div>
      {children}
    </div>
  );

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-100">Segment analysis</h2>
          <p className="text-gray-400 mt-1">{company.name} ({selectedCompany}) — product lines, geography, and capital allocation</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-800/80 border border-gray-700" style={{ borderColor: `${company.color}40` }}>
          <LayoutGrid size={20} style={{ color: company.color }} />
          <span className="text-sm font-medium text-gray-200">Segmented financials</span>
        </div>
      </div>

      {SEGMENT_ABBREVIATIONS[selectedCompany] != null && (
        <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-4">
          <h3 className="text-sm font-semibold text-gray-300 mb-2 uppercase tracking-wide">Segment abbreviations</h3>
          <p className="text-sm text-gray-400">
            {SEGMENT_ABBREVIATIONS[selectedCompany]!.map(({ abbr, full }) => (
              <span key={abbr} className="inline-block mr-4 mb-1">
                <span className="font-mono font-medium text-gray-200">{abbr}</span>
                <span className="text-gray-500 mx-1">=</span>
                <span className="text-gray-300">{full}</span>
              </span>
            ))}
          </p>
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-xl border border-gray-700 bg-gradient-to-br from-gray-800/60 to-gray-800/30 p-6">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wide">Revenue by segment ({years[0]})</h3>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={segmentBarData} layout="vertical" margin={{ left: 8, right: 24 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" horizontal={false} />
              <XAxis type="number" stroke="#9ca3af" fontSize={11} tickFormatter={(v) => formatCurrencyShort(v)} />
              <YAxis type="category" dataKey="segment" stroke="#9ca3af" fontSize={11} width={120} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => [fmt(v), '']} />
              <Bar dataKey="revenue" name="Revenue" radius={[0, 4, 4, 0]}>{segmentBarData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="rounded-xl border border-gray-700 bg-gray-800/50 p-5">
          <h3 className="text-sm font-semibold text-gray-300 mb-4 uppercase tracking-wide">Segment mix at a glance</h3>
          <ul className="space-y-3">
            {operating.map((seg, i) => {
              const rev = seg.revenue[0] ?? 0;
              const total = operating.reduce((s, x) => s + (x.revenue[0] ?? 0), 0);
              const pct = total > 0 ? (rev / total) * 100 : 0;
              return (
                <li key={seg.name} className="flex items-center gap-3">
                  <div className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-medium text-gray-200 truncate">{seg.name}</div>
                    <div className="text-xs text-gray-500">{formatCurrencyShort(rev)} · {pct.toFixed(1)}% of total</div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <Section title="Segment descriptions" icon={FileText}>
        <div className="p-5">
          <div className="grid md:grid-cols-2 gap-4">
            {segmentDescriptions.map((s, i) => (
              <div key={s.name} className="rounded-lg border border-gray-700 bg-gray-900/50 p-4 flex gap-3" style={{ borderLeftColor: COLORS[i % COLORS.length], borderLeftWidth: 4 }}>
                <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold text-gray-200" style={{ backgroundColor: `${COLORS[i % COLORS.length]}30` }}>{i + 1}</div>
                <div>
                  <div className="font-semibold text-gray-200 mb-1">{s.name}</div>
                  <p className="text-sm text-gray-400 leading-relaxed">{s.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section title="Operating segment revenue & operating income (3-year)" icon={TrendingUp}>
        <div className="p-5">
          <div className="overflow-x-auto -mx-5 px-5">
            <table className="w-full text-sm min-w-[600px]">
              <thead><tr className="border-b border-gray-600 bg-gray-800/80"><th className="text-left p-4 text-gray-300 font-medium">Segment</th>{years.map((y) => <th key={y} className="text-right p-4 text-gray-400 font-medium">Revenue {y}</th>)}{years.map((y) => <th key={`oi-${y}`} className="text-right p-4 text-gray-400 font-medium">Op. income {y}</th>)}<th className="text-right p-4 text-gray-400 font-medium">Margin (LTM)</th></tr></thead>
              <tbody>{operating.map((seg, idx) => { const rev = seg.revenue[0]; const op = seg.operatingIncome[0]; const margin = rev != null && rev !== 0 && op != null ? op / rev : null; return (<tr key={seg.name} className="border-b border-gray-700/80 hover:bg-gray-700/30"><td className="p-4 text-gray-200 font-medium"><span className="inline-block w-2 h-2 rounded-full mr-2 align-middle" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />{seg.name}</td>{years.map((_, i) => <td key={i} className="text-right p-4 font-mono text-gray-300">{seg.revenue[i] != null && seg.revenue[i] !== 0 ? fmt(seg.revenue[i]) : '—'}</td>)}{years.map((_, i) => <td key={i} className="text-right p-4 font-mono text-gray-300">{seg.operatingIncome[i] != null ? fmt(seg.operatingIncome[i]) : '—'}</td>)}<td className="text-right p-4 font-mono text-gray-300">{margin != null ? `${(margin * 100).toFixed(2)}%` : '—'}</td></tr>); })}</tbody>
            </table>
          </div>
        </div>
      </Section>

      <div className="grid lg:grid-cols-2 gap-6">
        <Section title="Geographic revenue & long-lived assets" icon={LayoutGrid}>
          <div className="p-5">
            {geoPieData.length > 0 && (
              <div className="mb-5 min-h-[260px]">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                    <Pie data={geoPieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={2} label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine>
                      {geoPieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip formatter={(v: number) => [formatCurrencyShort(v), 'Revenue']} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm"><thead><tr className="border-b border-gray-600 bg-gray-800/80"><th className="text-left p-3 text-gray-300 font-medium">Line</th>{years.map((y) => <th key={y} className="text-right p-3 text-gray-400 font-medium">{y}</th>)}</tr></thead><tbody>
                {geographic.revenue.map((r) => <tr key={r.label} className="border-b border-gray-700/80"><td className="p-3 text-gray-300">Revenue — {r.label}</td>{years.map((_, i) => <td key={i} className="text-right p-3 font-mono text-gray-300">{fmt(r.values[i] ?? 0)}</td>)}</tr>)}
                {geographic.longLivedAssets.length > 0 && geographic.longLivedAssets.map((a) => <tr key={a.label} className="border-b border-gray-700/80"><td className="p-3 text-gray-300">Long-lived assets — {a.label}</td>{years.map((_, i) => <td key={i} className="text-right p-3 font-mono text-gray-300">{fmt(a.values[i] ?? 0)}</td>)}</tr>)}
              </tbody></table>
            </div>
          </div>
        </Section>
        <Section title="CapEx by segment" icon={DollarSign}>
          <div className="p-5">
            <div className="mb-5 min-h-[280px]">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={capexBarData} margin={{ top: 16, right: 16, left: 16, bottom: 16 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
                  <YAxis stroke="#9ca3af" fontSize={11} tickFormatter={(v) => `$${v}M`} />
                  <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => [fmt(v), 'CapEx']} />
                  <Bar dataKey="capEx" name="CapEx" radius={[4, 4, 0, 0]}>{capexBarData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm"><thead><tr className="border-b border-gray-600 bg-gray-800/80"><th className="text-left p-3 text-gray-300 font-medium">Line</th>{years.map((y) => <th key={y} className="text-right p-3 text-gray-400 font-medium">{y}</th>)}</tr></thead><tbody>
                {capexDa.capexBySegment.map((row) => <tr key={row.name} className="border-b border-gray-700/80"><td className="p-3 text-gray-300">CapEx — {row.name}</td>{years.map((_, i) => <td key={i} className="text-right p-3 font-mono text-gray-300">{fmt(row.values[i] ?? 0)}</td>)}</tr>)}
                <tr className="border-b border-gray-700/80 bg-gray-700/30"><td className="p-3 text-gray-200 font-medium">CapEx — Total</td>{capexDa.capexTotal.map((v, i) => <td key={i} className="text-right p-3 font-mono text-gray-200">{fmt(v)}</td>)}</tr>
                <tr className="border-b border-gray-700/80"><td className="p-3 text-gray-300">D&A — Total</td>{capexDa.daTotal.map((v, i) => <td key={i} className="text-right p-3 font-mono text-gray-300">{fmt(v)}</td>)}</tr>
                {capexDa.longLivedAssetsTotal != null && <tr className="border-b border-gray-700/80"><td className="p-3 text-gray-300">Long-lived assets (total)</td>{capexDa.longLivedAssetsTotal.map((v, i) => <td key={i} className="text-right p-3 font-mono text-gray-300">{fmt(v)}</td>)}</tr>}
              </tbody></table>
            </div>
          </div>
        </Section>
      </div>

      <Section title="Segment assets (balance sheet by segment)" icon={Scale}>
        <div className="p-5">
          {segmentAssets == null ? <p className="text-sm text-gray-500">Segment assets are not used by the CODM for segment reporting; not disclosed.</p> : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm"><thead><tr className="border-b border-gray-600 bg-gray-800/80"><th className="text-left p-4 text-gray-300 font-medium">Segment / Total</th>{data.years.slice(0, 2).map((y) => <th key={y} className="text-right p-4 text-gray-400 font-medium">{y}</th>)}</tr></thead><tbody>{segmentAssets.map((row) => <tr key={row.name} className="border-b border-gray-700/80"><td className={`p-4 ${/total/i.test(row.name) ? 'font-medium text-gray-200' : 'text-gray-300'}`}>{row.name}</td>{row.values.map((v, i) => <td key={i} className="text-right p-4 font-mono text-gray-300">{fmt(v)}</td>)}</tr>)}</tbody></table>
            </div>
          )}
        </div>
      </Section>

      <p className="text-sm text-gray-500 text-center">All figures $M. Source: 10-K segment and geographic tables.</p>
    </div>
  );
}

function RatiosTab({ selectedCompany }: { selectedCompany: CompanyTicker }) {
  const company = companies[selectedCompany];
  const r = calculateRatios(company);
  const allRatios = useMemo(() => (['LHX', 'NOC', 'RTX'] as CompanyTicker[]).map((t) => ({ ticker: t, ...calculateRatios(companies[t]), color: companies[t].color })), []);
  const radarData = useMemo(() => [
    { metric: 'Profit', value: Math.min(100, r.netMargin * 1000), fullMark: 100 },
    { metric: 'Liquid', value: Math.min(100, r.currentRatio * 50), fullMark: 100 },
    { metric: 'Effic', value: Math.min(100, r.assetTurnover * 200), fullMark: 100 },
    { metric: 'Lever', value: Math.min(100, Math.max(0, 100 - r.debtToEquity * 40)), fullMark: 100 },
    { metric: 'Return', value: Math.min(100, r.roe * 500), fullMark: 100 },
  ], [r]);
  const is = company.incomeStatement;
  const bs = company.balanceSheet;
  const rev = is.revenue[0];
  const ni = is.netIncome[0];
  const ta = bs.totalAssets[0];
  const te = bs.totalEquity[0];
  const tl = bs.totalLiabilities[0];
  const ca = bs.totalCurrentAssets[0];
  const cl = bs.totalCurrentLiabilities[0];
  const eqMult = r.equityMultiplier;
  const ratioMeta: Record<string, { formula: string; meaning: string }> = {
    grossMargin: { formula: 'Gross Profit ÷ Revenue', meaning: 'Percent of revenue left after cost of goods sold; higher means stronger pricing or lower production cost.' },
    operatingMargin: { formula: 'Operating Income (EBIT) ÷ Revenue', meaning: 'Profit from core operations before interest and taxes; reflects operating efficiency.' },
    netMargin: { formula: 'Net Income ÷ Revenue', meaning: 'Profit after all expenses and taxes; bottom-line profitability per dollar of sales.' },
    roa: { formula: 'Net Income ÷ Total Assets', meaning: 'How well the company uses its assets to earn profit; higher is better.' },
    roe: { formula: 'Net Income ÷ Total Equity', meaning: 'Return earned on shareholders’ equity; key measure of profitability for equity investors.' },
    currentRatio: { formula: 'Total Current Assets ÷ Total Current Liabilities', meaning: 'Ability to pay short-term obligations; above 1 means current assets cover current liabilities.' },
    debtToEquity: { formula: 'Total Liabilities ÷ Total Equity', meaning: 'How much debt is used relative to equity; higher means more financial leverage and risk.' },
    debtToAssets: { formula: 'Total Liabilities ÷ Total Assets', meaning: 'Share of assets financed by debt; higher means more leverage.' },
    assetTurnover: { formula: 'Revenue ÷ Total Assets', meaning: 'Revenue generated per dollar of assets; measures asset efficiency.' },
    equityMultiplier: { formula: 'Total Assets ÷ Total Equity', meaning: 'Leverage: how many dollars of assets per dollar of equity; part of DuPont ROE decomposition.' },
    revenueGrowth: { formula: '(Revenue this year − Revenue prior year) ÷ Revenue prior year', meaning: 'Year-over-year revenue growth; positive indicates top-line expansion.' },
    netIncomeGrowth: { formula: '(Net Income this year − Net Income prior year) ÷ Net Income prior year', meaning: 'Year-over-year bottom-line growth; can be volatile.' },
  };
  const buildCalculation = (key: keyof typeof ratioMeta): string => {
    switch (key) {
      case 'grossMargin': return rev ? `${formatCurrency(is.grossProfit[0])} ÷ ${formatCurrency(rev)} = ${formatPercent(r.grossMargin)}` : '—';
      case 'operatingMargin': return rev ? `${formatCurrency(is.operatingIncome[0])} ÷ ${formatCurrency(rev)} = ${formatPercent(r.operatingMargin)}` : '—';
      case 'netMargin': return rev ? `${formatCurrency(ni)} ÷ ${formatCurrency(rev)} = ${formatPercent(r.netMargin)}` : '—';
      case 'roa': return ta ? `${formatCurrency(ni)} ÷ ${formatCurrency(ta)} = ${formatPercent(r.roa)}` : '—';
      case 'roe': return te ? `${formatCurrency(ni)} ÷ ${formatCurrency(te)} = ${formatPercent(r.roe)}` : '—';
      case 'currentRatio': return cl ? `${formatCurrency(ca)} ÷ ${formatCurrency(cl)} = ${formatRatio(r.currentRatio)}` : '—';
      case 'debtToEquity': return te ? `${formatCurrency(tl)} ÷ ${formatCurrency(te)} = ${formatRatio(r.debtToEquity)}` : '—';
      case 'debtToAssets': return ta ? `${formatCurrency(tl)} ÷ ${formatCurrency(ta)} = ${formatPercent(r.debtToAssets)}` : '—';
      case 'assetTurnover': return ta ? `${formatCurrency(rev)} ÷ ${formatCurrency(ta)} = ${formatRatio(r.assetTurnover)}` : '—';
      case 'equityMultiplier': return te ? `${formatCurrency(ta)} ÷ ${formatCurrency(te)} = ${formatRatio(r.equityMultiplier)}` : '—';
      case 'revenueGrowth': return is.revenue[1] ? `(${formatCurrency(rev)} − ${formatCurrency(is.revenue[1])}) ÷ ${formatCurrency(is.revenue[1])} = ${formatPercent(r.revenueGrowth)}` : '—';
      case 'netIncomeGrowth': return is.netIncome[1] ? `(${formatCurrency(ni)} − ${formatCurrency(is.netIncome[1])}) ÷ ${formatCurrency(is.netIncome[1])} = ${formatPercent(r.netIncomeGrowth)}` : '—';
      default: return '';
    }
  };
  const RatioCard = ({ label, value, format, benchmark, comparison, formula, meaning, calculation }: { label: string; value: number; format: (v: number) => string; benchmark?: { low: number; high: number }; comparison?: keyof typeof r; formula?: string; meaning?: string; calculation?: string }) => {
    let status: 'good' | 'warn' | 'bad' | 'neutral' = 'neutral';
    if (benchmark) {
      if (format === formatPercent) { if (value >= benchmark.high) status = 'good'; else if (value >= benchmark.low) status = 'warn'; else status = 'bad'; }
      else { if (value >= benchmark.low && value <= benchmark.high) status = 'good'; else status = 'warn'; }
    }
    return (
      <div className={`bg-gray-900/50 rounded-lg p-4 border-l-2 ${status === 'good' ? 'border-green-500' : status === 'warn' ? 'border-yellow-500' : status === 'bad' ? 'border-red-500' : 'border-gray-600'}`}>
        <div className="text-xs text-gray-500 mb-1">{label}</div>
        <div className="text-2xl font-bold font-mono text-gray-100">{format(value)}</div>
        {(formula ?? meaning ?? calculation) && (
          <div className="mt-2 pt-2 border-t border-gray-700/80 space-y-1">
            {formula && <div className="text-xs font-mono text-gray-500">Formula: {formula}</div>}
            {calculation && <div className="text-xs font-mono text-blue-300/90">How we got it: {calculation}</div>}
            {meaning && <div className="text-xs text-gray-500">{meaning}</div>}
          </div>
        )}
        {comparison && allRatios.filter((x) => x.ticker !== selectedCompany).map((x) => <span key={x.ticker} className="inline-block mt-2 mr-2 text-xs px-2 py-0.5 rounded" style={{ backgroundColor: `${x.color}20`, color: x.color }}>{x.ticker}: {format(x[comparison])}</span>)}
      </div>
    );
  };
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl font-bold" style={{ color: company.color }}>{company.ticker}</span>
        <span className="text-gray-400">{company.name} — Financial Ratios (latest: {company.incomeStatement.years[0]})</span>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Financial Health Overview</h3>
          <ResponsiveContainer width="100%" height={220}>
            <RadarChart data={radarData}><PolarGrid stroke="#374151" /><PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 11 }} /><Radar dataKey="value" stroke={company.color} fill={company.color} fillOpacity={0.3} /></RadarChart>
          </ResponsiveContainer>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">DuPont Analysis</h3>
          <div className="flex items-center justify-center gap-2 flex-wrap py-4">
            <div className="text-center p-3 rounded-lg bg-gray-900/50"><div className="text-lg font-bold font-mono text-gray-100">{formatPercent(r.netMargin)}</div><div className="text-xs text-gray-500">Net Margin</div></div>
            <span className="text-xl text-gray-500">×</span>
            <div className="text-center p-3 rounded-lg bg-gray-900/50"><div className="text-lg font-bold font-mono text-gray-100">{formatRatio(r.assetTurnover)}</div><div className="text-xs text-gray-500">Asset Turn</div></div>
            <span className="text-xl text-gray-500">×</span>
            <div className="text-center p-3 rounded-lg bg-gray-900/50"><div className="text-lg font-bold font-mono text-gray-100">{formatRatio(eqMult)}</div><div className="text-xs text-gray-500">Eq. Mult</div></div>
            <span className="text-xl text-gray-500">=</span>
            <div className="text-center p-3 rounded-lg bg-blue-900/30 border border-blue-500/50"><div className="text-lg font-bold font-mono text-blue-400">{formatPercent(r.roe)}</div><div className="text-xs text-gray-500">ROE</div></div>
          </div>
          <div className="mt-3 pt-3 border-t border-gray-700 text-xs text-gray-500 space-y-1">
            <span className="font-mono text-gray-400">ROE = Net Margin × Asset Turnover × Equity Multiplier.</span> DuPont breaks ROE into profitability (margin), efficiency (turnover), and leverage (assets/equity).
            <div className="mt-1.5 font-mono text-blue-300/90">How we got it: Asset Turnover = {formatCurrency(rev)} ÷ {formatCurrency(ta)} = {formatRatio(r.assetTurnover)} · Equity Mult. = {formatCurrency(ta)} ÷ {formatCurrency(te)} = {formatRatio(eqMult)}</div>
          </div>
        </div>
      </div>
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Profitability</h4>
          <div className="space-y-3">
            <RatioCard label="Gross Margin" value={r.grossMargin} format={formatPercent} benchmark={{ low: 0.2, high: 0.25 }} comparison="grossMargin" formula={ratioMeta.grossMargin.formula} meaning={ratioMeta.grossMargin.meaning} calculation={buildCalculation('grossMargin')} />
            <RatioCard label="Operating Margin" value={r.operatingMargin} format={formatPercent} benchmark={{ low: 0.07, high: 0.1 }} comparison="operatingMargin" formula={ratioMeta.operatingMargin.formula} meaning={ratioMeta.operatingMargin.meaning} calculation={buildCalculation('operatingMargin')} />
            <RatioCard label="Net Margin" value={r.netMargin} format={formatPercent} benchmark={{ low: 0.05, high: 0.08 }} comparison="netMargin" formula={ratioMeta.netMargin.formula} meaning={ratioMeta.netMargin.meaning} calculation={buildCalculation('netMargin')} />
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Returns</h4>
          <div className="space-y-3">
            <RatioCard label="Return on Assets" value={r.roa} format={formatPercent} benchmark={{ low: 0.03, high: 0.06 }} comparison="roa" formula={ratioMeta.roa.formula} meaning={ratioMeta.roa.meaning} calculation={buildCalculation('roa')} />
            <RatioCard label="Return on Equity" value={r.roe} format={formatPercent} benchmark={{ low: 0.1, high: 0.2 }} comparison="roe" formula={ratioMeta.roe.formula} meaning={ratioMeta.roe.meaning} calculation={buildCalculation('roe')} />
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Efficiency</h4>
          <div className="space-y-3">
            <RatioCard label="Asset Turnover" value={r.assetTurnover} format={formatRatio} comparison="assetTurnover" formula={ratioMeta.assetTurnover.formula} meaning={ratioMeta.assetTurnover.meaning} calculation={buildCalculation('assetTurnover')} />
            <RatioCard label="Equity Multiplier" value={r.equityMultiplier} format={formatRatio} comparison="equityMultiplier" formula={ratioMeta.equityMultiplier.formula} meaning={ratioMeta.equityMultiplier.meaning} calculation={buildCalculation('equityMultiplier')} />
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Liquidity</h4>
          <div className="space-y-3">
            <RatioCard label="Current Ratio" value={r.currentRatio} format={formatRatio} benchmark={{ low: 1.0, high: 2.0 }} comparison="currentRatio" formula={ratioMeta.currentRatio.formula} meaning={ratioMeta.currentRatio.meaning} calculation={buildCalculation('currentRatio')} />
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Leverage</h4>
          <div className="space-y-3">
            <RatioCard label="Debt-to-Equity" value={r.debtToEquity} format={formatRatio} comparison="debtToEquity" formula={ratioMeta.debtToEquity.formula} meaning={ratioMeta.debtToEquity.meaning} calculation={buildCalculation('debtToEquity')} />
            <RatioCard label="Debt-to-Assets" value={r.debtToAssets} format={formatPercent} comparison="debtToAssets" formula={ratioMeta.debtToAssets.formula} meaning={ratioMeta.debtToAssets.meaning} calculation={buildCalculation('debtToAssets')} />
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Growth (YoY)</h4>
          <div className="space-y-3">
            <RatioCard label="Revenue Growth" value={r.revenueGrowth} format={formatPercent} comparison="revenueGrowth" formula={ratioMeta.revenueGrowth.formula} meaning={ratioMeta.revenueGrowth.meaning} calculation={buildCalculation('revenueGrowth')} />
            <RatioCard label="Net Income Growth" value={r.netIncomeGrowth} format={formatPercent} comparison="netIncomeGrowth" formula={ratioMeta.netIncomeGrowth.formula} meaning={ratioMeta.netIncomeGrowth.meaning} calculation={buildCalculation('netIncomeGrowth')} />
          </div>
        </div>
      </div>
    </div>
  );
}

type DcfInputs = {
  revenueGrowth: number;
  operatingMargin: number;
  wacc: number;
  terminalGrowth: number;
  taxRate: number;
  depRate: number | null;
  capexRate: number | null;
  nwcRate: number | null;
  projectionYears: number;
  sharesOutstanding: number;
  terminalType: 'gordon' | 'exitMultiple';
  exitMultipleType: 'EV/EBIT' | 'EV/EBITDA';
  exitMultipleValue: number;
};

function DCFTab({ selectedCompany, dcfInputs, setDcfInputs }: { selectedCompany: CompanyTicker; dcfInputs: DcfInputs; setDcfInputs: (x: DcfInputs) => void }) {
  const company = companies[selectedCompany];
  const is = company.incomeStatement;
  const bs = company.balanceSheet;
  const medians = useMemo(() => getHistoricalMedians(selectedCompany), [selectedCompany]);
  const depRate = dcfInputs.depRate ?? medians.daPct;
  const capexRate = dcfInputs.capexRate ?? medians.capexPct;
  const nwcRate = dcfInputs.nwcRate ?? medians.nwcPct;

  const baseRevenue = is.revenue[0];
  const projections: { year: number; revenue: number; ebit: number; ebitda: number; nopat: number; da: number; capex: number; deltaNwc: number; fcff: number; pvFcff: number }[] = [];
  let currentRevenue = baseRevenue;
  let prevNwc = baseRevenue * nwcRate;
  for (let year = 1; year <= dcfInputs.projectionYears; year++) {
    currentRevenue *= 1 + dcfInputs.revenueGrowth;
    const ebit = currentRevenue * dcfInputs.operatingMargin;
    const nopat = ebit * (1 - dcfInputs.taxRate);
    const da = currentRevenue * depRate;
    const capex = currentRevenue * capexRate;
    const nwc = currentRevenue * nwcRate;
    const deltaNwc = nwc - prevNwc;
    prevNwc = nwc;
    const fcff = nopat + da - capex - deltaNwc;
    const pvFcff = fcff / Math.pow(1 + dcfInputs.wacc, year);
    const ebitda = ebit + da;
    projections.push({ year, revenue: currentRevenue, ebit, ebitda, nopat, da, capex, deltaNwc, fcff, pvFcff });
  }
  const last = projections[projections.length - 1];
  const lastFcff = last.fcff;
  const terminalValue = dcfInputs.terminalType === 'gordon'
    ? (lastFcff * (1 + dcfInputs.terminalGrowth)) / (dcfInputs.wacc - dcfInputs.terminalGrowth)
    : dcfInputs.exitMultipleType === 'EV/EBIT'
      ? last.ebit * dcfInputs.exitMultipleValue
      : last.ebitda * dcfInputs.exitMultipleValue;
  const pvTerminalValue = terminalValue / Math.pow(1 + dcfInputs.wacc, dcfInputs.projectionYears);
  const pvFcffSum = projections.reduce((s, p) => s + p.pvFcff, 0);
  const enterpriseValue = pvFcffSum + pvTerminalValue;
  const bsExt = bs as BalanceSheetBase & { shortTermDebt?: number[]; currentDebtPortion?: number[] };
  const netDebt = bs.longTermDebt[0] + (bsExt.shortTermDebt?.[0] ?? 0) + (bsExt.currentDebtPortion?.[0] ?? 0) - bs.cash[0];
  const equityValue = enterpriseValue - netDebt;
  const sharePrice = dcfInputs.sharesOutstanding > 0 ? equityValue / dcfInputs.sharesOutstanding : 0;

  const sanity = useMemo(() => ({
    fcffMargins: projections.map((p) => p.revenue > 0 ? p.fcff / p.revenue : 0),
    reinvestmentRates: projections.map((p) => p.nopat !== 0 ? (p.capex - p.da + p.deltaNwc) / p.nopat : 0),
    impliedEvEbit: last.ebit !== 0 ? enterpriseValue / last.ebit : 0,
    impliedEvEbitda: last.ebitda !== 0 ? enterpriseValue / last.ebitda : 0,
  }), [projections, enterpriseValue, last.ebit, last.ebitda]);

  const waccRange = [-0.02, -0.01, 0, 0.01, 0.02].map((d) => dcfInputs.wacc + d);
  const growthRange = [-0.01, -0.005, 0, 0.005, 0.01].map((d) => dcfInputs.terminalGrowth + d);
  const sensitivity = waccRange.map((w) => growthRange.map((g) => {
    if (dcfInputs.terminalType === 'gordon' && w <= g) return null;
    const tv = dcfInputs.terminalType === 'gordon'
      ? (lastFcff * (1 + g)) / (w - g)
      : dcfInputs.exitMultipleType === 'EV/EBIT' ? last.ebit * dcfInputs.exitMultipleValue : last.ebitda * dcfInputs.exitMultipleValue;
    const pvTv = tv / Math.pow(1 + w, dcfInputs.projectionYears);
    const pvCf = projections.reduce((s, p, i) => s + p.fcff / Math.pow(1 + w, i + 1), 0);
    return ((pvCf + pvTv) - netDebt) / dcfInputs.sharesOutstanding;
  }));
  const chartData = projections.map((p) => ({ year: `Y${p.year}`, fcff: p.fcff, pvFcff: p.pvFcff }));
  const update = (key: keyof DcfInputs, value: number | null) => setDcfInputs({ ...dcfInputs, [key]: value });
  const updateTerminal = (terminalType: DcfInputs['terminalType'], exitMultipleType?: DcfInputs['exitMultipleType'], exitMultipleValue?: number) =>
    setDcfInputs({ ...dcfInputs, terminalType, ...(exitMultipleType != null && { exitMultipleType }), ...(exitMultipleValue != null && { exitMultipleValue }) });
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-2">
        <span className="text-2xl font-bold" style={{ color: company.color }}>{company.ticker}</span>
        <span className="text-gray-400">DCF Valuation Model</span>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="col-span-2 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
          <div className="text-sm text-gray-400 uppercase tracking-wide">Implied Share Price</div>
          <div className="text-4xl font-bold text-blue-400">${sharePrice.toFixed(2)}</div>
          <div className="text-sm text-gray-500 mt-1">Based on {formatPercent(dcfInputs.wacc)} WACC, {formatPercent(dcfInputs.terminalGrowth)} terminal growth</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-xs text-gray-500 uppercase">Enterprise Value</div>
          <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(enterpriseValue, true)}</div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="text-xs text-gray-500 uppercase">Equity Value</div>
          <div className="text-xl font-bold text-gray-100 font-mono">{formatCurrency(equityValue, true)}</div>
        </div>
      </div>
      <details className="bg-gray-800/30 rounded-lg border border-gray-700 overflow-hidden">
        <summary className="text-sm font-medium text-gray-300 px-4 py-3 cursor-pointer list-none [&::-webkit-details-marker]:hidden">How this DCF works (click to expand)</summary>
        <div className="px-4 pb-4 pt-1 text-xs text-gray-400 space-y-2 border-t border-gray-700">
          <p><strong className="text-gray-300">1) Base:</strong> Start from latest-year revenue ({formatCurrency(is.revenue[0], true)}, {company.incomeStatement.years[0]}). All figures in $M.</p>
          <p><strong className="text-gray-300">2) Project {dcfInputs.projectionYears} years:</strong> Revenue × (1 + growth). EBIT = Revenue × operating margin. NOPAT = EBIT × (1 − tax rate). D&A, CapEx, NWC use historical medians from statements (or your override %). FCFF = NOPAT + D&A − CapEx − ΔNWC.</p>
          <p><strong className="text-gray-300">3) Terminal value:</strong> {dcfInputs.terminalType === 'gordon' ? `Gordon growth: TV = (last FCFF × (1 + g)) ÷ (WACC − g).` : `Exit multiple: TV = Y5 ${dcfInputs.exitMultipleType} × ${dcfInputs.exitMultipleValue}.`} Discount TV to today at WACC.</p>
          <p><strong className="text-gray-300">4) Enterprise value:</strong> Sum of PV of each year’s FCFF + PV of terminal value.</p>
          <p><strong className="text-gray-300">5) Equity value:</strong> EV − net debt. Net debt = long-term debt + short-term debt + current portion of debt − cash (from latest balance sheet).</p>
          <p><strong className="text-gray-300">6) Share price:</strong> Equity value ÷ shares outstanding ({dcfInputs.sharesOutstanding}M).</p>
          <p className="text-gray-500">D&A%, CapEx%, NWC% default to historical medians from cash flow and balance sheet. Override in Assumptions to use custom %.</p>
        </div>
      </details>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-sm font-medium text-gray-300">Assumptions</h3>
            <button type="button" onClick={() => setDcfInputs(getDefaultDcfInputs(selectedCompany))} className="text-xs px-2 py-1 rounded bg-gray-700 text-gray-300 hover:bg-gray-600">Use {selectedCompany} defaults</button>
          </div>
          <div className="space-y-3">
            {[
              { label: 'Revenue Growth', key: 'revenueGrowth' as const, unit: '%', mult: 100, hint: `Historical: ${is.revenue[1] ? formatPercent((is.revenue[0] - is.revenue[1]) / is.revenue[1]) : '—'}` },
              { label: 'Operating Margin', key: 'operatingMargin' as const, unit: '%', mult: 100, hint: `Historical: ${formatPercent(is.operatingIncome[0] / is.revenue[0])}` },
              { label: 'Tax Rate', key: 'taxRate' as const, unit: '%', mult: 100, hint: `Median: ${formatPercent(medians.taxRate)}` },
              { label: 'WACC', key: 'wacc' as const, unit: '%', mult: 100 },
              { label: 'Terminal Growth', key: 'terminalGrowth' as const, unit: '%', mult: 100 },
              { label: 'Shares (M)', key: 'sharesOutstanding' as const, unit: 'M', mult: 1, hint: `Default: ${SHARES_OUTSTANDING[selectedCompany]}M` },
            ].map((input) => (
              <div key={input.key}>
                <label className="block text-xs text-gray-500 mb-1">{input.label}</label>
                <div className="flex items-center gap-2">
                  <input type="number" value={((dcfInputs[input.key] as number) * input.mult).toFixed(input.mult === 100 ? 1 : 0)} onChange={(e) => update(input.key, parseFloat(e.target.value) / input.mult)} step={input.mult === 100 ? 0.5 : 1} className="flex-1 bg-gray-900/50 border border-gray-700 rounded px-2 py-1 text-sm font-mono text-gray-200" />
                  <span className="text-gray-500 text-sm w-6">{input.unit}</span>
                </div>
                {input.hint && <div className="text-xs text-gray-600 mt-0.5">{input.hint}</div>}
              </div>
            ))}
            <div className="border-t border-gray-700 pt-3 mt-2">
              <div className="text-xs text-gray-500 mb-2">Override (or use historical median)</div>
              {[
                { label: 'D&A % of revenue', key: 'depRate' as const, current: depRate },
                { label: 'CapEx % of revenue', key: 'capexRate' as const, current: capexRate },
                { label: 'NWC % of revenue', key: 'nwcRate' as const, current: nwcRate },
              ].map(({ label, key, current }) => (
                <div key={key} className="flex items-center gap-2 mb-2">
                  <span className="text-xs text-gray-500 w-24">{label}</span>
                  <input type="number" step={0.5} value={dcfInputs[key] != null ? ((dcfInputs[key] as number) * 100).toFixed(1) : ''} placeholder={`${(current * 100).toFixed(1)} (hist)`} onChange={(e) => { const v = e.target.value; update(key, v === '' ? null : parseFloat(v) / 100); }} className="flex-1 bg-gray-900/50 border border-gray-700 rounded px-2 py-1 text-sm font-mono text-gray-200 w-20" />
                  <span className="text-gray-500 text-xs">%</span>
                  <button type="button" onClick={() => update(key, null)} className="text-xs text-blue-400 hover:text-blue-300">Use hist.</button>
                </div>
              ))}
            </div>
            <div className="border-t border-gray-700 pt-3 mt-2">
              <div className="text-xs text-gray-500 mb-2">Terminal value</div>
              <div className="flex flex-wrap gap-2 mb-2">
                <button type="button" onClick={() => updateTerminal('gordon')} className={`px-2 py-1 rounded text-xs ${dcfInputs.terminalType === 'gordon' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>Gordon growth</button>
                <button type="button" onClick={() => updateTerminal('exitMultiple')} className={`px-2 py-1 rounded text-xs ${dcfInputs.terminalType === 'exitMultiple' ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>Exit multiple</button>
              </div>
              {dcfInputs.terminalType === 'exitMultiple' && (
                <div className="flex gap-2 items-center flex-wrap">
                  <select value={dcfInputs.exitMultipleType} onChange={(e) => updateTerminal('exitMultiple', e.target.value as DcfInputs['exitMultipleType'])} className="bg-gray-900/50 border border-gray-700 rounded px-2 py-1 text-xs text-gray-200">
                    <option value="EV/EBIT">EV/EBIT</option>
                    <option value="EV/EBITDA">EV/EBITDA</option>
                  </select>
                  <input type="number" step={0.5} value={dcfInputs.exitMultipleValue} onChange={(e) => updateTerminal('exitMultiple', undefined, parseFloat(e.target.value))} className="w-16 bg-gray-900/50 border border-gray-700 rounded px-2 py-1 text-xs font-mono text-gray-200" />
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="md:col-span-2 bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Free Cash Flow Projections ($M, base year {company.incomeStatement.years[0]})</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={11} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px', color: '#f3f4f6' }} labelStyle={{ color: '#f3f4f6' }} itemStyle={{ color: '#f3f4f6' }} formatter={(v: number) => formatCurrency(v)} />
              <Area type="monotone" dataKey="fcff" stroke="#3b82f6" fill="rgba(59,130,246,0.2)" name="FCFF" />
              <Area type="monotone" dataKey="pvFcff" stroke="#10b981" fill="rgba(16,185,129,0.2)" name="PV of FCFF" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-3">Sanity checks</h3>
        <p className="text-xs text-gray-500 mb-3">FCFF margin = FCFF / Revenue. Reinvestment rate = (CapEx − D&A + ΔNWC) / NOPAT.</p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-3">
          {projections.map((p, i) => (
            <div key={i} className="bg-gray-900/50 rounded p-2">
              <div className="text-xs text-gray-500">Y{p.year}</div>
              <div className="text-sm font-mono text-gray-200">FCFF margin {formatPercent(p.revenue > 0 ? p.fcff / p.revenue : 0)}</div>
              <div className="text-xs font-mono text-gray-500">Reinv. {p.nopat !== 0 ? formatPercent((p.capex - p.da + p.deltaNwc) / p.nopat) : '—'}</div>
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <span className="text-gray-400">Implied <strong className="text-gray-200">EV/EBIT</strong> (Y{dcfInputs.projectionYears}): <span className="font-mono text-blue-400">{sanity.impliedEvEbit > 0 ? sanity.impliedEvEbit.toFixed(1) : '—'}</span></span>
          <span className="text-gray-400">Implied <strong className="text-gray-200">EV/EBITDA</strong> (Y{dcfInputs.projectionYears}): <span className="font-mono text-blue-400">{sanity.impliedEvEbitda > 0 ? sanity.impliedEvEbitda.toFixed(1) : '—'}</span></span>
        </div>
      </div>
      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-4">Sensitivity Analysis (Implied Share Price)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead><tr><th className="p-2 text-gray-500">WACC ↓ / Growth →</th>{growthRange.map((g, i) => <th key={i} className="p-2 text-center text-gray-400">{formatPercent(g)}</th>)}</tr></thead>
            <tbody>
              {waccRange.map((w, i) => (
                <tr key={i}>
                  <td className="p-2 text-gray-400 font-medium">{formatPercent(w)}</td>
                  {sensitivity[i].map((price, j) => {
                    const isBase = i === 2 && j === 2;
                    if (price === null) return <td key={j} className="p-2 text-center text-gray-600">N/A</td>;
                    const diff = price - sharePrice;
                    return <td key={j} className={`p-2 text-center font-mono ${isBase ? 'bg-blue-900/50 font-bold text-blue-300 border-2 border-blue-500' : diff > sharePrice * 0.1 ? 'bg-green-900/30 text-green-300' : diff < -sharePrice * 0.1 ? 'bg-red-900/30 text-red-300' : 'text-gray-300'}`}>${price.toFixed(2)}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function SummaryTab({ selectedCompany, porter, dcfPrice, sharesOutstanding }: { selectedCompany: CompanyTicker; porter: PorterState; dcfPrice: number | null; sharesOutstanding: number }) {
  const company = companies[selectedCompany];
  const r = calculateRatios(company);
  const is = company.incomeStatement;
  const revenueGrowth = is.revenue[1] ? (is.revenue[0] - is.revenue[1]) / is.revenue[1] : 0;
  const porterScore = 6 - Object.values(porter.scores).reduce((a, b) => a + b, 0) / 5;

  const tickers: CompanyTicker[] = ['LHX', 'NOC', 'RTX'];
  const peerMargins = Object.fromEntries(tickers.map((t) => [t, calculateRatios(companies[t]).netMargin])) as Record<CompanyTicker, number>;
  const peerDE = Object.fromEntries(tickers.map((t) => [t, calculateRatios(companies[t]).debtToEquity])) as Record<CompanyTicker, number>;
  const revRank = tickers.filter((t) => companies[t].incomeStatement.revenue[0] > is.revenue[0]).length + 1;
  const revLabel = revRank === 1 ? 'largest' : revRank === 2 ? 'mid-scale' : 'smallest';
  const marginRank = tickers.filter((t) => peerMargins[t] > r.netMargin).length + 1;
  const marginLabel = marginRank === 1 ? 'highest' : marginRank === 2 ? 'mid' : 'lowest';
  const growthRank = tickers.filter((t) => (companies[t].incomeStatement.revenue[1] ? (companies[t].incomeStatement.revenue[0] - companies[t].incomeStatement.revenue[1]) / companies[t].incomeStatement.revenue[1] : 0) > revenueGrowth).length + 1;
  const growthLabel = growthRank === 1 ? 'strongest' : growthRank === 2 ? 'mid' : 'weakest';

  const { assessment, findings } = getBLUFAssessment(selectedCompany, porter);

  const impliedEquity = dcfPrice != null && sharesOutstanding > 0 ? dcfPrice * sharesOutstanding : null;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
        <div className="flex justify-between items-start mb-4">
          <div><h3 className="text-lg font-semibold text-gray-100">Bottom Line Up Front (BLUF)</h3><div className="text-sm text-gray-400">{company.name} ({company.ticker})</div></div>
          <span className="text-sm text-gray-500">{new Date().toISOString().split('T')[0]}</span>
        </div>
        <div className="text-gray-300 leading-relaxed space-y-3">
          <p><strong className={assessment === 'FAVORABLE' ? 'text-green-400' : assessment === 'UNFAVORABLE' ? 'text-red-400' : 'text-yellow-400'}>Overall Assessment: {assessment}</strong></p>
          <p>
            {company.name} generated {formatCurrency(is.revenue[0], true)} in FY{company.incomeStatement.years[0]} revenue — {revLabel} among the three defense peers (LHX, NOC, RTX) — with YoY growth of {formatPercent(revenueGrowth)} ({growthLabel} of the group).
            Net margin of {formatPercent(r.netMargin)} is {marginLabel} versus NOC ({formatPercent(peerMargins.NOC)}) and RTX ({formatPercent(peerMargins.RTX)}).
          </p>
          <p>
            Balance sheet: {(r.debtToEquity < 1.5) ? 'conservative' : 'moderate'} leverage at {formatRatio(r.debtToEquity)} D/E (NOC {formatRatio(peerDE.NOC)}, RTX {formatRatio(peerDE.RTX)}) and {(r.currentRatio > 1.2) ? 'adequate' : 'tight'} liquidity with a {formatRatio(r.currentRatio)} current ratio.
            Porter analysis indicates a {(porterScore >= 3.5) ? 'favorable' : 'moderately attractive'} industry structure with high barriers and stable government demand.
          </p>
          {dcfPrice != null && (
            <p>
              DCF implies a share price of <strong className="text-blue-400">${dcfPrice.toFixed(2)}</strong>
              {impliedEquity != null && <> and an equity value of <strong className="text-blue-400">{formatCurrency(impliedEquity, true)}</strong> ({sharesOutstanding}M shares)</>}.
            </p>
          )}
        </div>
      </div>
      <div className="grid md:grid-cols-3 gap-4">
        {[
          { icon: TrendingUp, label: 'Financial Performance', stats: [`Net Margin: ${formatPercent(r.netMargin)}`, `ROE: ${formatPercent(r.roe)}`] },
          { icon: Shield, label: 'Competitive Position', stats: [`Porter: ${porterScore.toFixed(1)}/5`, porterScore >= 3.5 ? 'Favorable Industry' : 'Moderate Industry'] },
          { icon: DollarSign, label: 'Valuation', stats: dcfPrice != null && impliedEquity != null ? [`DCF Price: $${dcfPrice.toFixed(2)}`, `Implied equity: ${formatCurrency(impliedEquity, true)}`] : ['Run DCF model'] },
        ].map((card, i) => {
          const IconComponent = card.icon;
          return (
            <div key={i} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 flex gap-4">
              <div className="w-12 h-12 rounded-lg bg-gray-700 flex items-center justify-center text-blue-400"><IconComponent size={24} /></div>
              <div><div className="text-sm font-medium text-gray-200">{card.label}</div><div className="flex flex-wrap gap-2 mt-2">{card.stats.map((s, j) => <span key={j} className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">{s}</span>)}</div></div>
            </div>
          );
        })}
      </div>
      <div className="bg-gray-800/50 rounded-lg p-5 border border-gray-700">
        <h3 className="text-sm font-semibold text-gray-200 mb-4">Key Findings</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {findings.map((f, i) => (
            <div key={i} className={`bg-gray-900/50 rounded-lg p-3 border-l-2 ${f.impact === 'positive' ? 'border-green-500' : f.impact === 'negative' ? 'border-red-500' : 'border-yellow-500'}`}>
              <div className="flex items-center gap-2 mb-1">
                {f.impact === 'positive' ? <CheckCircle size={14} className="text-green-400" /> : f.impact === 'negative' ? <AlertTriangle size={14} className="text-red-400" /> : <MinusCircle size={14} className="text-yellow-400" />}
                <span className="text-xs text-gray-500 uppercase">{f.category}</span>
              </div>
              <p className="text-sm text-gray-300">{f.finding}</p>
            </div>
          ))}
        </div>
      </div>
      {porter.summary && (
        <div className="bg-gray-800/50 rounded-lg p-5 border border-gray-700">
          <h3 className="text-sm font-semibold text-gray-200 mb-2">Competitive Analysis Summary</h3>
          <p className="text-gray-400">{porter.summary}</p>
        </div>
      )}
    </div>
  );
}

const DEFAULT_PORTER: PorterState = {
  scores: { threatOfNewEntrants: 2, supplierPower: 3, buyerPower: 4, threatOfSubstitutes: 2, industryRivalry: 3 },
  evidence: { threatOfNewEntrants: 'High barriers: security clearances, capital requirements, long qualification cycles, established relationships with DoD', buyerPower: 'U.S. Government is primary customer with significant negotiating power and budget constraints' },
  summary: '',
};

const DEFAULT_DCF: DcfInputs = (() => {
  const d = getDefaultDcfInputs('LHX');
  return { ...d, wacc: 0.09, terminalGrowth: 0.025, projectionYears: 5 };
})();

function calculateDCFPrice(selectedCompany: CompanyTicker, dcfInputs: DcfInputs): number | null {
  const company = companies[selectedCompany];
  const is = company.incomeStatement;
  const bs = company.balanceSheet;
  const medians = getHistoricalMedians(selectedCompany);
  const depRate = dcfInputs.depRate ?? medians.daPct;
  const capexRate = dcfInputs.capexRate ?? medians.capexPct;
  const nwcRate = dcfInputs.nwcRate ?? medians.nwcPct;
  let currentRevenue = is.revenue[0];
  let prevNwc = currentRevenue * nwcRate;
  const projections: { fcff: number; year: number; ebit: number; ebitda: number }[] = [];
  for (let year = 1; year <= dcfInputs.projectionYears; year++) {
    currentRevenue *= 1 + dcfInputs.revenueGrowth;
    const ebit = currentRevenue * dcfInputs.operatingMargin;
    const nopat = ebit * (1 - dcfInputs.taxRate);
    const da = currentRevenue * depRate;
    const capex = currentRevenue * capexRate;
    const nwc = currentRevenue * nwcRate;
    const nwcChange = nwc - prevNwc;
    prevNwc = nwc;
    const fcff = nopat + da - capex - nwcChange;
    const ebitda = ebit + da;
    projections.push({ fcff, year, ebit, ebitda });
  }
  const last = projections[projections.length - 1];
  const tv = dcfInputs.terminalType === 'gordon'
    ? (last.fcff * (1 + dcfInputs.terminalGrowth)) / (dcfInputs.wacc - dcfInputs.terminalGrowth)
    : dcfInputs.exitMultipleType === 'EV/EBIT'
      ? last.ebit * dcfInputs.exitMultipleValue
      : last.ebitda * dcfInputs.exitMultipleValue;
  const pvTv = tv / Math.pow(1 + dcfInputs.wacc, dcfInputs.projectionYears);
  const pvFcff = projections.reduce((s, p) => s + p.fcff / Math.pow(1 + dcfInputs.wacc, p.year), 0);
  const bsExt = bs as BalanceSheetBase & { shortTermDebt?: number[]; currentDebtPortion?: number[] };
  const netDebt = bs.longTermDebt[0] + (bsExt.shortTermDebt?.[0] ?? 0) + (bsExt.currentDebtPortion?.[0] ?? 0) - bs.cash[0];
  const equityValue = pvFcff + pvTv - netDebt;
  return dcfInputs.sharesOutstanding > 0 ? equityValue / dcfInputs.sharesOutstanding : null;
}

function getDefaultDcfInputs(ticker: CompanyTicker): DcfInputs {
  const is = companies[ticker].incomeStatement;
  const medians = getHistoricalMedians(ticker);
  const rev0 = is.revenue[0]; const rev1 = is.revenue[1];
  const revenueGrowth = rev1 && rev1 > 0 ? (rev0 - rev1) / rev1 : 0.05;
  const operatingMargin = rev0 ? is.operatingIncome[0] / rev0 : 0.09;
  return {
    revenueGrowth,
    operatingMargin,
    wacc: 0.09,
    terminalGrowth: 0.025,
    taxRate: medians.taxRate,
    depRate: null,
    capexRate: null,
    nwcRate: null,
    projectionYears: 5,
    sharesOutstanding: SHARES_OUTSTANDING[ticker],
    terminalType: 'gordon',
    exitMultipleType: 'EV/EBIT',
    exitMultipleValue: 10,
  };
}

export default function DefenseIndustryDashboard() {
  const [selectedCompany, setSelectedCompany] = useState<CompanyTicker>('LHX');
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [porter, setPorter] = useState<PorterState>(DEFAULT_PORTER);
  const [dcfInputs, setDcfInputs] = useState<DcfInputs>(DEFAULT_DCF);
  const dcfPrice = calculateDCFPrice(selectedCompany, dcfInputs);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-gray-100">
      <header className="bg-gray-900 border-b border-gray-800 px-4 py-3 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-2xl">🛡️</span>
            <div><h1 className="text-lg font-semibold">Defense Industry Analysis</h1><p className="text-xs text-gray-500">L3Harris vs. Northrop Grumman vs. RTX</p></div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-400">Company:</span>
            {(['LHX', 'NOC', 'RTX'] as CompanyTicker[]).map((t) => (
              <button key={t} type="button" onClick={() => setSelectedCompany(t)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${selectedCompany === t ? 'text-white' : 'text-gray-400 hover:text-gray-200'}`} style={selectedCompany === t ? { backgroundColor: companies[t].color } : {}}>{t}</button>
            ))}
          </div>
        </div>
      </header>
      <nav className="bg-gray-900 border-b border-gray-800 px-4 sticky top-[52px] z-40">
        <div className="max-w-7xl mx-auto flex gap-1 overflow-x-auto py-1">
          {tabs.map((tab, i) => {
            const Icon = tab.icon;
            return (
              <button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative ${activeTab === tab.id ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}`}>
                <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center ${activeTab === tab.id ? 'bg-blue-500 text-white' : 'bg-gray-700'}`}>{i + 1}</span>
                <Icon size={16} />
                <span className="hidden md:inline">{tab.label}</span>
                {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
              </button>
            );
          })}
        </div>
      </nav>
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'overview' && <OverviewTab selectedCompany={selectedCompany} setSelectedCompany={setSelectedCompany} setActiveTab={setActiveTab} porter={porter} dcfPrice={dcfPrice} sharesOutstanding={dcfInputs.sharesOutstanding} />}
        {activeTab === 'porter' && <PorterAnalysis porter={porter} setPorter={setPorter} />}
        {activeTab === 'income' && <IncomeStatementTab selectedCompany={selectedCompany} />}
        {activeTab === 'balance' && <BalanceSheetTab selectedCompany={selectedCompany} />}
        {activeTab === 'segments' && <SegmentsTab selectedCompany={selectedCompany} />}
        {activeTab === 'ratios' && <RatiosTab selectedCompany={selectedCompany} />}
        {activeTab === 'dcf' && <DCFTab selectedCompany={selectedCompany} dcfInputs={dcfInputs} setDcfInputs={setDcfInputs} />}
        {activeTab === 'summary' && <SummaryTab selectedCompany={selectedCompany} porter={porter} dcfPrice={dcfPrice} sharesOutstanding={dcfInputs.sharesOutstanding} />}
      </main>
      <footer className="border-t border-gray-800 px-4 py-4 text-center text-xs text-gray-600">Defense Industry Financial Analysis Dashboard • L3Harris Technologies Analysis</footer>
    </div>
  );
}
