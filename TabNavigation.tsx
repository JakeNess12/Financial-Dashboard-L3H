import { TabName } from '../types/financial';
import { 
  Upload, 
  Shield, 
  TrendingUp, 
  Scale, 
  Calculator, 
  DollarSign, 
  FileText 
} from 'lucide-react';

interface TabNavigationProps {
  activeTab: TabName;
  onTabChange: (tab: TabName) => void;
  hasData: boolean;
}

const tabs: { id: TabName; label: string; icon: React.ReactNode; requiresData: boolean }[] = [
  { id: 'upload', label: 'Upload', icon: <Upload size={18} />, requiresData: false },
  { id: 'porter', label: "Porter's 5", icon: <Shield size={18} />, requiresData: false },
  { id: 'income', label: 'Income', icon: <TrendingUp size={18} />, requiresData: true },
  { id: 'balance', label: 'Balance Sheet', icon: <Scale size={18} />, requiresData: true },
  { id: 'ratios', label: 'Ratios', icon: <Calculator size={18} />, requiresData: true },
  { id: 'dcf', label: 'DCF', icon: <DollarSign size={18} />, requiresData: true },
  { id: 'summary', label: 'BLUF', icon: <FileText size={18} />, requiresData: true },
];

export default function TabNavigation({ activeTab, onTabChange, hasData }: TabNavigationProps) {
  return (
    <nav className="tab-navigation">
      <div className="tab-container">
        {tabs.map((tab, index) => {
          const isDisabled = tab.requiresData && !hasData;
          const isActive = activeTab === tab.id;
          
          return (
            <button
              key={tab.id}
              className={`tab ${isActive ? 'active' : ''} ${isDisabled ? 'disabled' : ''}`}
              onClick={() => !isDisabled && onTabChange(tab.id)}
              disabled={isDisabled}
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <span className="tab-number">{index + 1}</span>
              {tab.icon}
              <span className="tab-label">{tab.label}</span>
              {isActive && <span className="tab-indicator" />}
            </button>
          );
        })}
      </div>
      
      <style>{`
        .tab-navigation {
          background: var(--color-bg-secondary);
          border-bottom: 1px solid var(--color-border);
          padding: 0 var(--space-6);
          position: sticky;
          top: 65px;
          z-index: 90;
        }

        .tab-container {
          max-width: 1400px;
          margin: 0 auto;
          display: flex;
          gap: var(--space-1);
          overflow-x: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .tab-container::-webkit-scrollbar {
          display: none;
        }

        .tab {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-4) var(--space-5);
          background: none;
          border: none;
          color: var(--color-text-muted);
          font-size: 0.875rem;
          font-weight: 500;
          cursor: pointer;
          position: relative;
          transition: color 0.2s, background 0.2s;
          white-space: nowrap;
          animation: fadeIn 0.3s ease-out forwards;
          opacity: 0;
        }

        .tab:hover:not(.disabled) {
          color: var(--color-text-secondary);
          background: var(--color-bg-tertiary);
        }

        .tab.active {
          color: var(--color-accent-primary);
        }

        .tab.disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }

        .tab-number {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: var(--color-bg-tertiary);
          font-size: 0.6875rem;
          font-weight: 600;
        }

        .tab.active .tab-number {
          background: var(--color-accent-primary);
          color: white;
        }

        .tab-label {
          display: none;
        }

        @media (min-width: 768px) {
          .tab-label {
            display: inline;
          }
        }

        .tab-indicator {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          height: 2px;
          background: var(--color-accent-primary);
          border-radius: 2px 2px 0 0;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(-5px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </nav>
  );
}
