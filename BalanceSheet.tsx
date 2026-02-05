import { StatementData, GrowthAnalysis } from '../types/financial';
import { formatCurrency, formatPercent, formatLineItemName, getChangeColor } from '../utils/formatters';
import { 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

interface BalanceSheetTabProps {
  data: StatementData;
  growth: GrowthAnalysis;
  commonSize: { [key: string]: number[] };
}

const assetOrder = [
  'cash',
  'shortTermInvestments',
  'accountsReceivable',
  'inventory',
  'otherCurrentAssets',
  'totalCurrentAssets',
  'propertyPlantEquipment',
  'goodwill',
  'intangibleAssets',
  'otherAssets',
  'totalAssets',
];

const liabilityEquityOrder = [
  'accountsPayable',
  'shortTermDebt',
  'accruedLiabilities',
  'otherCurrentLiabilities',
  'totalCurrentLiabilities',
  'longTermDebt',
  'otherLiabilities',
  'totalLiabilities',
  'commonStock',
  'retainedEarnings',
  'treasuryStock',
  'otherEquity',
  'totalEquity',
];

const highlightRows = ['totalCurrentAssets', 'totalAssets', 'totalCurrentLiabilities', 'totalLiabilities', 'totalEquity'];

const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#06b6d4'];

export default function BalanceSheetTab({ data, growth, commonSize }: BalanceSheetTabProps) {
  const { years, items } = data;

  // Composition data for pie charts
  const assetComposition = [
    { name: 'Cash', value: items.cash?.[0] || 0 },
    { name: 'Receivables', value: items.accountsReceivable?.[0] || 0 },
    { name: 'Inventory', value: items.inventory?.[0] || 0 },
    { name: 'PP&E', value: items.propertyPlantEquipment?.[0] || 0 },
    { name: 'Other', value: (items.totalAssets?.[0] || 0) - 
      (items.cash?.[0] || 0) - 
      (items.accountsReceivable?.[0] || 0) - 
      (items.inventory?.[0] || 0) - 
      (items.propertyPlantEquipment?.[0] || 0) },
  ].filter(d => d.value > 0);

  const capitalStructure = [
    { name: 'Current Liabilities', value: items.totalCurrentLiabilities?.[0] || 0 },
    { name: 'Long-term Debt', value: items.longTermDebt?.[0] || 0 },
    { name: 'Other Liabilities', value: (items.totalLiabilities?.[0] || 0) - 
      (items.totalCurrentLiabilities?.[0] || 0) - 
      (items.longTermDebt?.[0] || 0) },
    { name: 'Equity', value: items.totalEquity?.[0] || 0 },
  ].filter(d => d.value > 0);

  // Working capital trend
  const workingCapitalData = years.map((year, i) => ({
    year,
    currentAssets: (items.totalCurrentAssets?.[i] || 0) / 1e9,
    currentLiabilities: (items.totalCurrentLiabilities?.[i] || 0) / 1e9,
    workingCapital: ((items.totalCurrentAssets?.[i] || 0) - (items.totalCurrentLiabilities?.[i] || 0)) / 1e9,
  })).reverse();

  const orderedAssets = assetOrder.filter(key => items[key]?.some(v => v !== 0));
  const orderedLiabilitiesEquity = liabilityEquityOrder.filter(key => items[key]?.some(v => v !== 0));

  const totalAssets = items.totalAssets?.[0] || 0;
  const totalLiabilities = items.totalLiabilities?.[0] || 0;
  const totalEquity = items.totalEquity?.[0] || 0;
  const currentRatio = (items.totalCurrentAssets?.[0] || 0) / (items.totalCurrentLiabilities?.[0] || 1);
  const debtToEquity = totalLiabilities / (totalEquity || 1);

  return (
    <div className="balance-sheet-tab">
      <div className="tab-header">
        <h2>Balance Sheet Analysis</h2>
        <p>Assets, liabilities, and capital structure</p>
      </div>

      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-label">Total Assets</div>
          <div className="metric-value">{formatCurrency(totalAssets, true)}</div>
          <div className={`metric-change ${growth.assetsGrowth[0] >= 0 ? 'positive' : 'negative'}`}>
            {growth.assetsGrowth[0] >= 0 ? '↑' : '↓'} {formatPercent(growth.assetsGrowth[0])} YoY
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Total Equity</div>
          <div className="metric-value">{formatCurrency(totalEquity, true)}</div>
          <div className={`metric-change ${growth.equityGrowth[0] >= 0 ? 'positive' : 'negative'}`}>
            {growth.equityGrowth[0] >= 0 ? '↑' : '↓'} {formatPercent(growth.equityGrowth[0])} YoY
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Current Ratio</div>
          <div className="metric-value">{currentRatio.toFixed(2)}x</div>
          <div className={`metric-change ${currentRatio >= 1.5 ? 'positive' : currentRatio >= 1 ? 'neutral' : 'negative'}`}>
            {currentRatio >= 1.5 ? 'Strong' : currentRatio >= 1 ? 'Adequate' : 'Weak'} Liquidity
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Debt/Equity</div>
          <div className="metric-value">{debtToEquity.toFixed(2)}x</div>
          <div className={`metric-change ${debtToEquity <= 1 ? 'positive' : debtToEquity <= 2 ? 'neutral' : 'negative'}`}>
            {debtToEquity <= 1 ? 'Conservative' : debtToEquity <= 2 ? 'Moderate' : 'High'} Leverage
          </div>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <h3>Asset Composition</h3>
          <div className="pie-container">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={assetComposition}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {assetComposition.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value, true)}
                  contentStyle={{
                    background: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {assetComposition.map((item, index) => (
                <div key={item.name} className="legend-item">
                  <span className="legend-color" style={{ background: COLORS[index % COLORS.length] }} />
                  <span className="legend-label">{item.name}</span>
                  <span className="legend-value">{formatPercent(item.value / totalAssets)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="chart-card">
          <h3>Capital Structure</h3>
          <div className="pie-container">
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={capitalStructure}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                >
                  {capitalStructure.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  formatter={(value: number) => formatCurrency(value, true)}
                  contentStyle={{
                    background: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="pie-legend">
              {capitalStructure.map((item, index) => (
                <div key={item.name} className="legend-item">
                  <span className="legend-color" style={{ background: COLORS[index % COLORS.length] }} />
                  <span className="legend-label">{item.name}</span>
                  <span className="legend-value">{formatPercent(item.value / totalAssets)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="chart-card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3>Working Capital Trend ($B)</h3>
        <ResponsiveContainer width="100%" height={250}>
          <BarChart data={workingCapitalData}>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
            <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} />
            <YAxis stroke="var(--color-text-muted)" fontSize={12} />
            <Tooltip
              contentStyle={{
                background: 'var(--color-bg-secondary)',
                border: '1px solid var(--color-border)',
                borderRadius: '8px',
              }}
            />
            <Legend />
            <Bar dataKey="currentAssets" fill="var(--color-chart-1)" name="Current Assets" radius={[4, 4, 0, 0]} />
            <Bar dataKey="currentLiabilities" fill="var(--color-chart-5)" name="Current Liabilities" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="tables-row">
        <div className="statement-section">
          <h3>Assets</h3>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Line Item</th>
                  {years.map(year => (
                    <th key={year} className="text-right">{year}</th>
                  ))}
                  <th className="text-right">% of Assets</th>
                </tr>
              </thead>
              <tbody>
                {orderedAssets.map(key => {
                  const values = items[key] || [];
                  const isHighlight = highlightRows.includes(key);
                  
                  return (
                    <tr key={key} className={isHighlight ? 'row-highlight' : ''}>
                      <td>{formatLineItemName(key)}</td>
                      {values.map((value, i) => (
                        <td key={i} className="text-right">
                          {formatCurrency(value, true)}
                        </td>
                      ))}
                      <td className="text-right text-muted">
                        {formatPercent(commonSize[key]?.[0] || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="statement-section">
          <h3>Liabilities & Equity</h3>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Line Item</th>
                  {years.map(year => (
                    <th key={year} className="text-right">{year}</th>
                  ))}
                  <th className="text-right">% of Assets</th>
                </tr>
              </thead>
              <tbody>
                {orderedLiabilitiesEquity.map(key => {
                  const values = items[key] || [];
                  const isHighlight = highlightRows.includes(key);
                  
                  return (
                    <tr key={key} className={isHighlight ? 'row-highlight' : ''}>
                      <td>{formatLineItemName(key)}</td>
                      {values.map((value, i) => (
                        <td key={i} className="text-right">
                          {formatCurrency(value, true)}
                        </td>
                      ))}
                      <td className="text-right text-muted">
                        {formatPercent(commonSize[key]?.[0] || 0)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <style>{`
        .balance-sheet-tab {
          animation: fadeIn 0.4s ease-out;
        }

        .tab-header {
          margin-bottom: var(--space-6);
        }

        .tab-header h2 {
          font-size: 1.5rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-1);
        }

        .tab-header p {
          color: var(--color-text-secondary);
        }

        .metrics-row {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .metrics-row {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .metrics-row {
            grid-template-columns: 1fr;
          }
        }

        .charts-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .charts-row {
            grid-template-columns: 1fr;
          }
        }

        .chart-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
        }

        .chart-card h3 {
          font-size: 0.9375rem;
          font-weight: 500;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .pie-container {
          display: flex;
          align-items: center;
          gap: var(--space-4);
        }

        @media (max-width: 640px) {
          .pie-container {
            flex-direction: column;
          }
        }

        .pie-legend {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .legend-item {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          font-size: 0.8125rem;
        }

        .legend-color {
          width: 12px;
          height: 12px;
          border-radius: 2px;
        }

        .legend-label {
          color: var(--color-text-secondary);
          flex: 1;
        }

        .legend-value {
          color: var(--color-text-muted);
          font-family: var(--font-mono);
        }

        .tables-row {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-4);
        }

        @media (max-width: 1200px) {
          .tables-row {
            grid-template-columns: 1fr;
          }
        }

        .statement-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .statement-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }
      `}</style>
    </div>
  );
}
