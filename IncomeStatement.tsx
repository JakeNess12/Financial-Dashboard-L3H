import { StatementData, GrowthAnalysis } from '../types/financial';
import { formatCurrency, formatPercent, formatLineItemName, getChangeColor, getChangeArrow } from '../utils/formatters';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area
} from 'recharts';

interface IncomeStatementTabProps {
  data: StatementData;
  growth: GrowthAnalysis;
  commonSize: { [key: string]: number[] };
}

const incomeStatementOrder = [
  'revenue',
  'costOfRevenue',
  'grossProfit',
  'researchAndDevelopment',
  'sellingGeneralAdmin',
  'operatingExpenses',
  'operatingIncome',
  'interestExpense',
  'interestIncome',
  'otherIncome',
  'pretaxIncome',
  'taxExpense',
  'netIncome',
  'ebitda',
];

const highlightRows = ['revenue', 'grossProfit', 'operatingIncome', 'netIncome', 'ebitda'];

export default function IncomeStatementTab({ data, growth, commonSize }: IncomeStatementTabProps) {
  const { years, items } = data;

  const revenueChartData = years.map((year, i) => ({
    year,
    revenue: (items.revenue?.[i] || 0) / 1e9,
    costOfRevenue: (items.costOfRevenue?.[i] || 0) / 1e9,
    grossProfit: (items.grossProfit?.[i] || 0) / 1e9,
  })).reverse();

  const profitabilityChartData = years.map((year, i) => ({
    year,
    grossMargin: (commonSize.grossProfit?.[i] || 0) * 100,
    operatingMargin: (commonSize.operatingIncome?.[i] || 0) * 100,
    netMargin: (commonSize.netIncome?.[i] || 0) * 100,
  })).reverse();

  const orderedItems = incomeStatementOrder.filter(key => items[key]?.some(v => v !== 0));

  return (
    <div className="income-statement-tab">
      <div className="tab-header">
        <h2>Income Statement Analysis</h2>
        <p>Revenue, costs, and profitability trends</p>
      </div>

      <div className="metrics-row">
        <div className="metric-card">
          <div className="metric-label">Revenue (Latest)</div>
          <div className="metric-value">{formatCurrency(items.revenue?.[0] || 0, true)}</div>
          <div className={`metric-change ${growth.revenueGrowth[0] >= 0 ? 'positive' : 'negative'}`}>
            {getChangeArrow(growth.revenueGrowth[0])} {formatPercent(growth.revenueGrowth[0])} YoY
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Gross Profit</div>
          <div className="metric-value">{formatCurrency(items.grossProfit?.[0] || 0, true)}</div>
          <div className="metric-change neutral">
            {formatPercent(commonSize.grossProfit?.[0] || 0)} margin
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Operating Income</div>
          <div className="metric-value">{formatCurrency(items.operatingIncome?.[0] || 0, true)}</div>
          <div className="metric-change neutral">
            {formatPercent(commonSize.operatingIncome?.[0] || 0)} margin
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-label">Net Income</div>
          <div className="metric-value">{formatCurrency(items.netIncome?.[0] || 0, true)}</div>
          <div className={`metric-change ${growth.netIncomeGrowth[0] >= 0 ? 'positive' : 'negative'}`}>
            {getChangeArrow(growth.netIncomeGrowth[0])} {formatPercent(growth.netIncomeGrowth[0])} YoY
          </div>
        </div>
      </div>

      <div className="charts-row">
        <div className="chart-card">
          <h3>Revenue & Gross Profit ($B)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={revenueChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                  labelStyle={{ color: 'var(--color-text-primary)' }}
                />
                <Bar dataKey="revenue" fill="var(--color-chart-1)" name="Revenue" radius={[4, 4, 0, 0]} />
                <Bar dataKey="grossProfit" fill="var(--color-chart-3)" name="Gross Profit" radius={[4, 4, 0, 0]} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="chart-card">
          <h3>Profitability Margins (%)</h3>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={250}>
              <ComposedChart data={profitabilityChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                />
                <Area type="monotone" dataKey="grossMargin" fill="rgba(59, 130, 246, 0.1)" stroke="var(--color-chart-1)" name="Gross Margin" />
                <Line type="monotone" dataKey="operatingMargin" stroke="var(--color-chart-3)" strokeWidth={2} name="Operating Margin" dot={{ fill: 'var(--color-chart-3)' }} />
                <Line type="monotone" dataKey="netMargin" stroke="var(--color-chart-2)" strokeWidth={2} name="Net Margin" dot={{ fill: 'var(--color-chart-2)' }} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="statement-section">
        <h3>Income Statement Detail</h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Line Item</th>
                {years.map(year => (
                  <th key={year} className="text-right">{year}</th>
                ))}
                <th className="text-right">Common Size</th>
                <th className="text-right">YoY Change</th>
              </tr>
            </thead>
            <tbody>
              {orderedItems.map(key => {
                const values = items[key] || [];
                const isHighlight = highlightRows.includes(key);
                const yoyChange = values.length >= 2 && values[1] !== 0
                  ? (values[0] - values[1]) / Math.abs(values[1])
                  : 0;
                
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
                    <td className="text-right" style={{ color: getChangeColor(yoyChange) }}>
                      {formatPercent(yoyChange)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="growth-section">
        <h3>Growth Analysis</h3>
        <div className="growth-grid">
          <div className="growth-item">
            <span className="growth-label">Revenue CAGR</span>
            <span className="growth-value" style={{ color: getChangeColor(growth.cagr.revenue) }}>
              {formatPercent(growth.cagr.revenue)}
            </span>
          </div>
          <div className="growth-item">
            <span className="growth-label">Net Income CAGR</span>
            <span className="growth-value" style={{ color: getChangeColor(growth.cagr.netIncome) }}>
              {formatPercent(growth.cagr.netIncome)}
            </span>
          </div>
        </div>
      </div>

      <style>{`
        .income-statement-tab {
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

        .statement-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          margin-bottom: var(--space-6);
        }

        .statement-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .growth-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .growth-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .growth-grid {
          display: flex;
          gap: var(--space-8);
        }

        .growth-item {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .growth-label {
          font-size: 0.8125rem;
          color: var(--color-text-muted);
        }

        .growth-value {
          font-size: 1.5rem;
          font-weight: 600;
          font-family: var(--font-mono);
        }
      `}</style>
    </div>
  );
}
