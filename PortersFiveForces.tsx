import { useState, useCallback } from 'react';
import { PorterAnalysis, PorterForce } from '../types/financial';
import { 
  Shield, 
  Users, 
  ShoppingCart, 
  Repeat, 
  Swords,
  Info
} from 'lucide-react';

interface PortersFiveForcesProps {
  analysis: PorterAnalysis;
  onChange: (analysis: PorterAnalysis) => void;
}

const forceConfig = [
  { 
    key: 'threatOfNewEntrants' as const,
    name: 'Threat of New Entrants',
    icon: <Shield size={24} />,
    description: 'How easy is it for new competitors to enter the market?',
    lowLabel: 'High Barriers',
    highLabel: 'Low Barriers'
  },
  { 
    key: 'bargainingPowerSuppliers' as const,
    name: 'Bargaining Power of Suppliers',
    icon: <Users size={24} />,
    description: 'How much power do suppliers have over the company?',
    lowLabel: 'Weak Suppliers',
    highLabel: 'Strong Suppliers'
  },
  { 
    key: 'bargainingPowerBuyers' as const,
    name: 'Bargaining Power of Buyers',
    icon: <ShoppingCart size={24} />,
    description: 'How much power do customers have over pricing?',
    lowLabel: 'Weak Buyers',
    highLabel: 'Strong Buyers'
  },
  { 
    key: 'threatOfSubstitutes' as const,
    name: 'Threat of Substitutes',
    icon: <Repeat size={24} />,
    description: 'How easily can customers switch to alternatives?',
    lowLabel: 'Few Substitutes',
    highLabel: 'Many Substitutes'
  },
  { 
    key: 'industryRivalry' as const,
    name: 'Industry Rivalry',
    icon: <Swords size={24} />,
    description: 'How intense is competition among existing players?',
    lowLabel: 'Low Rivalry',
    highLabel: 'Intense Rivalry'
  },
];

function ScoreSlider({ 
  value, 
  onChange,
  lowLabel,
  highLabel 
}: { 
  value: number; 
  onChange: (value: number) => void;
  lowLabel: string;
  highLabel: string;
}) {
  return (
    <div className="score-slider">
      <div className="slider-labels">
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
      <input
        type="range"
        min={1}
        max={5}
        step={1}
        value={value}
        onChange={(e) => onChange(parseInt(e.target.value))}
      />
      <div className="slider-ticks">
        {[1, 2, 3, 4, 5].map(n => (
          <span 
            key={n} 
            className={`tick ${value >= n ? 'active' : ''}`}
            onClick={() => onChange(n)}
          >
            {n}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function PortersFiveForces({ analysis, onChange }: PortersFiveForcesProps) {
  const [expandedForce, setExpandedForce] = useState<string | null>(null);

  const updateForce = useCallback((
    key: keyof Pick<PorterAnalysis, 'threatOfNewEntrants' | 'bargainingPowerSuppliers' | 'bargainingPowerBuyers' | 'threatOfSubstitutes' | 'industryRivalry'>,
    updates: Partial<PorterForce>
  ) => {
    const newAnalysis = {
      ...analysis,
      [key]: {
        ...analysis[key],
        ...updates,
      },
    };
    
    // Recalculate overall score (lower is better for the company)
    const scores = [
      newAnalysis.threatOfNewEntrants.score,
      newAnalysis.bargainingPowerSuppliers.score,
      newAnalysis.bargainingPowerBuyers.score,
      newAnalysis.threatOfSubstitutes.score,
      newAnalysis.industryRivalry.score,
    ];
    
    // Invert: 5 - avg gives us "industry attractiveness"
    newAnalysis.overallScore = 6 - (scores.reduce((a, b) => a + b, 0) / scores.length);
    
    onChange(newAnalysis);
  }, [analysis, onChange]);

  const updateSummary = useCallback((summary: string) => {
    onChange({
      ...analysis,
      summary,
    });
  }, [analysis, onChange]);

  const getScoreColor = (score: number) => {
    if (score <= 2) return 'var(--color-accent-success)';
    if (score >= 4) return 'var(--color-accent-danger)';
    return 'var(--color-accent-warning)';
  };

  const getOverallLabel = (score: number) => {
    if (score >= 4) return { label: 'Highly Attractive', color: 'var(--color-accent-success)' };
    if (score >= 3) return { label: 'Moderately Attractive', color: 'var(--color-accent-warning)' };
    return { label: 'Challenging', color: 'var(--color-accent-danger)' };
  };

  const overall = getOverallLabel(analysis.overallScore);

  return (
    <div className="porter-container">
      <div className="porter-header">
        <h2>Porter's Five Forces Analysis</h2>
        <p>Assess the competitive dynamics of the industry. Lower scores indicate more favorable conditions for the company.</p>
      </div>

      <div className="overall-score-card">
        <div className="overall-content">
          <div className="overall-label">Industry Attractiveness</div>
          <div className="overall-value" style={{ color: overall.color }}>
            {analysis.overallScore.toFixed(1)} / 5
          </div>
          <div className="overall-status" style={{ color: overall.color }}>
            {overall.label}
          </div>
        </div>
        <div className="overall-visual">
          <svg viewBox="0 0 100 100" className="radar-chart">
            <polygon
              points="50,10 95,35 82,90 18,90 5,35"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1"
            />
            <polygon
              points="50,30 77,45 69,80 31,80 23,45"
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="1"
            />
            <polygon
              points={`
                50,${50 - (5 - analysis.threatOfNewEntrants.score) * 8}
                ${50 + (5 - analysis.bargainingPowerSuppliers.score) * 9},${35 + (5 - analysis.bargainingPowerSuppliers.score) * 2}
                ${50 + (5 - analysis.bargainingPowerBuyers.score) * 6.4},${50 + (5 - analysis.bargainingPowerBuyers.score) * 8}
                ${50 - (5 - analysis.threatOfSubstitutes.score) * 6.4},${50 + (5 - analysis.threatOfSubstitutes.score) * 8}
                ${50 - (5 - analysis.industryRivalry.score) * 9},${35 + (5 - analysis.industryRivalry.score) * 2}
              `}
              fill="rgba(59, 130, 246, 0.3)"
              stroke="var(--color-accent-primary)"
              strokeWidth="2"
            />
          </svg>
        </div>
      </div>

      <div className="forces-grid">
        {forceConfig.map(({ key, name, icon, description, lowLabel, highLabel }) => {
          const force = analysis[key];
          const isExpanded = expandedForce === key;
          
          return (
            <div 
              key={key} 
              className={`force-card ${isExpanded ? 'expanded' : ''}`}
            >
              <div 
                className="force-header"
                onClick={() => setExpandedForce(isExpanded ? null : key)}
              >
                <div className="force-icon" style={{ color: getScoreColor(force.score) }}>
                  {icon}
                </div>
                <div className="force-info">
                  <h3>{name}</h3>
                  <p>{description}</p>
                </div>
                <div 
                  className="force-score"
                  style={{ background: getScoreColor(force.score) }}
                >
                  {force.score}
                </div>
              </div>
              
              <div className="force-content">
                <ScoreSlider
                  value={force.score}
                  onChange={(score) => updateForce(key, { score })}
                  lowLabel={lowLabel}
                  highLabel={highLabel}
                />
                
                <div className="evidence-section">
                  <label>
                    <Info size={14} />
                    Evidence & Notes
                  </label>
                  <textarea
                    value={force.evidence}
                    onChange={(e) => updateForce(key, { evidence: e.target.value })}
                    placeholder="Document your reasoning and evidence..."
                    rows={3}
                  />
                </div>
                
                <div className="factors-section">
                  <label>Key Factors to Consider:</label>
                  <ul>
                    {force.factors.map((factor, i) => (
                      <li key={i}>{factor}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="summary-section">
        <h3>Competitive Analysis Summary</h3>
        <textarea
          value={analysis.summary}
          onChange={(e) => updateSummary(e.target.value)}
          placeholder="Write a summary of the overall competitive position based on your Five Forces analysis..."
          rows={4}
        />
      </div>

      <style>{`
        .porter-container {
          max-width: 1000px;
          margin: 0 auto;
        }

        .porter-header {
          text-align: center;
          margin-bottom: var(--space-8);
        }

        .porter-header h2 {
          font-size: 1.75rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-2);
        }

        .porter-header p {
          color: var(--color-text-secondary);
        }

        .overall-score-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-6);
          margin-bottom: var(--space-8);
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: var(--space-6);
        }

        .overall-content {
          flex: 1;
        }

        .overall-label {
          font-size: 0.875rem;
          color: var(--color-text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
          margin-bottom: var(--space-2);
        }

        .overall-value {
          font-size: 3rem;
          font-weight: 700;
          font-family: var(--font-mono);
          line-height: 1;
          margin-bottom: var(--space-2);
        }

        .overall-status {
          font-size: 1.125rem;
          font-weight: 500;
        }

        .overall-visual {
          width: 150px;
          height: 150px;
        }

        .radar-chart {
          width: 100%;
          height: 100%;
        }

        .forces-grid {
          display: grid;
          gap: var(--space-4);
          margin-bottom: var(--space-8);
        }

        .force-card {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          overflow: hidden;
          transition: border-color 0.2s;
        }

        .force-card:hover {
          border-color: var(--color-border-light);
        }

        .force-header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-4);
          cursor: pointer;
        }

        .force-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--color-bg-tertiary);
          border-radius: var(--radius-md);
        }

        .force-info {
          flex: 1;
        }

        .force-info h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-1);
        }

        .force-info p {
          font-size: 0.8125rem;
          color: var(--color-text-muted);
        }

        .force-score {
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          font-size: 1rem;
          font-weight: 700;
          color: white;
        }

        .force-content {
          padding: 0 var(--space-4) var(--space-4);
          border-top: 1px solid var(--color-border);
        }

        .score-slider {
          padding: var(--space-4) 0;
        }

        .slider-labels {
          display: flex;
          justify-content: space-between;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          margin-bottom: var(--space-2);
        }

        .score-slider input[type="range"] {
          width: 100%;
          height: 6px;
          border-radius: 3px;
          background: var(--color-bg-tertiary);
          appearance: none;
          cursor: pointer;
        }

        .score-slider input[type="range"]::-webkit-slider-thumb {
          appearance: none;
          width: 18px;
          height: 18px;
          border-radius: 50%;
          background: var(--color-accent-primary);
          cursor: grab;
          box-shadow: var(--shadow-md);
        }

        .slider-ticks {
          display: flex;
          justify-content: space-between;
          margin-top: var(--space-2);
        }

        .tick {
          width: 24px;
          height: 24px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 0.75rem;
          color: var(--color-text-muted);
          border-radius: 50%;
          cursor: pointer;
          transition: background 0.2s, color 0.2s;
        }

        .tick.active {
          background: var(--color-accent-primary);
          color: white;
        }

        .evidence-section,
        .factors-section {
          margin-top: var(--space-4);
        }

        .evidence-section label,
        .factors-section label {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: 0.8125rem;
          font-weight: 500;
          color: var(--color-text-secondary);
          margin-bottom: var(--space-2);
        }

        .evidence-section textarea {
          width: 100%;
          background: var(--color-bg-tertiary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-3);
          color: var(--color-text-primary);
          font-size: 0.875rem;
          font-family: var(--font-sans);
          resize: vertical;
        }

        .evidence-section textarea:focus {
          outline: none;
          border-color: var(--color-accent-primary);
        }

        .factors-section ul {
          display: flex;
          flex-wrap: wrap;
          gap: var(--space-2);
          list-style: none;
        }

        .factors-section li {
          font-size: 0.75rem;
          color: var(--color-text-muted);
          background: var(--color-bg-tertiary);
          padding: var(--space-1) var(--space-2);
          border-radius: var(--radius-sm);
        }

        .summary-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .summary-section h3 {
          font-size: 1rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-3);
        }

        .summary-section textarea {
          width: 100%;
          background: var(--color-bg-tertiary);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-md);
          padding: var(--space-3);
          color: var(--color-text-primary);
          font-size: 0.875rem;
          font-family: var(--font-sans);
          resize: vertical;
        }

        .summary-section textarea:focus {
          outline: none;
          border-color: var(--color-accent-primary);
        }
      `}</style>
    </div>
  );
}
