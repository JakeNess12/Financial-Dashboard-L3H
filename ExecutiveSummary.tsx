import { ExecutiveSummary, PorterAnalysis, Ratios, DCFOutput } from '../types/financial';
import { formatCurrency, formatPercent, formatRatio } from '../utils/formatters';
import { 
  CheckCircle, 
  AlertTriangle, 
  MinusCircle, 
  Copy, 
  Download,
  TrendingUp,
  Shield,
  DollarSign
} from 'lucide-react';

interface ExecutiveSummaryTabProps {
  summary: ExecutiveSummary;
  porter: PorterAnalysis;
  ratios: Ratios | null;
  dcf: DCFOutput | null;
}

export default function ExecutiveSummaryTab({ summary, porter, ratios, dcf }: ExecutiveSummaryTabProps) {
  const copyToClipboard = () => {
    const text = `
FINANCIAL ANALYSIS: ${summary.companyName}
Analysis Date: ${summary.analysisDate}

BOTTOM LINE UP FRONT (BLUF)
${summary.bluf.replace(/\*\*/g, '')}

KEY FINDINGS
${summary.keyFindings.map(f => `• [${f.impact.toUpperCase()}] ${f.category}: ${f.finding}`).join('\n')}

PORTER'S FIVE FORCES (Score: ${porter.overallScore.toFixed(1)}/5)
• Threat of New Entrants: ${porter.threatOfNewEntrants.score}/5
• Supplier Power: ${porter.bargainingPowerSuppliers.score}/5
• Buyer Power: ${porter.bargainingPowerBuyers.score}/5
• Threat of Substitutes: ${porter.threatOfSubstitutes.score}/5
• Industry Rivalry: ${porter.industryRivalry.score}/5
${porter.summary ? `\nSummary: ${porter.summary}` : ''}

${dcf ? `DCF VALUATION
• Implied Share Price: $${dcf.impliedSharePrice.toFixed(2)}
• Enterprise Value: ${formatCurrency(dcf.enterpriseValue, true)}
• Equity Value: ${formatCurrency(dcf.equityValue, true)}
` : ''}

RECOMMENDATION
${summary.recommendation}

${summary.riskFactors.length > 0 ? `RISK FACTORS
${summary.riskFactors.map(r => `• ${r}`).join('\n')}` : ''}
    `.trim();
    
    navigator.clipboard.writeText(text);
  };

  const downloadReport = () => {
    const content = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Financial Analysis - ${summary.companyName}</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 800px; margin: 0 auto; padding: 40px; color: #1a1a1a; }
    h1 { color: #0f172a; border-bottom: 2px solid #3b82f6; padding-bottom: 10px; }
    h2 { color: #334155; margin-top: 30px; }
    .bluf { background: #f1f5f9; padding: 20px; border-radius: 8px; margin: 20px 0; border-left: 4px solid #3b82f6; }
    .finding { padding: 10px 0; border-bottom: 1px solid #e2e8f0; }
    .positive { color: #059669; }
    .negative { color: #dc2626; }
    .neutral { color: #64748b; }
    .metric-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 15px; margin: 20px 0; }
    .metric { background: #f8fafc; padding: 15px; border-radius: 8px; }
    .metric-label { font-size: 12px; color: #64748b; text-transform: uppercase; }
    .metric-value { font-size: 24px; font-weight: bold; color: #0f172a; }
    table { width: 100%; border-collapse: collapse; margin: 20px 0; }
    th, td { padding: 10px; text-align: left; border-bottom: 1px solid #e2e8f0; }
    th { background: #f1f5f9; }
    .footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #e2e8f0; color: #64748b; font-size: 12px; }
  </style>
</head>
<body>
  <h1>Financial Analysis: ${summary.companyName}</h1>
  <p><strong>Analysis Date:</strong> ${summary.analysisDate}</p>
  
  <h2>Bottom Line Up Front (BLUF)</h2>
  <div class="bluf">
    ${summary.bluf.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br>')}
  </div>
  
  <h2>Key Findings</h2>
  ${summary.keyFindings.map(f => `
    <div class="finding">
      <span class="${f.impact}">[${f.impact.toUpperCase()}]</span>
      <strong>${f.category}:</strong> ${f.finding}
    </div>
  `).join('')}
  
  <h2>Porter's Five Forces Analysis</h2>
  <p><strong>Overall Score:</strong> ${porter.overallScore.toFixed(1)}/5 (Industry Attractiveness)</p>
  <table>
    <tr><th>Force</th><th>Score</th><th>Evidence</th></tr>
    <tr><td>Threat of New Entrants</td><td>${porter.threatOfNewEntrants.score}/5</td><td>${porter.threatOfNewEntrants.evidence || '-'}</td></tr>
    <tr><td>Supplier Power</td><td>${porter.bargainingPowerSuppliers.score}/5</td><td>${porter.bargainingPowerSuppliers.evidence || '-'}</td></tr>
    <tr><td>Buyer Power</td><td>${porter.bargainingPowerBuyers.score}/5</td><td>${porter.bargainingPowerBuyers.evidence || '-'}</td></tr>
    <tr><td>Threat of Substitutes</td><td>${porter.threatOfSubstitutes.score}/5</td><td>${porter.threatOfSubstitutes.evidence || '-'}</td></tr>
    <tr><td>Industry Rivalry</td><td>${porter.industryRivalry.score}/5</td><td>${porter.industryRivalry.evidence || '-'}</td></tr>
  </table>
  ${porter.summary ? `<p><strong>Summary:</strong> ${porter.summary}</p>` : ''}
  
  ${dcf ? `
  <h2>DCF Valuation</h2>
  <div class="metric-grid">
    <div class="metric">
      <div class="metric-label">Implied Share Price</div>
      <div class="metric-value">$${dcf.impliedSharePrice.toFixed(2)}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Enterprise Value</div>
      <div class="metric-value">${formatCurrency(dcf.enterpriseValue, true)}</div>
    </div>
    <div class="metric">
      <div class="metric-label">Equity Value</div>
      <div class="metric-value">${formatCurrency(dcf.equityValue, true)}</div>
    </div>
  </div>
  ` : ''}
  
  <h2>Recommendation</h2>
  <p>${summary.recommendation}</p>
  
  ${summary.riskFactors.length > 0 ? `
  <h2>Risk Factors</h2>
  <ul>
    ${summary.riskFactors.map(r => `<li>${r}</li>`).join('')}
  </ul>
  ` : ''}
  
  <div class="footer">
    Generated by Financial Statement Analysis Dashboard
  </div>
</body>
</html>
    `.trim();
    
    const blob = new Blob([content], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${summary.companyName || 'company'}_analysis_${summary.analysisDate}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive': return <CheckCircle size={16} className="icon-positive" />;
      case 'negative': return <AlertTriangle size={16} className="icon-negative" />;
      default: return <MinusCircle size={16} className="icon-neutral" />;
    }
  };

  return (
    <div className="summary-tab">
      <div className="tab-header">
        <div>
          <h2>Executive Summary</h2>
          <p>Bottom Line Up Front (BLUF) analysis</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={copyToClipboard}>
            <Copy size={16} /> Copy Text
          </button>
          <button className="btn btn-primary" onClick={downloadReport}>
            <Download size={16} /> Download Report
          </button>
        </div>
      </div>

      <div className="bluf-section">
        <div className="bluf-header">
          <h3>Bottom Line Up Front</h3>
          <span className="analysis-date">{summary.analysisDate}</span>
        </div>
        <div className="bluf-content">
          {summary.bluf.split('\n').map((line, i) => {
            if (line.startsWith('**')) {
              const text = line.replace(/\*\*/g, '');
              return <p key={i} className="bluf-headline">{text}</p>;
            }
            return <p key={i}>{line}</p>;
          })}
        </div>
      </div>

      <div className="metrics-overview">
        <div className="overview-card">
          <div className="overview-icon">
            <TrendingUp size={24} />
          </div>
          <div className="overview-content">
            <div className="overview-label">Financial Performance</div>
            <div className="overview-stats">
              {ratios && (
                <>
                  <span>Net Margin: {formatPercent(ratios.profitability.netMargin[0])}</span>
                  <span>ROE: {formatPercent(ratios.profitability.roe[0])}</span>
                  <span>Current Ratio: {formatRatio(ratios.liquidity.currentRatio[0])}</span>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon">
            <Shield size={24} />
          </div>
          <div className="overview-content">
            <div className="overview-label">Competitive Position</div>
            <div className="overview-stats">
              <span>Porter Score: {porter.overallScore.toFixed(1)}/5</span>
              <span>Industry Attractiveness: {porter.overallScore >= 3.5 ? 'Favorable' : 'Challenging'}</span>
            </div>
          </div>
        </div>

        <div className="overview-card">
          <div className="overview-icon">
            <DollarSign size={24} />
          </div>
          <div className="overview-content">
            <div className="overview-label">Valuation</div>
            <div className="overview-stats">
              {dcf && (
                <>
                  <span>Implied Price: ${dcf.impliedSharePrice.toFixed(2)}</span>
                  <span>EV: {formatCurrency(dcf.enterpriseValue, true)}</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="findings-section">
        <h3>Key Findings</h3>
        <div className="findings-grid">
          {summary.keyFindings.map((finding, i) => (
            <div key={i} className={`finding-card impact-${finding.impact}`}>
              <div className="finding-header">
                {getImpactIcon(finding.impact)}
                <span className="finding-category">{finding.category}</span>
              </div>
              <p className="finding-text">{finding.finding}</p>
            </div>
          ))}
        </div>
      </div>

      {porter.summary && (
        <div className="porter-summary-section">
          <h3>Competitive Analysis Summary</h3>
          <p>{porter.summary}</p>
        </div>
      )}

      <div className="recommendation-section">
        <h3>Recommendation</h3>
        <p>{summary.recommendation}</p>
      </div>

      {summary.riskFactors.length > 0 && (
        <div className="risks-section">
          <h3>Risk Factors</h3>
          <ul className="risk-list">
            {summary.riskFactors.map((risk, i) => (
              <li key={i}>
                <AlertTriangle size={14} />
                {risk}
              </li>
            ))}
          </ul>
        </div>
      )}

      <style>{`
        .summary-tab {
          animation: fadeIn 0.4s ease-out;
        }

        .tab-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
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

        .header-actions {
          display: flex;
          gap: var(--space-2);
        }

        .bluf-section {
          background: linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(139, 92, 246, 0.1) 100%);
          border: 1px solid var(--color-accent-primary);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          margin-bottom: var(--space-6);
        }

        .bluf-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: var(--space-4);
        }

        .bluf-header h3 {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--color-text-primary);
        }

        .analysis-date {
          font-size: 0.8125rem;
          color: var(--color-text-muted);
        }

        .bluf-content p {
          color: var(--color-text-secondary);
          line-height: 1.7;
          margin-bottom: var(--space-3);
        }

        .bluf-content p:last-child {
          margin-bottom: 0;
        }

        .bluf-headline {
          font-size: 1.125rem;
          font-weight: 600;
          color: var(--color-text-primary) !important;
        }

        .metrics-overview {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-4);
          margin-bottom: var(--space-6);
        }

        @media (max-width: 1024px) {
          .metrics-overview {
            grid-template-columns: 1fr;
          }
        }

        .overview-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-4);
          display: flex;
          gap: var(--space-4);
        }

        .overview-icon {
          width: 48px;
          height: 48px;
          background: var(--color-bg-tertiary);
          border-radius: var(--radius-md);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--color-accent-primary);
        }

        .overview-content {
          flex: 1;
        }

        .overview-label {
          font-size: 0.875rem;
          font-weight: 500;
          color: var(--color-text-primary);
          margin-bottom: var(--space-2);
        }

        .overview-stats {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-3);
        }

        .overview-stats span {
          font-size: 0.8125rem;
          color: var(--color-text-secondary);
          background: var(--color-bg-tertiary);
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
        }

        .findings-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          margin-bottom: var(--space-6);
        }

        .findings-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-4);
        }

        .findings-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
          gap: var(--space-3);
        }

        .finding-card {
          background: var(--color-bg-tertiary);
          border-radius: var(--radius-md);
          padding: var(--space-4);
          border-left: 3px solid;
        }

        .finding-card.impact-positive {
          border-left-color: var(--color-accent-success);
        }

        .finding-card.impact-negative {
          border-left-color: var(--color-accent-danger);
        }

        .finding-card.impact-neutral {
          border-left-color: var(--color-text-muted);
        }

        .finding-header {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-2);
        }

        .icon-positive { color: var(--color-accent-success); }
        .icon-negative { color: var(--color-accent-danger); }
        .icon-neutral { color: var(--color-text-muted); }

        .finding-category {
          font-size: 0.75rem;
          font-weight: 500;
          text-transform: uppercase;
          color: var(--color-text-muted);
        }

        .finding-text {
          font-size: 0.875rem;
          color: var(--color-text-secondary);
          line-height: 1.5;
        }

        .porter-summary-section,
        .recommendation-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
          margin-bottom: var(--space-6);
        }

        .porter-summary-section h3,
        .recommendation-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-3);
        }

        .porter-summary-section p,
        .recommendation-section p {
          color: var(--color-text-secondary);
          line-height: 1.6;
        }

        .risks-section {
          background: rgba(239, 68, 68, 0.05);
          border: 1px solid rgba(239, 68, 68, 0.2);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .risks-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-accent-danger);
          margin-bottom: var(--space-4);
        }

        .risk-list {
          list-style: none;
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .risk-list li {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          color: var(--color-text-secondary);
          font-size: 0.875rem;
        }

        .risk-list svg {
          color: var(--color-accent-danger);
          flex-shrink: 0;
        }
      `}</style>
    </div>
  );
}
