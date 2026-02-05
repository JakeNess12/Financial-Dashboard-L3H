import { useState, useRef, useCallback } from 'react';
import { Upload, FileText, CheckCircle, AlertCircle, Download } from 'lucide-react';
import { sampleIncomeStatement, sampleBalanceSheet, sampleCashFlow } from '../data/sampleData';

interface FileUploadProps {
  onFilesUploaded: (files: {
    income?: string;
    balance?: string;
    cashflow?: string;
  }) => void;
}

interface UploadedFile {
  name: string;
  content: string;
  status: 'pending' | 'success' | 'error';
  type: 'income' | 'balance' | 'cashflow';
}

export default function FileUpload({ onFilesUploaded }: FileUploadProps) {
  const [files, setFiles] = useState<{
    income?: UploadedFile;
    balance?: UploadedFile;
    cashflow?: UploadedFile;
  }>({});
  const [dragActive, setDragActive] = useState(false);

  const incomeRef = useRef<HTMLInputElement>(null);
  const balanceRef = useRef<HTMLInputElement>(null);
  const cashflowRef = useRef<HTMLInputElement>(null);

  const readFile = useCallback((file: File, type: 'income' | 'balance' | 'cashflow') => {
    const reader = new FileReader();
    
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setFiles(prev => ({
        ...prev,
        [type]: {
          name: file.name,
          content,
          status: 'success',
          type,
        },
      }));
    };
    
    reader.onerror = () => {
      setFiles(prev => ({
        ...prev,
        [type]: {
          name: file.name,
          content: '',
          status: 'error',
          type,
        },
      }));
    };
    
    reader.readAsText(file);
  }, []);

  const handleFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>, type: 'income' | 'balance' | 'cashflow') => {
    const file = e.target.files?.[0];
    if (file) {
      readFile(file, type);
    }
  }, [readFile]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    
    droppedFiles.forEach(file => {
      const nameLower = file.name.toLowerCase();
      if (nameLower.includes('income') || nameLower.includes('is') || nameLower.includes('profit')) {
        readFile(file, 'income');
      } else if (nameLower.includes('balance') || nameLower.includes('bs') || nameLower.includes('position')) {
        readFile(file, 'balance');
      } else if (nameLower.includes('cash') || nameLower.includes('cf') || nameLower.includes('flow')) {
        readFile(file, 'cashflow');
      }
    });
  }, [readFile]);

  const handleAnalyze = useCallback(() => {
    onFilesUploaded({
      income: files.income?.content,
      balance: files.balance?.content,
      cashflow: files.cashflow?.content,
    });
  }, [files, onFilesUploaded]);

  const loadSampleData = useCallback(() => {
    setFiles({
      income: {
        name: 'sample_income_statement.csv',
        content: sampleIncomeStatement,
        status: 'success',
        type: 'income',
      },
      balance: {
        name: 'sample_balance_sheet.csv',
        content: sampleBalanceSheet,
        status: 'success',
        type: 'balance',
      },
      cashflow: {
        name: 'sample_cash_flow.csv',
        content: sampleCashFlow,
        status: 'success',
        type: 'cashflow',
      },
    });
  }, []);

  const downloadTemplate = useCallback((type: 'income' | 'balance' | 'cashflow') => {
    let content = '';
    let filename = '';
    
    if (type === 'income') {
      content = `Line Item,2023,2022,2021
Total Revenue,0,0,0
Cost of Revenue,0,0,0
Gross Profit,0,0,0
Research and Development,0,0,0
Selling General and Administrative,0,0,0
Operating Expenses,0,0,0
Operating Income,0,0,0
Interest Expense,0,0,0
Income Before Tax,0,0,0
Income Tax Expense,0,0,0
Net Income,0,0,0
Depreciation and Amortization,0,0,0`;
      filename = 'income_statement_template.csv';
    } else if (type === 'balance') {
      content = `Line Item,2023,2022,2021
Cash and Cash Equivalents,0,0,0
Accounts Receivable,0,0,0
Inventory,0,0,0
Total Current Assets,0,0,0
Property Plant and Equipment,0,0,0
Goodwill,0,0,0
Total Assets,0,0,0
Accounts Payable,0,0,0
Short-Term Debt,0,0,0
Total Current Liabilities,0,0,0
Long-Term Debt,0,0,0
Total Liabilities,0,0,0
Common Stock,0,0,0
Retained Earnings,0,0,0
Total Stockholders Equity,0,0,0`;
      filename = 'balance_sheet_template.csv';
    } else {
      content = `Line Item,2023,2022,2021
Net Income,0,0,0
Depreciation and Amortization,0,0,0
Changes in Working Capital,0,0,0
Net Cash from Operating Activities,0,0,0
Capital Expenditures,0,0,0
Net Cash from Investing Activities,0,0,0
Dividends Paid,0,0,0
Stock Repurchases,0,0,0
Net Cash from Financing Activities,0,0,0
Net Change in Cash,0,0,0`;
      filename = 'cash_flow_template.csv';
    }
    
    const blob = new Blob([content], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }, []);

  const canAnalyze = files.income?.status === 'success' && files.balance?.status === 'success';

  return (
    <div className="upload-container">
      <div className="upload-header">
        <h2>Upload Financial Statements</h2>
        <p>Upload your Income Statement, Balance Sheet, and Cash Flow Statement as CSV files.</p>
      </div>

      <div 
        className={`drop-zone ${dragActive ? 'active' : ''}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
      >
        <Upload size={48} strokeWidth={1.5} />
        <p>Drag & drop CSV files here</p>
        <p className="hint">Files will be auto-detected based on filename (income, balance, cash)</p>
      </div>

      <div className="upload-sections">
        <div className="upload-section">
          <div className="section-header">
            <FileText size={20} />
            <h3>Income Statement</h3>
            <span className="required">Required</span>
          </div>
          <input
            ref={incomeRef}
            type="file"
            accept=".csv,.txt"
            onChange={(e) => handleFileChange(e, 'income')}
            style={{ display: 'none' }}
          />
          {files.income ? (
            <div className={`file-status ${files.income.status}`}>
              {files.income.status === 'success' ? (
                <CheckCircle size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{files.income.name}</span>
            </div>
          ) : (
            <button className="btn btn-secondary" onClick={() => incomeRef.current?.click()}>
              Choose File
            </button>
          )}
          <button className="template-link" onClick={() => downloadTemplate('income')}>
            <Download size={14} /> Download Template
          </button>
        </div>

        <div className="upload-section">
          <div className="section-header">
            <FileText size={20} />
            <h3>Balance Sheet</h3>
            <span className="required">Required</span>
          </div>
          <input
            ref={balanceRef}
            type="file"
            accept=".csv,.txt"
            onChange={(e) => handleFileChange(e, 'balance')}
            style={{ display: 'none' }}
          />
          {files.balance ? (
            <div className={`file-status ${files.balance.status}`}>
              {files.balance.status === 'success' ? (
                <CheckCircle size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{files.balance.name}</span>
            </div>
          ) : (
            <button className="btn btn-secondary" onClick={() => balanceRef.current?.click()}>
              Choose File
            </button>
          )}
          <button className="template-link" onClick={() => downloadTemplate('balance')}>
            <Download size={14} /> Download Template
          </button>
        </div>

        <div className="upload-section">
          <div className="section-header">
            <FileText size={20} />
            <h3>Cash Flow Statement</h3>
            <span className="optional">Optional</span>
          </div>
          <input
            ref={cashflowRef}
            type="file"
            accept=".csv,.txt"
            onChange={(e) => handleFileChange(e, 'cashflow')}
            style={{ display: 'none' }}
          />
          {files.cashflow ? (
            <div className={`file-status ${files.cashflow.status}`}>
              {files.cashflow.status === 'success' ? (
                <CheckCircle size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{files.cashflow.name}</span>
            </div>
          ) : (
            <button className="btn btn-secondary" onClick={() => cashflowRef.current?.click()}>
              Choose File
            </button>
          )}
          <button className="template-link" onClick={() => downloadTemplate('cashflow')}>
            <Download size={14} /> Download Template
          </button>
        </div>
      </div>

      <div className="upload-actions">
        <button className="btn btn-secondary" onClick={loadSampleData}>
          Load Sample Data
        </button>
        <button 
          className="btn btn-primary btn-lg" 
          onClick={handleAnalyze}
          disabled={!canAnalyze}
        >
          Analyze Financial Statements
        </button>
      </div>

      <style>{`
        .upload-container {
          max-width: 900px;
          margin: 0 auto;
        }

        .upload-header {
          text-align: center;
          margin-bottom: var(--space-8);
        }

        .upload-header h2 {
          font-size: 1.75rem;
          font-weight: 600;
          color: var(--color-text-primary);
          margin-bottom: var(--space-2);
        }

        .upload-header p {
          color: var(--color-text-secondary);
        }

        .drop-zone {
          border: 2px dashed var(--color-border);
          border-radius: var(--radius-xl);
          padding: var(--space-10);
          text-align: center;
          margin-bottom: var(--space-8);
          transition: border-color 0.2s, background 0.2s;
          cursor: pointer;
        }

        .drop-zone:hover,
        .drop-zone.active {
          border-color: var(--color-accent-primary);
          background: rgba(59, 130, 246, 0.05);
        }

        .drop-zone svg {
          color: var(--color-text-muted);
          margin-bottom: var(--space-4);
        }

        .drop-zone p {
          color: var(--color-text-secondary);
          margin-bottom: var(--space-2);
        }

        .drop-zone .hint {
          font-size: 0.75rem;
          color: var(--color-text-muted);
        }

        .upload-sections {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: var(--space-4);
          margin-bottom: var(--space-8);
        }

        @media (max-width: 768px) {
          .upload-sections {
            grid-template-columns: 1fr;
          }
        }

        .upload-section {
          background: var(--color-bg-card);
          border: 1px solid var(--color-border);
          border-radius: var(--radius-lg);
          padding: var(--space-5);
        }

        .section-header {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-bottom: var(--space-4);
        }

        .section-header svg {
          color: var(--color-accent-primary);
        }

        .section-header h3 {
          font-size: 0.9375rem;
          font-weight: 500;
          color: var(--color-text-primary);
          flex: 1;
        }

        .required {
          font-size: 0.6875rem;
          text-transform: uppercase;
          color: var(--color-accent-danger);
          background: rgba(239, 68, 68, 0.1);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }

        .optional {
          font-size: 0.6875rem;
          text-transform: uppercase;
          color: var(--color-text-muted);
          background: var(--color-bg-tertiary);
          padding: 2px 6px;
          border-radius: var(--radius-sm);
        }

        .file-status {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-3);
          border-radius: var(--radius-md);
          font-size: 0.875rem;
          margin-bottom: var(--space-3);
        }

        .file-status.success {
          background: rgba(16, 185, 129, 0.1);
          color: var(--color-accent-success);
        }

        .file-status.error {
          background: rgba(239, 68, 68, 0.1);
          color: var(--color-accent-danger);
        }

        .template-link {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          background: none;
          border: none;
          color: var(--color-text-muted);
          font-size: 0.75rem;
          cursor: pointer;
          margin-top: var(--space-3);
          padding: 0;
          transition: color 0.2s;
        }

        .template-link:hover {
          color: var(--color-accent-primary);
        }

        .upload-actions {
          display: flex;
          justify-content: center;
          gap: var(--space-4);
        }

        .upload-actions .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
