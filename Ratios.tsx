import { Ratios } from '../types/financial';
import { formatPercent, formatRatio, formatDays, formatLineItemName, getRatioFormat } from '../utils/formatters';
import { 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  Radar,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';

interface RatiosTabProps {
  ratios: Ratios;
  years: string[];
}

interface RatioCardProps {
  label: string;
  value: number;
  format: (v: number) => string;
  benchmark?: { low: number; high: number };
}

function RatioCard({ label, value, format, benchmark }: RatioCardProps) {
  let status: 'good' | 'warning' | 'bad' | 'neutral' = 'neutral';
  
  if (benchmark) {
    if (value >= benchmark.high) status = 'good';
    else if (value >= benchmark.low) status = 'warning';
    else status = 'bad';
  }
  
  return (
    <div className={`ratio-card status-${status}`}>
      <div className="ratio-label">{label}</div>
      <div className="ratio-value">{format(value)}</div>
      {benchmark && (
        <div className="ratio-benchmark">
          Target: {format(benchmark.low)} - {format(benchmark.high)}
        </div>
      )}
    </div>
  );
}

export default function RatiosTab({ ratios, years }: RatiosTabProps) {
  // DuPont Analysis data
  const dupontData = years.map((year, i) => ({
    year,
    netMargin: (ratios.dupont.netMargin[i] || 0) * 100,
    assetTurnover: ratios.dupont.assetTurnover[i] || 0,
    equityMultiplier: ratios.dupont.equityMultiplier[i] || 0,
    roe: (ratios.dupont.roe[i] || 0) * 100,
  })).reverse();

  // Profitability trend
  const profitabilityTrend = years.map((year, i) => ({
    year,
    grossMargin: (ratios.profitability.grossMargin[i] || 0) * 100,
    operatingMargin: (ratios.profitability.operatingMargin[i] || 0) * 100,
    netMargin: (ratios.profitability.netMargin[i] || 0) * 100,
    roe: (ratios.profitability.roe[i] || 0) * 100,
  })).reverse();

  // Radar chart data (normalized 0-100)
  const radarData = [
    { 
      metric: 'Profitability', 
      value: Math.min(100, (ratios.profitability.netMargin[0] || 0) * 500), // 20% = 100
      fullMark: 100 
    },
    { 
      metric: 'Liquidity', 
      value: Math.min(100, (ratios.liquidity.currentRatio[0] || 0) * 50), // 2x = 100
      fullMark: 100 
    },
    { 
      metric: 'Efficiency', 
      value: Math.min(100, (ratios.efficiency.assetTurnover[0] || 0) * 100), // 1x = 100
      fullMark: 100 
    },
    { 
      metric: 'Leverage', 
      value: Math.min(100, Math.max(0, 100 - (ratios.leverage.debtToEquity[0] || 0) * 50)), // lower is better
      fullMark: 100 
    },
    { 
      metric: 'Returns', 
      value: Math.min(100, (ratios.profitability.roe[0] || 0) * 500), // 20% = 100
      fullMark: 100 
    },
  ];

  return (
    <div className="ratios-tab">
      <div className="tab-header">
        <h2>Financial Ratios Analysis</h2>
        <p>Key performance indicators and DuPont decomposition</p>
      </div>

      {/* Overview Radar Chart */}
      <div className="overview-section">
        <div className="chart-card">
          <h3>Financial Health Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={radarData}>
              <PolarGrid stroke="var(--color-border)" />
              <PolarAngleAxis dataKey="metric" stroke="var(--color-text-secondary)" fontSize={12} />
              <Radar
                name="Score"
                dataKey="value"
                stroke="var(--color-accent-primary)"
                fill="var(--color-accent-primary)"
                fillOpacity={0.3}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3>Profitability Trend (%)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={profitabilityTrend}>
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
              <Legend />
              <Line type="monotone" dataKey="grossMargin" stroke="var(--color-chart-1)" name="Gross Margin" strokeWidth={2} dot />
              <Line type="monotone" dataKey="operatingMargin" stroke="var(--color-chart-3)" name="Operating Margin" strokeWidth={2} dot />
              <Line type="monotone" dataKey="netMargin" stroke="var(--color-chart-2)" name="Net Margin" strokeWidth={2} dot />
              <Line type="monotone" dataKey="roe" stroke="var(--color-chart-4)" name="ROE" strokeWidth={2} dot />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Ratio Categories */}
      <div className="ratio-categories">
        {/* Profitability */}
        <div className="ratio-category">
          <h3>Profitability Ratios</h3>
          <div className="ratio-grid">
            <RatioCard 
              label="Gross Margin" 
              value={ratios.profitability.grossMargin[0]} 
              format={formatPercent}
              benchmark={{ low: 0.3, high: 0.5 }}
            />
            <RatioCard 
              label="Operating Margin" 
              value={ratios.profitability.operatingMargin[0]} 
              format={formatPercent}
              benchmark={{ low: 0.1, high: 0.2 }}
            />
            <RatioCard 
              label="Net Margin" 
              value={ratios.profitability.netMargin[0]} 
              format={formatPercent}
              benchmark={{ low: 0.05, high: 0.15 }}
            />
            <RatioCard 
              label="Return on Assets" 
              value={ratios.profitability.roa[0]} 
              format={formatPercent}
              benchmark={{ low: 0.05, high: 0.1 }}
            />
            <RatioCard 
              label="Return on Equity" 
              value={ratios.profitability.roe[0]} 
              format={formatPercent}
              benchmark={{ low: 0.1, high: 0.2 }}
            />
            <RatioCard 
              label="Return on Invested Capital" 
              value={ratios.profitability.roic[0]} 
              format={formatPercent}
              benchmark={{ low: 0.08, high: 0.15 }}
            />
          </div>
        </div>

        {/* Liquidity */}
        <div className="ratio-category">
          <h3>Liquidity Ratios</h3>
          <div className="ratio-grid">
            <RatioCard 
              label="Current Ratio" 
              value={ratios.liquidity.currentRatio[0]} 
              format={formatRatio}
              benchmark={{ low: 1.0, high: 2.0 }}
            />
            <RatioCard 
              label="Quick Ratio" 
              value={ratios.liquidity.quickRatio[0]} 
              format={formatRatio}
              benchmark={{ low: 0.8, high: 1.5 }}
            />
            <RatioCard 
              label="Cash Ratio" 
              value={ratios.liquidity.cashRatio[0]} 
              format={formatRatio}
              benchmark={{ low: 0.2, high: 0.5 }}
            />
          </div>
        </div>

        {/* Leverage */}
        <div className="ratio-category">
          <h3>Leverage Ratios</h3>
          <div className="ratio-grid">
            <RatioCard 
              label="Debt-to-Equity" 
              value={ratios.leverage.debtToEquity[0]} 
              format={formatRatio}
            />
            <RatioCard 
              label="Debt-to-Assets" 
              value={ratios.leverage.debtToAssets[0]} 
              format={formatPercent}
            />
            <RatioCard 
              label="Interest Coverage" 
              value={ratios.leverage.interestCoverage[0]} 
              format={formatRatio}
              benchmark={{ low: 3, high: 8 }}
            />
            <RatioCard 
              label="Equity Multiplier" 
              value={ratios.leverage.equityMultiplier[0]} 
              format={formatRatio}
            />
          </div>
        </div>

        {/* Efficiency */}
        <div className="ratio-category">
          <h3>Efficiency Ratios</h3>
          <div className="ratio-grid">
            <RatioCard 
              label="Asset Turnover" 
              value={ratios.efficiency.assetTurnover[0]} 
              format={formatRatio}
            />
            <RatioCard 
              label="Inventory Turnover" 
              value={ratios.efficiency.inventoryTurnover[0]} 
              format={formatRatio}
            />
            <RatioCard 
              label="Receivables Turnover" 
              value={ratios.efficiency.receivablesTurnover[0]} 
              format={formatRatio}
            />
            <RatioCard 
              label="Days Sales Outstanding" 
              value={ratios.efficiency.dso[0]} 
              format={formatDays}
            />
            <RatioCard 
              label="Days Inventory Outstanding" 
              value={ratios.efficiency.dio[0]} 
              format={formatDays}
            />
            <RatioCard 
              label="Cash Conversion Cycle" 
              value={ratios.efficiency.cashConversionCycle[0]} 
              format={formatDays}
            />
          </div>
        </div>
      </div>

      {/* DuPont Analysis */}
      <div className="dupont-section">
        <h3>DuPont Analysis</h3>
        <p className="dupont-description">
          ROE = Net Margin × Asset Turnover × Equity Multiplier
        </p>
        
        <div className="dupont-formula">
          <div className="dupont-component">
            <div className="component-value">{formatPercent(ratios.dupont.netMargin[0])}</div>
            <div className="component-label">Net Margin</div>
            <div className="component-sublabel">Net Income / Revenue</div>
          </div>
          <span className="dupont-operator">×</span>
          <div className="dupont-component">
            <div className="component-value">{formatRatio(ratios.dupont.assetTurnover[0])}</div>
            <div className="component-label">Asset Turnover</div>
            <div className="component-sublabel">Revenue / Assets</div>
          </div>
          <span className="dupont-operator">×</span>
          <div className="dupont-component">
            <div className="component-value">{formatRatio(ratios.dupont.equityMultiplier[0])}</div>
            <div className="component-label">Equity Multiplier</div>
            <div className="component-sublabel">Assets / Equity</div>
          </div>
          <span className="dupont-operator">=</span>
          <div className="dupont-component result">
            <div className="component-value">{formatPercent(ratios.dupont.roe[0])}</div>
            <div className="component-label">ROE</div>
          </div>
        </div>
        
        <div className="dupont-table">
          <table className="data-table">
            <thead>
              <tr>
                <th>Component</th>
                {years.map(year => (
                  <th key={year} className="text-right">{year}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Net Margin</td>
                {ratios.dupont.netMargin.map((v, i) => (
                  <td key={i} className="text-right">{formatPercent(v)}</td>
                ))}
              </tr>
              <tr>
                <td>Asset Turnover</td>
                {ratios.dupont.assetTurnover.map((v, i) => (
                  <td key={i} className="text-right">{formatRatio(v)}</td>
                ))}
              </tr>
              <tr>
                <td>Equity Multiplier</td>
                {ratios.dupont.equityMultiplier.map((v, i) => (
                  <td key={i} className="text-right">{formatRatio(v)}</td>
                ))}
              </tr>
              <tr className="row-highlight">
                <td><strong>ROE</strong></td>
                {ratios.dupont.roe.map((v, i) => (
                  <td key={i} className="text-right"><strong>{formatPercent(v)}</strong></td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <style>{`
        .ratios-tab {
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

        .overview-section {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .overview-section {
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

        .ratio-categories {
          display: grid;
          gap: var(--space-6);
          margin-bottom: var(--space-6);
        }

        .ratio-category {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .ratio-category h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .ratio-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
          gap: var(--space-3);
        }

        .ratio-card {
          background: var(--color-bg-tertiary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-3);
          transition: border-color 0.2s;
        }

        .ratio-card.status-good {
          border-left: 3px solid var(--color-accent-success);
        }

        .ratio-card.status-warning {
          border-left: 3px solid var(--color-accent-warning);
        }

        .ratio-card.status-bad {
          border-left: 3px solid var(--color-accent-danger);
        }

        .ratio-label {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-bottom: var(--space-1);
        }

        .ratio-value {
          font-size: 1.25rem;
          font-weight: 600;
          font-family: var(--font-mono);
          color: var(--color-text-primary);
        }

        .ratio-benchmark {
          font-size: 0.6875rem;
          color: var(--color-text-muted);
          margin-top: var(--space-1);
        }

        .dupont-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .dupont-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-2);
        }

        .dupont-description {
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          margin-bottom: var(--space-6);
        }

        .dupont-formula {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
          flex-wrap: wrap;
        }

        .dupont-component {
          text-align: center;
          padding: var(--space-4);
          background: var(--color-bg-tertiary);
          border-radius: var(--radius-md);
          min-width: 120px;
        }

        .dupont-component.result {
          background: rgba(59, 130, 246, 0.1);
          border: 1px solid var(--color-accent-primary);
        }

        .component-value {
          font-size: 1.5rem;
          font-weight: 700;
          font-family: var(--font-mono);
          color: var(--color-text-primary);
        }

        .dupont-component.result .component-value {
          color: var(--color-accent-primary);
        }

        .component-label {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          margin-top: var(--space-1);
        }

        .component-sublabel {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }

        .dupont-operator {
          font-size: 1.5rem;
          color: var(--color-text-muted);
          font-weight: 300;
        }

        .dupont-table {
          overflow-x: auto;
        }
      `}</style>
    </div>
  );
}
