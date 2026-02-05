import React, { useState, useCallback } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, RadarChart, PolarGrid, PolarAngleAxis, Radar, AreaChart, Area, Legend } from 'recharts';
import { Upload, Shield, TrendingUp, Scale, Calculator, DollarSign, FileText, CheckCircle, AlertTriangle, MinusCircle, Copy, Download } from 'lucide-react';

// Sample financial data
const sampleData = {
  incomeStatement: {
    years: ['2023', '2022', '2021'],
    items: {
      revenue: [394328000000, 365817000000, 348660000000],
      costOfRevenue: [214137000000, 212981000000, 203970000000],
      grossProfit: [180191000000, 152836000000, 144690000000],
      operatingExpenses: [54847000000, 51345000000, 43887000000],
      operatingIncome: [125344000000, 101491000000, 100803000000],
      interestExpense: [3933000000, 2931000000, 2645000000],
      netIncome: [96995000000, 99803000000, 94680000000],
      depreciation: [11519000000, 11104000000, 11284000000],
    }
  },
  balanceSheet: {
    years: ['2023', '2022', '2021'],
    items: {
      cash: [29965000000, 23646000000, 34940000000],
      accountsReceivable: [60985000000, 51855000000, 51506000000],
      inventory: [6331000000, 6820000000, 6580000000],
      totalCurrentAssets: [143566000000, 119066000000, 131552000000],
      propertyPlantEquipment: [43715000000, 42117000000, 39440000000],
      totalAssets: [352581000000, 321261000000, 326470000000],
      accountsPayable: [62611000000, 64115000000, 54763000000],
      totalCurrentLiabilities: [145308000000, 137308000000, 119481000000],
      longTermDebt: [109830000000, 98071000000, 109106000000],
      totalLiabilities: [302227000000, 278553000000, 271404000000],
      totalEquity: [50354000000, 42708000000, 55066000000],
    }
  },
  cashFlow: {
    years: ['2023', '2022', '2021'],
    items: {
      operatingCashFlow: [110543000000, 122151000000, 104038000000],
      capitalExpenditures: [10959000000, 10708000000, 11085000000],
    }
  }
};

// Utility functions
const formatCurrency = (value, compact = false) => {
  if (!value) return '$0';
  const absValue = Math.abs(value);
  const sign = value < 0 ? '-' : '';
  if (compact) {
    if (absValue >= 1e12) return `${sign}$${(absValue / 1e12).toFixed(2)}T`;
    if (absValue >= 1e9) return `${sign}$${(absValue / 1e9).toFixed(1)}B`;
    if (absValue >= 1e6) return `${sign}$${(absValue / 1e6).toFixed(1)}M`;
  }
  return `${sign}$${absValue.toLocaleString()}`;
};

const formatPercent = (value) => {
  if (isNaN(value) || !isFinite(value)) return '—';
  return `${(value * 100).toFixed(1)}%`;
};

const formatRatio = (value) => {
  if (isNaN(value) || !isFinite(value)) return '—';
  return `${value.toFixed(2)}x`;
};

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

// Calculate ratios
const calculateRatios = (data) => {
  const { incomeStatement: is, balanceSheet: bs } = data;
  const i = 0; // Most recent year
  
  const revenue = is.items.revenue[i];
  const grossProfit = is.items.grossProfit[i];
  const operatingIncome = is.items.operatingIncome[i];
  const netIncome = is.items.netIncome[i];
  const totalAssets = bs.items.totalAssets[i];
  const totalEquity = bs.items.totalEquity[i];
  const currentAssets = bs.items.totalCurrentAssets[i];
  const currentLiabilities = bs.items.totalCurrentLiabilities[i];
  const inventory = bs.items.inventory[i];
  const cash = bs.items.cash[i];
  const totalLiabilities = bs.items.totalLiabilities[i];
  const longTermDebt = bs.items.longTermDebt[i];
  const interestExpense = is.items.interestExpense[i];

  return {
    profitability: {
      grossMargin: grossProfit / revenue,
      operatingMargin: operatingIncome / revenue,
      netMargin: netIncome / revenue,
      roa: netIncome / totalAssets,
      roe: netIncome / totalEquity,
    },
    liquidity: {
      currentRatio: currentAssets / currentLiabilities,
      quickRatio: (currentAssets - inventory) / currentLiabilities,
      cashRatio: cash / currentLiabilities,
    },
    leverage: {
      debtToEquity: totalLiabilities / totalEquity,
      debtToAssets: totalLiabilities / totalAssets,
      interestCoverage: operatingIncome / interestExpense,
    },
    efficiency: {
      assetTurnover: revenue / totalAssets,
    }
  };
};

// Tab Components
const tabs = [
  { id: 'upload', label: 'Upload', icon: Upload },
  { id: 'porter', label: "Porter's 5", icon: Shield },
  { id: 'income', label: 'Income', icon: TrendingUp },
  { id: 'balance', label: 'Balance', icon: Scale },
  { id: 'ratios', label: 'Ratios', icon: Calculator },
  { id: 'dcf', label: 'DCF', icon: DollarSign },
  { id: 'summary', label: 'BLUF', icon: FileText },
];

// Porter's Five Forces Component
const PorterAnalysis = ({ porter, setPorter }) => {
  const forces = [
    { key: 'threatOfNewEntrants', name: 'Threat of New Entrants', low: 'High Barriers', high: 'Low Barriers' },
    { key: 'supplierPower', name: 'Supplier Power', low: 'Weak', high: 'Strong' },
    { key: 'buyerPower', name: 'Buyer Power', low: 'Weak', high: 'Strong' },
    { key: 'threatOfSubstitutes', name: 'Threat of Substitutes', low: 'Few', high: 'Many' },
    { key: 'industryRivalry', name: 'Industry Rivalry', low: 'Low', high: 'Intense' },
  ];

  const overallScore = 6 - Object.values(porter.scores).reduce((a, b) => a + b, 0) / 5;

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
        <div className="flex justify-between items-center">
          <div>
            <div className="text-sm text-gray-400 uppercase tracking-wide">Industry Attractiveness</div>
            <div className="text-4xl font-bold text-blue-400">{overallScore.toFixed(1)} / 5</div>
            <div className="text-sm text-gray-400 mt-1">
              {overallScore >= 4 ? 'Highly Attractive' : overallScore >= 3 ? 'Moderately Attractive' : 'Challenging'}
            </div>
          </div>
          <div className="w-32 h-32">
            <ResponsiveContainer>
              <RadarChart data={forces.map(f => ({ name: f.name.split(' ')[0], value: 6 - porter.scores[f.key] }))}>
                <PolarGrid stroke="#374151" />
                <PolarAngleAxis dataKey="name" tick={{ fill: '#9ca3af', fontSize: 10 }} />
                <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {forces.map(force => (
          <div key={force.key} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="flex justify-between items-center mb-3">
              <span className="font-medium text-gray-200">{force.name}</span>
              <span className="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold"
                style={{ backgroundColor: porter.scores[force.key] <= 2 ? '#10b981' : porter.scores[force.key] >= 4 ? '#ef4444' : '#f59e0b' }}>
                {porter.scores[force.key]}
              </span>
            </div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>{force.low}</span>
              <span>{force.high}</span>
            </div>
            <input
              type="range"
              min="1"
              max="5"
              value={porter.scores[force.key]}
              onChange={(e) => setPorter({
                ...porter,
                scores: { ...porter.scores, [force.key]: parseInt(e.target.value) }
              })}
              className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-blue-500"
            />
            <textarea
              placeholder="Add evidence..."
              value={porter.evidence[force.key] || ''}
              onChange={(e) => setPorter({
                ...porter,
                evidence: { ...porter.evidence, [force.key]: e.target.value }
              })}
              className="w-full mt-3 bg-gray-900/50 border border-gray-700 rounded-lg p-2 text-sm text-gray-300 placeholder-gray-600 resize-none"
              rows={2}
            />
          </div>
        ))}
      </div>

      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <label className="block text-sm font-medium text-gray-300 mb-2">Competitive Summary</label>
        <textarea
          placeholder="Write your competitive analysis summary..."
          value={porter.summary || ''}
          onChange={(e) => setPorter({ ...porter, summary: e.target.value })}
          className="w-full bg-gray-900/50 border border-gray-700 rounded-lg p-3 text-gray-300 placeholder-gray-600 resize-none"
          rows={3}
        />
      </div>
    </div>
  );
};

// Income Statement Component
const IncomeStatement = ({ data }) => {
  const { incomeStatement: is } = data;
  const years = is.years;
  
  const chartData = years.map((year, i) => ({
    year,
    revenue: is.items.revenue[i] / 1e9,
    grossProfit: is.items.grossProfit[i] / 1e9,
    netIncome: is.items.netIncome[i] / 1e9,
  })).reverse();

  const marginData = years.map((year, i) => ({
    year,
    grossMargin: (is.items.grossProfit[i] / is.items.revenue[i]) * 100,
    operatingMargin: (is.items.operatingIncome[i] / is.items.revenue[i]) * 100,
    netMargin: (is.items.netIncome[i] / is.items.revenue[i]) * 100,
  })).reverse();

  const revenueGrowth = (is.items.revenue[0] - is.items.revenue[1]) / is.items.revenue[1];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Revenue', value: formatCurrency(is.items.revenue[0], true), change: revenueGrowth },
          { label: 'Gross Profit', value: formatCurrency(is.items.grossProfit[0], true), sub: formatPercent(is.items.grossProfit[0] / is.items.revenue[0]) + ' margin' },
          { label: 'Operating Income', value: formatCurrency(is.items.operatingIncome[0], true), sub: formatPercent(is.items.operatingIncome[0] / is.items.revenue[0]) + ' margin' },
          { label: 'Net Income', value: formatCurrency(is.items.netIncome[0], true), sub: formatPercent(is.items.netIncome[0] / is.items.revenue[0]) + ' margin' },
        ].map((m, i) => (
          <div key={i} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="text-xs text-gray-500 uppercase tracking-wide">{m.label}</div>
            <div className="text-xl font-bold text-gray-100 font-mono">{m.value}</div>
            {m.change !== undefined && (
              <div className={`text-sm ${m.change >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {m.change >= 0 ? '↑' : '↓'} {formatPercent(m.change)} YoY
              </div>
            )}
            {m.sub && <div className="text-sm text-gray-500">{m.sub}</div>}
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Revenue & Profits ($B)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
              <Bar dataKey="revenue" fill="#3b82f6" name="Revenue" radius={[4, 4, 0, 0]} />
              <Bar dataKey="grossProfit" fill="#10b981" name="Gross Profit" radius={[4, 4, 0, 0]} />
              <Bar dataKey="netIncome" fill="#8b5cf6" name="Net Income" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Profitability Margins (%)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={marginData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} formatter={(v) => `${v.toFixed(1)}%`} />
              <Line type="monotone" dataKey="grossMargin" stroke="#3b82f6" strokeWidth={2} name="Gross" dot />
              <Line type="monotone" dataKey="operatingMargin" stroke="#10b981" strokeWidth={2} name="Operating" dot />
              <Line type="monotone" dataKey="netMargin" stroke="#8b5cf6" strokeWidth={2} name="Net" dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg border border-gray-700 overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-900/50">
            <tr>
              <th className="text-left p-3 text-gray-400 font-medium">Line Item</th>
              {years.map(y => <th key={y} className="text-right p-3 text-gray-400 font-medium">{y}</th>)}
              <th className="text-right p-3 text-gray-400 font-medium">% Revenue</th>
            </tr>
          </thead>
          <tbody>
            {[
              { key: 'revenue', label: 'Total Revenue', highlight: true },
              { key: 'costOfRevenue', label: 'Cost of Revenue' },
              { key: 'grossProfit', label: 'Gross Profit', highlight: true },
              { key: 'operatingExpenses', label: 'Operating Expenses' },
              { key: 'operatingIncome', label: 'Operating Income', highlight: true },
              { key: 'netIncome', label: 'Net Income', highlight: true },
            ].map(row => (
              <tr key={row.key} className={row.highlight ? 'bg-blue-900/20' : 'hover:bg-gray-700/30'}>
                <td className="p-3 text-gray-300">{row.label}</td>
                {is.items[row.key]?.map((v, i) => (
                  <td key={i} className="text-right p-3 font-mono text-gray-300">{formatCurrency(v, true)}</td>
                ))}
                <td className="text-right p-3 font-mono text-gray-500">
                  {formatPercent(is.items[row.key]?.[0] / is.items.revenue[0])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Balance Sheet Component
const BalanceSheet = ({ data }) => {
  const { balanceSheet: bs } = data;
  const years = bs.years;
  
  const currentRatio = bs.items.totalCurrentAssets[0] / bs.items.totalCurrentLiabilities[0];
  const debtToEquity = bs.items.totalLiabilities[0] / bs.items.totalEquity[0];

  const assetComposition = [
    { name: 'Cash', value: bs.items.cash[0] },
    { name: 'Receivables', value: bs.items.accountsReceivable[0] },
    { name: 'Inventory', value: bs.items.inventory[0] },
    { name: 'PP&E', value: bs.items.propertyPlantEquipment[0] },
    { name: 'Other', value: bs.items.totalAssets[0] - bs.items.cash[0] - bs.items.accountsReceivable[0] - bs.items.inventory[0] - bs.items.propertyPlantEquipment[0] },
  ];

  const capitalStructure = [
    { name: 'Current Liab', value: bs.items.totalCurrentLiabilities[0] },
    { name: 'Long-term Debt', value: bs.items.longTermDebt[0] },
    { name: 'Other Liab', value: bs.items.totalLiabilities[0] - bs.items.totalCurrentLiabilities[0] - bs.items.longTermDebt[0] },
    { name: 'Equity', value: bs.items.totalEquity[0] },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Total Assets', value: formatCurrency(bs.items.totalAssets[0], true) },
          { label: 'Total Equity', value: formatCurrency(bs.items.totalEquity[0], true) },
          { label: 'Current Ratio', value: formatRatio(currentRatio), status: currentRatio >= 1.5 ? 'good' : currentRatio >= 1 ? 'warn' : 'bad' },
          { label: 'Debt/Equity', value: formatRatio(debtToEquity), status: debtToEquity <= 1 ? 'good' : debtToEquity <= 2 ? 'warn' : 'bad' },
        ].map((m, i) => (
          <div key={i} className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
            <div className="text-xs text-gray-500 uppercase tracking-wide">{m.label}</div>
            <div className="text-xl font-bold text-gray-100 font-mono">{m.value}</div>
            {m.status && (
              <div className={`text-sm ${m.status === 'good' ? 'text-green-400' : m.status === 'warn' ? 'text-yellow-400' : 'text-red-400'}`}>
                {m.status === 'good' ? 'Strong' : m.status === 'warn' ? 'Adequate' : 'Weak'}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Asset Composition</h3>
          <div className="flex items-center">
            <ResponsiveContainer width="60%" height={180}>
              <PieChart>
                <Pie data={assetComposition} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                  {assetComposition.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v, true)} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1">
              {assetComposition.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-gray-400">{item.name}</span>
                  <span className="text-gray-500 ml-auto">{formatPercent(item.value / bs.items.totalAssets[0])}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Capital Structure</h3>
          <div className="flex items-center">
            <ResponsiveContainer width="60%" height={180}>
              <PieChart>
                <Pie data={capitalStructure} cx="50%" cy="50%" innerRadius={50} outerRadius={80} dataKey="value" paddingAngle={2}>
                  {capitalStructure.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(v, true)} contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="flex-1 space-y-1">
              {capitalStructure.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <div className="w-3 h-3 rounded" style={{ background: COLORS[i % COLORS.length] }} />
                  <span className="text-gray-400">{item.name}</span>
                  <span className="text-gray-500 ml-auto">{formatPercent(item.value / bs.items.totalAssets[0])}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Ratios Component
const RatiosTab = ({ data }) => {
  const ratios = calculateRatios(data);
  
  const radarData = [
    { metric: 'Profit', value: Math.min(100, ratios.profitability.netMargin * 500) },
    { metric: 'Liquid', value: Math.min(100, ratios.liquidity.currentRatio * 50) },
    { metric: 'Effic', value: Math.min(100, ratios.efficiency.assetTurnover * 100) },
    { metric: 'Lever', value: Math.min(100, Math.max(0, 100 - ratios.leverage.debtToEquity * 25)) },
    { metric: 'Return', value: Math.min(100, ratios.profitability.roe * 500) },
  ];

  const RatioCard = ({ label, value, format, benchmark }) => {
    let status = 'neutral';
    if (benchmark) {
      if (value >= benchmark.high) status = 'good';
      else if (value >= benchmark.low) status = 'warn';
      else status = 'bad';
    }
    return (
      <div className={`bg-gray-900/50 rounded-lg p-3 border-l-2 ${status === 'good' ? 'border-green-500' : status === 'warn' ? 'border-yellow-500' : status === 'bad' ? 'border-red-500' : 'border-gray-600'}`}>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-lg font-bold font-mono text-gray-100">{format(value)}</div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="grid md:grid-cols-2 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Financial Health Overview</h3>
          <ResponsiveContainer width="100%" height={200}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="#374151" />
              <PolarAngleAxis dataKey="metric" tick={{ fill: '#9ca3af', fontSize: 11 }} />
              <Radar dataKey="value" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.3} />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">DuPont Analysis</h3>
          <div className="flex items-center justify-center gap-2 flex-wrap">
            {[
              { label: 'Net Margin', value: ratios.profitability.netMargin, format: formatPercent },
              { op: '×' },
              { label: 'Asset Turn', value: ratios.efficiency.assetTurnover, format: formatRatio },
              { op: '×' },
              { label: 'Equity Mult', value: data.balanceSheet.items.totalAssets[0] / data.balanceSheet.items.totalEquity[0], format: formatRatio },
              { op: '=' },
              { label: 'ROE', value: ratios.profitability.roe, format: formatPercent, highlight: true },
            ].map((item, i) => item.op ? (
              <span key={i} className="text-2xl text-gray-500">{item.op}</span>
            ) : (
              <div key={i} className={`text-center p-3 rounded-lg ${item.highlight ? 'bg-blue-900/30 border border-blue-500/50' : 'bg-gray-900/50'}`}>
                <div className={`text-xl font-bold font-mono ${item.highlight ? 'text-blue-400' : 'text-gray-100'}`}>{item.format(item.value)}</div>
                <div className="text-xs text-gray-500">{item.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Profitability</h4>
          <div className="space-y-2">
            <RatioCard label="Gross Margin" value={ratios.profitability.grossMargin} format={formatPercent} benchmark={{ low: 0.3, high: 0.5 }} />
            <RatioCard label="Operating Margin" value={ratios.profitability.operatingMargin} format={formatPercent} benchmark={{ low: 0.1, high: 0.2 }} />
            <RatioCard label="Net Margin" value={ratios.profitability.netMargin} format={formatPercent} benchmark={{ low: 0.05, high: 0.15 }} />
            <RatioCard label="ROE" value={ratios.profitability.roe} format={formatPercent} benchmark={{ low: 0.1, high: 0.2 }} />
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Liquidity</h4>
          <div className="space-y-2">
            <RatioCard label="Current Ratio" value={ratios.liquidity.currentRatio} format={formatRatio} benchmark={{ low: 1.0, high: 2.0 }} />
            <RatioCard label="Quick Ratio" value={ratios.liquidity.quickRatio} format={formatRatio} benchmark={{ low: 0.8, high: 1.5 }} />
            <RatioCard label="Cash Ratio" value={ratios.liquidity.cashRatio} format={formatRatio} benchmark={{ low: 0.2, high: 0.5 }} />
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Leverage</h4>
          <div className="space-y-2">
            <RatioCard label="Debt-to-Equity" value={ratios.leverage.debtToEquity} format={formatRatio} />
            <RatioCard label="Debt-to-Assets" value={ratios.leverage.debtToAssets} format={formatPercent} />
            <RatioCard label="Interest Coverage" value={ratios.leverage.interestCoverage} format={formatRatio} benchmark={{ low: 3, high: 8 }} />
          </div>
        </div>

        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h4 className="text-sm font-medium text-gray-300 mb-3">Efficiency</h4>
          <div className="space-y-2">
            <RatioCard label="Asset Turnover" value={ratios.efficiency.assetTurnover} format={formatRatio} />
            <RatioCard label="ROA" value={ratios.profitability.roa} format={formatPercent} benchmark={{ low: 0.05, high: 0.1 }} />
          </div>
        </div>
      </div>
    </div>
  );
};

// DCF Component
const DCFValuation = ({ data, dcfInputs, setDcfInputs }) => {
  const baseRevenue = data.incomeStatement.items.revenue[0];
  const baseEbit = data.incomeStatement.items.operatingIncome[0];
  
  // Calculate projections
  const projections = [];
  let currentRevenue = baseRevenue;
  let prevNwc = baseRevenue * dcfInputs.nwcRate;
  
  for (let year = 1; year <= dcfInputs.projectionYears; year++) {
    currentRevenue *= (1 + dcfInputs.revenueGrowth);
    const ebit = currentRevenue * dcfInputs.operatingMargin;
    const nopat = ebit * (1 - dcfInputs.taxRate);
    const depreciation = currentRevenue * dcfInputs.depRate;
    const capex = currentRevenue * dcfInputs.capexRate;
    const nwc = currentRevenue * dcfInputs.nwcRate;
    const nwcChange = nwc - prevNwc;
    prevNwc = nwc;
    const fcff = nopat + depreciation - capex - nwcChange;
    const discountFactor = Math.pow(1 + dcfInputs.wacc, year);
    projections.push({ year, revenue: currentRevenue, fcff, pvFcff: fcff / discountFactor });
  }

  const lastFcff = projections[projections.length - 1].fcff;
  const terminalValue = (lastFcff * (1 + dcfInputs.terminalGrowth)) / (dcfInputs.wacc - dcfInputs.terminalGrowth);
  const pvTerminalValue = terminalValue / Math.pow(1 + dcfInputs.wacc, dcfInputs.projectionYears);
  const pvFcff = projections.reduce((sum, p) => sum + p.pvFcff, 0);
  const enterpriseValue = pvFcff + pvTerminalValue;
  const cash = data.balanceSheet.items.cash[0];
  const debt = data.balanceSheet.items.longTermDebt[0];
  const equityValue = enterpriseValue - debt + cash;
  const sharePrice = equityValue / dcfInputs.sharesOutstanding;

  // Sensitivity matrix
  const waccRange = [-0.02, -0.01, 0, 0.01, 0.02].map(d => dcfInputs.wacc + d);
  const growthRange = [-0.01, -0.005, 0, 0.005, 0.01].map(d => dcfInputs.terminalGrowth + d);
  
  const sensitivity = waccRange.map(w => growthRange.map(g => {
    const tv = (lastFcff * (1 + g)) / (w - g);
    const pvTv = tv / Math.pow(1 + w, dcfInputs.projectionYears);
    let pvCf = 0;
    for (let i = 0; i < projections.length; i++) {
      pvCf += projections[i].fcff / Math.pow(1 + w, i + 1);
    }
    const ev = pvCf + pvTv;
    return (ev - debt + cash) / dcfInputs.sharesOutstanding;
  }));

  const chartData = projections.map(p => ({
    year: `Y${p.year}`,
    fcff: p.fcff / 1e9,
    pvFcff: p.pvFcff / 1e9,
  }));

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="col-span-2 bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
          <div className="text-sm text-gray-400 uppercase tracking-wide">Implied Share Price</div>
          <div className="text-4xl font-bold text-blue-400">${sharePrice.toFixed(2)}</div>
          <div className="text-sm text-gray-500 mt-1">
            Based on {formatPercent(dcfInputs.wacc)} WACC, {formatPercent(dcfInputs.terminalGrowth)} terminal growth
          </div>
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

      <div className="grid md:grid-cols-3 gap-6">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Assumptions</h3>
          <div className="space-y-3">
            {[
              { label: 'Revenue Growth', key: 'revenueGrowth', unit: '%', mult: 100 },
              { label: 'Operating Margin', key: 'operatingMargin', unit: '%', mult: 100 },
              { label: 'WACC', key: 'wacc', unit: '%', mult: 100 },
              { label: 'Terminal Growth', key: 'terminalGrowth', unit: '%', mult: 100 },
              { label: 'Shares (B)', key: 'sharesOutstanding', unit: 'B', mult: 1e-9 },
            ].map(input => (
              <div key={input.key}>
                <label className="block text-xs text-gray-500 mb-1">{input.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={(dcfInputs[input.key] * input.mult).toFixed(input.mult === 100 ? 1 : 2)}
                    onChange={(e) => setDcfInputs({ ...dcfInputs, [input.key]: parseFloat(e.target.value) / input.mult })}
                    step={input.mult === 100 ? 0.5 : 0.1}
                    className="flex-1 bg-gray-900/50 border border-gray-700 rounded px-2 py-1 text-sm font-mono text-gray-200"
                  />
                  <span className="text-gray-500 text-sm w-6">{input.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="md:col-span-2 bg-gray-800/50 rounded-lg p-4 border border-gray-700">
          <h3 className="text-sm font-medium text-gray-300 mb-4">Free Cash Flow Projections ($B)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="year" stroke="#9ca3af" fontSize={12} />
              <YAxis stroke="#9ca3af" fontSize={12} />
              <Tooltip contentStyle={{ background: '#1f2937', border: '1px solid #374151', borderRadius: '8px' }} formatter={(v) => `$${v.toFixed(1)}B`} />
              <Area type="monotone" dataKey="fcff" stroke="#3b82f6" fill="rgba(59,130,246,0.2)" name="FCFF" />
              <Area type="monotone" dataKey="pvFcff" stroke="#10b981" fill="rgba(16,185,129,0.2)" name="PV of FCFF" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700">
        <h3 className="text-sm font-medium text-gray-300 mb-4">Sensitivity Analysis (Implied Share Price)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr>
                <th className="p-2 text-gray-500"></th>
                {growthRange.map((g, i) => <th key={i} className="p-2 text-center text-gray-400">{formatPercent(g)}</th>)}
              </tr>
              <tr>
                <th className="p-2 text-gray-500">WACC ↓ / Growth →</th>
                {growthRange.map((_, i) => <th key={i} className="p-2"></th>)}
              </tr>
            </thead>
            <tbody>
              {waccRange.map((w, i) => (
                <tr key={i}>
                  <td className="p-2 text-gray-400 font-medium">{formatPercent(w)}</td>
                  {sensitivity[i].map((price, j) => {
                    const isBase = i === 2 && j === 2;
                    const diff = price - sharePrice;
                    return (
                      <td key={j} className={`p-2 text-center font-mono ${isBase ? 'bg-blue-900/50 font-bold text-blue-300 border-2 border-blue-500' : diff > sharePrice * 0.1 ? 'bg-green-900/30 text-green-300' : diff < -sharePrice * 0.1 ? 'bg-red-900/30 text-red-300' : 'text-gray-300'}`}>
                        ${price.toFixed(2)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// Executive Summary Component
const ExecutiveSummary = ({ data, porter, dcfOutput }) => {
  const ratios = calculateRatios(data);
  const revenueGrowth = (data.incomeStatement.items.revenue[0] - data.incomeStatement.items.revenue[1]) / data.incomeStatement.items.revenue[1];
  const porterScore = 6 - Object.values(porter.scores).reduce((a, b) => a + b, 0) / 5;
  
  const findings = [
    { category: 'Growth', finding: `Revenue growth of ${formatPercent(revenueGrowth)} YoY`, impact: revenueGrowth > 0.05 ? 'positive' : revenueGrowth > 0 ? 'neutral' : 'negative' },
    { category: 'Profitability', finding: `Net margin at ${formatPercent(ratios.profitability.netMargin)}`, impact: ratios.profitability.netMargin > 0.15 ? 'positive' : ratios.profitability.netMargin > 0.05 ? 'neutral' : 'negative' },
    { category: 'Returns', finding: `ROE of ${formatPercent(ratios.profitability.roe)}`, impact: ratios.profitability.roe > 0.15 ? 'positive' : ratios.profitability.roe > 0.08 ? 'neutral' : 'negative' },
    { category: 'Liquidity', finding: `Current ratio at ${formatRatio(ratios.liquidity.currentRatio)}`, impact: ratios.liquidity.currentRatio > 1.5 ? 'positive' : ratios.liquidity.currentRatio > 1 ? 'neutral' : 'negative' },
    { category: 'Leverage', finding: `D/E ratio of ${formatRatio(ratios.leverage.debtToEquity)}`, impact: ratios.leverage.debtToEquity < 1 ? 'positive' : ratios.leverage.debtToEquity < 2 ? 'neutral' : 'negative' },
    { category: 'Competition', finding: `Porter score of ${porterScore.toFixed(1)}/5`, impact: porterScore >= 3.5 ? 'positive' : porterScore >= 2.5 ? 'neutral' : 'negative' },
  ];

  const positiveCount = findings.filter(f => f.impact === 'positive').length;
  const negativeCount = findings.filter(f => f.impact === 'negative').length;
  const assessment = positiveCount > negativeCount * 2 ? 'FAVORABLE' : negativeCount > positiveCount * 2 ? 'UNFAVORABLE' : 'MIXED';

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-900/30 to-purple-900/30 rounded-xl p-6 border border-blue-500/30">
        <div className="flex justify-between items-start mb-4">
          <h3 className="text-lg font-semibold text-gray-100">Bottom Line Up Front</h3>
          <span className="text-sm text-gray-500">{new Date().toISOString().split('T')[0]}</span>
        </div>
        <p className="text-gray-300 leading-relaxed">
          <strong className={`${assessment === 'FAVORABLE' ? 'text-green-400' : assessment === 'UNFAVORABLE' ? 'text-red-400' : 'text-yellow-400'}`}>
            Overall Assessment: {assessment}
          </strong>
          <br /><br />
          The company demonstrates {revenueGrowth > 0.05 ? 'solid' : revenueGrowth > 0 ? 'modest' : 'declining'} revenue performance. 
          Profitability metrics show {ratios.profitability.netMargin > 0.1 ? 'healthy' : 'compressed'} margins ({formatPercent(ratios.profitability.netMargin)} net margin). 
          Balance sheet strength is {ratios.liquidity.currentRatio > 1.5 && ratios.leverage.debtToEquity < 1 ? 'solid' : 'adequate'} with {formatRatio(ratios.liquidity.currentRatio)} current ratio and {formatRatio(ratios.leverage.debtToEquity)} D/E.
          Competitive position is {porterScore >= 3.5 ? 'defensible' : 'challenged'}.
          {dcfOutput && ` DCF analysis suggests an implied value of $${dcfOutput.toFixed(2)} per share.`}
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 flex gap-4">
          <div className="w-12 h-12 rounded-lg bg-gray-700 flex items-center justify-center text-blue-400">
            <TrendingUp size={24} />
          </div>
          <div>
            <div className="text-sm font-medium text-gray-200">Financial Performance</div>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">Net Margin: {formatPercent(ratios.profitability.netMargin)}</span>
              <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">ROE: {formatPercent(ratios.profitability.roe)}</span>
            </div>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 flex gap-4">
          <div className="w-12 h-12 rounded-lg bg-gray-700 flex items-center justify-center text-blue-400">
            <Shield size={24} />
          </div>
          <div>
            <div className="text-sm font-medium text-gray-200">Competitive Position</div>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">Porter: {porterScore.toFixed(1)}/5</span>
              <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">{porterScore >= 3.5 ? 'Favorable' : 'Challenging'}</span>
            </div>
          </div>
        </div>
        <div className="bg-gray-800/50 rounded-lg p-4 border border-gray-700 flex gap-4">
          <div className="w-12 h-12 rounded-lg bg-gray-700 flex items-center justify-center text-blue-400">
            <DollarSign size={24} />
          </div>
          <div>
            <div className="text-sm font-medium text-gray-200">Valuation</div>
            <div className="flex flex-wrap gap-2 mt-2">
              {dcfOutput && <span className="text-xs bg-gray-700 px-2 py-1 rounded text-gray-300">Price: ${dcfOutput.toFixed(2)}</span>}
            </div>
          </div>
        </div>
      </div>

      <div className="bg-gray-800/50 rounded-lg p-5 border border-gray-700">
        <h3 className="text-sm font-semibold text-gray-200 mb-4">Key Findings</h3>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
          {findings.map((f, i) => (
            <div key={i} className={`bg-gray-900/50 rounded-lg p-3 border-l-2 ${f.impact === 'positive' ? 'border-green-500' : f.impact === 'negative' ? 'border-red-500' : 'border-gray-500'}`}>
              <div className="flex items-center gap-2 mb-1">
                {f.impact === 'positive' ? <CheckCircle size={14} className="text-green-400" /> : f.impact === 'negative' ? <AlertTriangle size={14} className="text-red-400" /> : <MinusCircle size={14} className="text-gray-400" />}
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
};

// Main Dashboard Component
export default function FinancialDashboard() {
  const [activeTab, setActiveTab] = useState('upload');
  const [hasData, setHasData] = useState(false);
  const [companyName, setCompanyName] = useState('');
  const [porter, setPorter] = useState({
    scores: { threatOfNewEntrants: 3, supplierPower: 3, buyerPower: 3, threatOfSubstitutes: 3, industryRivalry: 3 },
    evidence: {},
    summary: ''
  });
  const [dcfInputs, setDcfInputs] = useState({
    revenueGrowth: 0.05,
    operatingMargin: 0.32,
    wacc: 0.10,
    terminalGrowth: 0.025,
    taxRate: 0.25,
    depRate: 0.03,
    capexRate: 0.04,
    nwcRate: 0.10,
    projectionYears: 5,
    sharesOutstanding: 15500000000,
  });

  const loadSampleData = () => {
    setHasData(true);
    setCompanyName('Sample Tech Co.');
    setActiveTab('porter');
  };

  // Calculate DCF share price for summary
  const calculateSharePrice = () => {
    const baseRevenue = sampleData.incomeStatement.items.revenue[0];
    let currentRevenue = baseRevenue;
    let prevNwc = baseRevenue * dcfInputs.nwcRate;
    const projections = [];
    
    for (let year = 1; year <= dcfInputs.projectionYears; year++) {
      currentRevenue *= (1 + dcfInputs.revenueGrowth);
      const ebit = currentRevenue * dcfInputs.operatingMargin;
      const nopat = ebit * (1 - dcfInputs.taxRate);
      const depreciation = currentRevenue * dcfInputs.depRate;
      const capex = currentRevenue * dcfInputs.capexRate;
      const nwc = currentRevenue * dcfInputs.nwcRate;
      const nwcChange = nwc - prevNwc;
      prevNwc = nwc;
      const fcff = nopat + depreciation - capex - nwcChange;
      projections.push({ fcff, pv: fcff / Math.pow(1 + dcfInputs.wacc, year) });
    }
    
    const lastFcff = projections[projections.length - 1].fcff;
    const tv = (lastFcff * (1 + dcfInputs.terminalGrowth)) / (dcfInputs.wacc - dcfInputs.terminalGrowth);
    const pvTv = tv / Math.pow(1 + dcfInputs.wacc, dcfInputs.projectionYears);
    const pvFcff = projections.reduce((sum, p) => sum + p.pv, 0);
    const ev = pvFcff + pvTv;
    const cash = sampleData.balanceSheet.items.cash[0];
    const debt = sampleData.balanceSheet.items.longTermDebt[0];
    return (ev - debt + cash) / dcfInputs.sharesOutstanding;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 text-gray-100">
      {/* Header */}
      <header className="bg-gray-900/80 border-b border-gray-800 px-4 py-3 sticky top-0 z-50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="text-2xl">📊</span>
            <h1 className="text-lg font-semibold">Financial Statement Analysis</h1>
          </div>
          {hasData && (
            <input
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              placeholder="Company Name"
              className="bg-gray-800 border border-gray-700 rounded-lg px-3 py-1.5 text-sm text-gray-200 placeholder-gray-500 w-48"
            />
          )}
        </div>
      </header>

      {/* Tab Navigation */}
      <nav className="bg-gray-900/50 border-b border-gray-800 px-4 sticky top-14 z-40">
        <div className="max-w-7xl mx-auto flex gap-1 overflow-x-auto py-1">
          {tabs.map((tab, i) => {
            const Icon = tab.icon;
            const isDisabled = tab.id !== 'upload' && tab.id !== 'porter' && !hasData;
            return (
              <button
                key={tab.id}
                onClick={() => !isDisabled && setActiveTab(tab.id)}
                disabled={isDisabled}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium whitespace-nowrap transition-colors relative
                  ${activeTab === tab.id ? 'text-blue-400' : 'text-gray-500 hover:text-gray-300'}
                  ${isDisabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
              >
                <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center ${activeTab === tab.id ? 'bg-blue-500 text-white' : 'bg-gray-700'}`}>
                  {i + 1}
                </span>
                <Icon size={16} />
                <span className="hidden md:inline">{tab.label}</span>
                {activeTab === tab.id && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-blue-500" />}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {activeTab === 'upload' && (
          <div className="max-w-2xl mx-auto text-center space-y-8">
            <div>
              <h2 className="text-2xl font-semibold mb-2">Upload Financial Statements</h2>
              <p className="text-gray-400">Upload your Income Statement, Balance Sheet, and Cash Flow as CSV files.</p>
            </div>
            
            <div className="border-2 border-dashed border-gray-700 rounded-xl p-10 hover:border-blue-500/50 transition-colors">
              <Upload size={48} className="mx-auto text-gray-600 mb-4" />
              <p className="text-gray-400">Drag & drop CSV files here</p>
              <p className="text-sm text-gray-600 mt-2">Files auto-detected by name (income, balance, cash)</p>
            </div>

            <div className="flex justify-center gap-4">
              <button 
                onClick={loadSampleData}
                className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-lg font-medium transition-colors"
              >
                Load Sample Data
              </button>
              <button 
                disabled
                className="px-6 py-3 bg-blue-600 hover:bg-blue-500 rounded-lg font-medium transition-colors opacity-50 cursor-not-allowed"
              >
                Analyze Statements
              </button>
            </div>
          </div>
        )}

        {activeTab === 'porter' && <PorterAnalysis porter={porter} setPorter={setPorter} />}
        {activeTab === 'income' && hasData && <IncomeStatement data={sampleData} />}
        {activeTab === 'balance' && hasData && <BalanceSheet data={sampleData} />}
        {activeTab === 'ratios' && hasData && <RatiosTab data={sampleData} />}
        {activeTab === 'dcf' && hasData && <DCFValuation data={sampleData} dcfInputs={dcfInputs} setDcfInputs={setDcfInputs} />}
        {activeTab === 'summary' && hasData && <ExecutiveSummary data={sampleData} porter={porter} dcfOutput={calculateSharePrice()} />}

        {!hasData && activeTab !== 'upload' && activeTab !== 'porter' && (
          <div className="text-center py-12">
            <p className="text-gray-500 mb-4">Please upload financial statement files first.</p>
            <button onClick={() => setActiveTab('upload')} className="px-4 py-2 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium">
              Go to Upload
            </button>
          </div>
        )}
      </main>

      <footer className="border-t border-gray-800 px-4 py-4 text-center text-xs text-gray-600">
        Financial Statement Analysis Dashboard • Built for Academic Use
      </footer>
    </div>
  );
}
