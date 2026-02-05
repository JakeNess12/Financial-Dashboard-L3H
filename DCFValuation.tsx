import { useState } from 'react';
import { DCFInputs, DCFOutput, FinancialData } from '../types/financial';
import { formatCurrency, formatPercent } from '../utils/formatters';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';

interface DCFValuationProps {
  inputs: DCFInputs;
  output: DCFOutput;
  onInputsChange: (inputs: DCFInputs) => void;
  baseData: FinancialData;
}

export default function DCFValuation({ inputs, output, onInputsChange, baseData }: DCFValuationProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);

  const handleInputChange = (key: keyof DCFInputs, value: number) => {
    onInputsChange({
      ...inputs,
      [key]: value,
    });
  };

  // Prepare chart data
  const projectionChartData = output.projections.map(p => ({
    year: `Year ${p.year}`,
    fcff: p.fcff / 1e9,
    pvFcff: p.pvFcff / 1e9,
  }));

  const waterfallData = [
    { name: 'PV of FCFF', value: output.projections.reduce((sum, p) => sum + p.pvFcff, 0) / 1e9 },
    { name: 'PV of TV', value: output.pvTerminalValue / 1e9 },
    { name: 'Enterprise Value', value: output.enterpriseValue / 1e9 },
  ];

  const baseRevenue = baseData.incomeStatement.items.revenue?.[0] || 0;
  const baseOpIncome = baseData.incomeStatement.items.operatingIncome?.[0] || 0;

  return (
    <div className="dcf-tab">
      <div className="tab-header">
        <h2>DCF Valuation Model</h2>
        <p>Free Cash Flow to Firm (FCFF) discounted cash flow analysis</p>
      </div>

      {/* Key Output */}
      <div className="valuation-summary">
        <div className="summary-card main">
          <div className="summary-label">Implied Share Price</div>
          <div className="summary-value">
            ${output.impliedSharePrice.toFixed(2)}
          </div>
          <div className="summary-detail">
            Based on {formatPercent(inputs.wacc)} WACC, {formatPercent(inputs.terminalGrowthRate)} terminal growth
          </div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Enterprise Value</div>
          <div className="summary-value">{formatCurrency(output.enterpriseValue, true)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Equity Value</div>
          <div className="summary-value">{formatCurrency(output.equityValue, true)}</div>
        </div>
        <div className="summary-card">
          <div className="summary-label">Terminal Value</div>
          <div className="summary-value">{formatCurrency(output.terminalValue, true)}</div>
          <div className="summary-detail">
            {formatPercent(output.pvTerminalValue / output.enterpriseValue)} of EV
          </div>
        </div>
      </div>

      <div className="dcf-layout">
        {/* Assumptions Panel */}
        <div className="assumptions-panel">
          <h3>Model Assumptions</h3>
          
          <div className="input-group">
            <label>Revenue Growth Rate</label>
            <div className="input-with-unit">
              <input
                type="number"
                value={(inputs.revenueGrowthRate * 100).toFixed(1)}
                onChange={(e) => handleInputChange('revenueGrowthRate', parseFloat(e.target.value) / 100)}
                step="0.5"
              />
              <span>%</span>
            </div>
            <div className="input-hint">Base: {formatCurrency(baseRevenue, true)}</div>
          </div>

          <div className="input-group">
            <label>Operating Margin</label>
            <div className="input-with-unit">
              <input
                type="number"
                value={(inputs.operatingMargin * 100).toFixed(1)}
                onChange={(e) => handleInputChange('operatingMargin', parseFloat(e.target.value) / 100)}
                step="0.5"
              />
              <span>%</span>
            </div>
            <div className="input-hint">Historical: {formatPercent(baseOpIncome / baseRevenue)}</div>
          </div>

          <div className="input-group">
            <label>WACC (Discount Rate)</label>
            <div className="input-with-unit">
              <input
                type="number"
                value={(inputs.wacc * 100).toFixed(1)}
                onChange={(e) => handleInputChange('wacc', parseFloat(e.target.value) / 100)}
                step="0.5"
              />
              <span>%</span>
            </div>
          </div>

          <div className="input-group">
            <label>Terminal Growth Rate</label>
            <div className="input-with-unit">
              <input
                type="number"
                value={(inputs.terminalGrowthRate * 100).toFixed(1)}
                onChange={(e) => handleInputChange('terminalGrowthRate', parseFloat(e.target.value) / 100)}
                step="0.25"
              />
              <span>%</span>
            </div>
          </div>

          <div className="input-group">
            <label>Projection Years</label>
            <div className="input-with-unit">
              <input
                type="number"
                value={inputs.projectionYears}
                onChange={(e) => handleInputChange('projectionYears', parseInt(e.target.value))}
                min={3}
                max={10}
              />
              <span>yrs</span>
            </div>
          </div>

          <div className="input-group">
            <label>Shares Outstanding</label>
            <div className="input-with-unit">
              <input
                type="number"
                value={(inputs.sharesOutstanding / 1e9).toFixed(2)}
                onChange={(e) => handleInputChange('sharesOutstanding', parseFloat(e.target.value) * 1e9)}
                step="0.1"
              />
              <span>B</span>
            </div>
          </div>

          <button 
            className="advanced-toggle"
            onClick={() => setShowAdvanced(!showAdvanced)}
          >
            {showAdvanced ? '− Hide' : '+ Show'} Advanced
          </button>

          {showAdvanced && (
            <div className="advanced-inputs">
              <div className="input-group">
                <label>Tax Rate</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={(inputs.taxRate * 100).toFixed(0)}
                    onChange={(e) => handleInputChange('taxRate', parseFloat(e.target.value) / 100)}
                    step="1"
                  />
                  <span>%</span>
                </div>
              </div>

              <div className="input-group">
                <label>D&A (% of Revenue)</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={(inputs.depreciationRate * 100).toFixed(1)}
                    onChange={(e) => handleInputChange('depreciationRate', parseFloat(e.target.value) / 100)}
                    step="0.5"
                  />
                  <span>%</span>
                </div>
              </div>

              <div className="input-group">
                <label>CapEx (% of Revenue)</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={(inputs.capexRate * 100).toFixed(1)}
                    onChange={(e) => handleInputChange('capexRate', parseFloat(e.target.value) / 100)}
                    step="0.5"
                  />
                  <span>%</span>
                </div>
              </div>

              <div className="input-group">
                <label>NWC (% of Revenue)</label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    value={(inputs.nwcRate * 100).toFixed(1)}
                    onChange={(e) => handleInputChange('nwcRate', parseFloat(e.target.value) / 100)}
                    step="0.5"
                  />
                  <span>%</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Projections and Charts */}
        <div className="projections-panel">
          <div className="chart-card">
            <h3>Free Cash Flow Projections ($B)</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={projectionChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                <XAxis dataKey="year" stroke="var(--color-text-muted)" fontSize={12} />
                <YAxis stroke="var(--color-text-muted)" fontSize={12} />
                <Tooltip
                  contentStyle={{
                    background: 'var(--color-bg-secondary)',
                    border: '1px solid var(--color-border)',
                    borderRadius: '8px',
                  }}
                  formatter={(value: number) => `$${value.toFixed(1)}B`}
                />
                <Area 
                  type="monotone" 
                  dataKey="fcff" 
                  stroke="var(--color-chart-1)" 
                  fill="rgba(59, 130, 246, 0.2)"
                  name="FCFF"
                />
                <Area 
                  type="monotone" 
                  dataKey="pvFcff" 
                  stroke="var(--color-chart-3)" 
                  fill="rgba(16, 185, 129, 0.2)"
                  name="PV of FCFF"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>

          <div className="projections-table">
            <h3>Detailed Projections</h3>
            <div className="table-container">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Year</th>
                    <th className="text-right">Revenue</th>
                    <th className="text-right">EBIT</th>
                    <th className="text-right">NOPAT</th>
                    <th className="text-right">D&A</th>
                    <th className="text-right">CapEx</th>
                    <th className="text-right">ΔNWC</th>
                    <th className="text-right">FCFF</th>
                    <th className="text-right">PV Factor</th>
                    <th className="text-right">PV of FCFF</th>
                  </tr>
                </thead>
                <tbody>
                  {output.projections.map((p) => (
                    <tr key={p.year}>
                      <td>Year {p.year}</td>
                      <td className="text-right">{formatCurrency(p.revenue, true)}</td>
                      <td className="text-right">{formatCurrency(p.ebit, true)}</td>
                      <td className="text-right">{formatCurrency(p.nopat, true)}</td>
                      <td className="text-right">{formatCurrency(p.depreciation, true)}</td>
                      <td className="text-right">{formatCurrency(-p.capex, true)}</td>
                      <td className="text-right">{formatCurrency(-p.nwcChange, true)}</td>
                      <td className="text-right">{formatCurrency(p.fcff, true)}</td>
                      <td className="text-right">{(1 / p.discountFactor).toFixed(3)}</td>
                      <td className="text-right">{formatCurrency(p.pvFcff, true)}</td>
                    </tr>
                  ))}
                  <tr className="row-highlight">
                    <td colSpan={9}><strong>Terminal Value</strong></td>
                    <td className="text-right"><strong>{formatCurrency(output.pvTerminalValue, true)}</strong></td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Sensitivity Analysis */}
      <div className="sensitivity-section">
        <h3>Sensitivity Analysis</h3>
        <p className="sensitivity-description">
          Implied share price at different WACC and terminal growth rate combinations
        </p>
        
        <div className="sensitivity-table-container">
          <table className="sensitivity-table">
            <thead>
              <tr>
                <th></th>
                <th colSpan={output.sensitivityMatrix.growthValues.length} className="text-center">
                  Terminal Growth Rate
                </th>
              </tr>
              <tr>
                <th>WACC</th>
                {output.sensitivityMatrix.growthValues.map((g, i) => (
                  <th key={i} className="text-center">{formatPercent(g)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {output.sensitivityMatrix.waccValues.map((w, i) => (
                <tr key={i}>
                  <td className="wacc-cell">{formatPercent(w)}</td>
                  {output.sensitivityMatrix.prices[i].map((price, j) => {
                    const isBase = i === 2 && j === 2;
                    const diff = price - output.impliedSharePrice;
                    const diffPct = diff / output.impliedSharePrice;
                    
                    return (
                      <td 
                        key={j} 
                        className={`price-cell ${isBase ? 'base' : ''}`}
                        style={{
                          background: isBase 
                            ? 'rgba(59, 130, 246, 0.3)'
                            : diffPct > 0.1 
                              ? 'rgba(16, 185, 129, 0.2)'
                              : diffPct < -0.1 
                                ? 'rgba(239, 68, 68, 0.2)'
                                : 'transparent'
                        }}
                      >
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

      <style>{`
        .dcf-tab {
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

        .valuation-summary {
          display: grid;
          grid-template-columns: 2fr 1fr 1fr 1fr;
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .valuation-summary {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media (max-width: 640px) {
          .valuation-summary {
            grid-template-columns: 1fr;
          }
        }

        .summary-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
        }

        .summary-card.main {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
          border-color: var(--color-accent-primary);
        }

        .summary-label {
          font-size: 0.8125rem;
          color: var(--color-text-muted);
          margin-bottom: var(--space-1);
        }

        .summary-value {
          font-size: 1.75rem;
          font-weight: 700;
          font-family: var(--font-mono);
          color: var(--color-text-primary);
        }

        .summary-card.main .summary-value {
          font-size: 2.5rem;
          color: var(--color-accent-primary);
        }

        .summary-detail {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-top: var(--space-1);
        }

        .dcf-layout {
          display: grid;
          grid-template-columns: 300px 1fr;
          gap: var(--space-6);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .dcf-layout {
            grid-template-columns: 1fr;
          }
        }

        .assumptions-panel {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          height: fit-content;
        }

        .assumptions-panel h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .input-group {
          margin-bottom: var(--space-4);
        }

        .input-group label {
          display: block;
          font-size: 0.8125rem;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-1);
        }

        .input-with-unit {
          display: flex;
          align-items: center;
          gap: var(--space-2);
        }

        .input-with-unit input {
          flex: 1;
          background: var(--color-bg-tertiary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-2) var(--space-3);
          color: var(--color-text-primary);
          font-family: var(--font-mono);
          font-size: 0.875rem;
        }

        .input-with-unit input:focus {
          outline: none;
          border-color: var(--color-accent-primary);
        }

        .input-with-unit span {
          color: var(--color-text-muted);
          font-size: 0.875rem;
          min-width: 24px;
        }

        .input-hint {
          font-size: 0.6875rem;
          color: var(--color-text-muted);
          margin-top: var(--space-1);
        }

        .advanced-toggle {
          width: 100%;
          background: var(--color-bg-tertiary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-2);
          color: var(--color-text-secondary);
          font-size: 0.8125rem;
          cursor: pointer;
          margin-top: var(--space-2);
          margin-bottom: var(--space-4);
          transition: background 0.2s;
        }

        .advanced-toggle:hover {
          background: var(--color-bg-hover);
        }

        .advanced-inputs {
          border-top: 1px solid var(--color-border);
          padding-top: var(--space-4);
        }

        .projections-panel {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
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

        .projections-table {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
        }

        .projections-table h3 {
          font-size: 0.9375rem;
          font-weight: 500;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .sensitivity-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .sensitivity-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-2);
        }

        .sensitivity-description {
          color: var(--color-text-secondary);
          font-size: 0.875rem;
          margin-bottom: var(--space-4);
        }

        .sensitivity-table-container {
          overflow-x: auto;
        }

        .sensitivity-table {
          width: 100%;
          border-collapse: collapse;
          font-size: 0.875rem;
        }

        .sensitivity-table th,
        .sensitivity-table td {
          padding: var(--space-3);
          text-align: center;
          border: 1px solid var(--color-border);
        }

        .sensitivity-table th {
          background: var(--color-bg-tertiary);
          color: var(--color-text-secondary);
          font-weight: 500;
        }

        .wacc-cell {
          background: var(--color-bg-tertiary);
          color: var(--color-text-secondary);
          font-weight: 500;
        }

        .price-cell {
          font-family: var(--font-mono);
          color: var(--color-text-primary);
          transition: background 0.2s;
        }

        .price-cell.base {
          font-weight: 700;
          border: 2px solid var(--color-accent-primary);
        }
      `}</style>
    </div>
  );
}
