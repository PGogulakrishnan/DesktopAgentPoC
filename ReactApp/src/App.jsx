import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  // Agent connection states
  const [isOnline, setIsOnline] = useState(false);
  const [checkingStatus, setCheckingStatus] = useState(true);

  // Extracted data states
  const [clipboardText, setClipboardText] = useState('');
  const [calculatorResult, setCalculatorResult] = useState('');

  // Loading states
  const [isClipboardLoading, setIsClipboardLoading] = useState(false);
  const [isCalculatorLoading, setIsCalculatorLoading] = useState(false);

  // Error states
  const [clipboardError, setClipboardError] = useState('');
  const [calculatorError, setCalculatorError] = useState('');

  // Feedback notifications (Toasts)
  const [toastMessage, setToastMessage] = useState('');

  // Local agent URL (runs on port 5001)
  const AGENT_URL = 'http://localhost:5001';

  // Check agent status on mount and poll every 5 seconds
  useEffect(() => {
    const checkAgentStatus = async () => {
      try {
        const response = await fetch(`${AGENT_URL}/api/status`);
        if (response.ok) {
          setIsOnline(true);
        } else {
          setIsOnline(false);
        }
      } catch (error) {
        setIsOnline(false);
      } finally {
        setCheckingStatus(false);
      }
    };

    checkAgentStatus();
    const interval = setInterval(checkAgentStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  // Fetch Clipboard Data
  const handleFetchClipboard = async () => {
    setIsClipboardLoading(true);
    setClipboardError('');
    try {
      const response = await fetch(`${AGENT_URL}/api/clipboard`);
      if (!response.ok) throw new Error('Failed to communicate with agent.');
      const data = await response.json();
      setClipboardText(data.text || '');
      triggerToast('Clipboard text successfully extracted!');
    } catch (err) {
      setClipboardError(err.message || 'Error connecting to local agent.');
    } finally {
      setIsClipboardLoading(false);
    }
  };

  // Fetch Calculator Result
  const handleFetchCalculator = async () => {
    setIsCalculatorLoading(true);
    setCalculatorError('');
    try {
      const response = await fetch(`${AGENT_URL}/api/extract`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to extract calculator value.');
      }
      setCalculatorResult(data.extractedValue || '');
      triggerToast('Calculator result successfully extracted!');
    } catch (err) {
      setCalculatorError(err.message || 'Error connecting to local agent.');
    } finally {
      setIsCalculatorLoading(false);
    }
  };

  // Copy Letter Preview to Clipboard
  const handleCopyLetter = () => {
    const letterContent = `
OFFICIAL CORRESPONDENCE
Date: ${new Date().toLocaleDateString()}
Recipient ID: ${calculatorResult || '[Customer ID Not Loaded]'}

Subject: Modernization Data Verification

Dear Valued Customer (ID: ${calculatorResult || 'N/A'}),

We are writing to confirm receipt of the local environment parameters captured during the template creation session. 

The verification payload retrieved from your session is detailed below:
--------------------------------------------------
Payload Details:
"${clipboardText || '[No payload data extracted]'}"
--------------------------------------------------

If this information matches your current application parameters, no further action is required. We will proceed with generating your official document.

Sincerely,
System Modernization Team
    `.trim();

    navigator.clipboard.writeText(letterContent)
      .then(() => triggerToast('Official letter copied to clipboard!'))
      .catch(() => triggerToast('Failed to copy letter.'));
  };

  // Utility to show temporary toast messages
  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(''), 3000);
  };

  return (
    <div className="dashboard-container">
      {/* Header Panel */}
      <header className="header-panel">
        <div className="header-info">
          <h1>System Modernization Portal</h1>
          <p>Local Desktop Agent integration gateway for automated data extraction</p>
        </div>
        <div className="status-badge">
          <div className={`status-dot ${isOnline ? 'online' : 'offline'}`}></div>
          <span>
            {checkingStatus 
              ? 'CHECKING AGENT...' 
              : (isOnline ? 'LOCAL AGENT ONLINE (PORT 5001)' : 'LOCAL AGENT OFFLINE')}
          </span>
        </div>
      </header>

      {/* Main Control Grid */}
      <main className="dashboard-grid">
        
        {/* Clipboard Card */}
        <section className="glass-card">
          <div className="card-header">
            <span className="card-icon" style={{ color: 'var(--accent-purple)' }}>📋</span>
            <h2>Clipboard Scraper</h2>
          </div>
          <p className="card-instruction">
            This module copies text directly from the host environment. Type some test text in **Windows Notepad**, copy it to your clipboard (Ctrl+C), and click the button below.
          </p>
          <button 
            className="btn-primary" 
            onClick={handleFetchClipboard}
            disabled={!isOnline || isClipboardLoading}
          >
            {isClipboardLoading ? 'Fetching...' : 'Extract Clipboard Text'}
          </button>
          
          <div className="display-block">
            <span className="display-label">Active Clipboard Content</span>
            {clipboardError && <p className="error-message">{clipboardError}</p>}
            {!clipboardError && (
              <span className={`display-value ${!clipboardText ? 'empty' : ''}`}>
                {clipboardText || 'No text extracted. Copy something and click Extract.'}
              </span>
            )}
          </div>
        </section>

        {/* UI Automation Card */}
        <section className="glass-card">
          <div className="card-header">
            <span className="card-icon" style={{ color: 'var(--accent-cyan)' }}>🧮</span>
            <h2>Windows Control Extractor</h2>
          </div>
          <p className="card-instruction">
            This module uses Windows UI Automation to locate controls in other applications. Open the **Windows Calculator** app, type or calculate a value, and click the button below.
          </p>
          <button 
            className="btn-primary" 
            style={{ background: 'linear-gradient(135deg, var(--accent-cyan) 0%, #00a8b3 100%)', boxShadow: '0 4px 15px var(--accent-cyan-glow)' }}
            onClick={handleFetchCalculator}
            disabled={!isOnline || isCalculatorLoading}
          >
            {isCalculatorLoading ? 'Extracting...' : 'Extract Calculator Result'}
          </button>
          
          <div className="display-block">
            <span className="display-label">Calculator Current Result</span>
            {calculatorError && <p className="error-message">{calculatorError}</p>}
            {!calculatorError && (
              <span className={`display-value ${!calculatorResult ? 'empty' : 'glowing'}`}>
                {calculatorResult || '—'}
              </span>
            )}
          </div>
        </section>

        {/* Letter Template Preview Card (Dynamic Integration) */}
        <section className="glass-card template-card">
          <div className="card-header">
            <span className="card-icon" style={{ color: '#00ff88' }}>📄</span>
            <h2>Official Letter Template Preview</h2>
          </div>
          <p className="card-instruction">
            This letter dynamically populates its fields using the data retrieved by the Local Agent from separate desktop scopes.
          </p>

          <div className="letter-preview-box">
            <div className="letter-header">
              <div className="company-logo">
                NEXUS<span>MODERN</span>
              </div>
              <div className="letter-date">
                Date: {new Date().toLocaleDateString()}
              </div>
            </div>

            <div className="letter-recipient">
              <p>To:</p>
              <p>
                Customer Account ID: {' '}
                <span className={`placeholder-pill ${calculatorResult ? 'filled' : ''}`}>
                  {calculatorResult || '[Extracted CRM/Calc ID]'}
                </span>
              </p>
              <p>Reference: Local Environment Audit</p>
            </div>

            <div className="letter-body">
              <p>Dear Customer,</p>
              <p>
                We have processed the data verification parameters retrieved from your workstation. The transaction details submitted during this integration session are validated as:
              </p>
              <div style={{ background: '#f8f9fa', padding: '15px', borderLeft: '4px solid #7b61ff', margin: '20px 0', fontFamily: 'monospace' }}>
                <strong>Payload Data:</strong> <br />
                <span className={clipboardText ? '' : 'placeholder-pill'}>
                  {clipboardText || '[Extracted Notepad Clipboard Text]'}
                </span>
              </div>
              <p>
                If these parameters do not match your expectations, please re-run the verification process in the local console before submitting the contract document.
              </p>
              <p>Sincerely,</p>
              <p style={{ fontWeight: 'bold' }}>System Modernization Team</p>
            </div>
          </div>

          <div className="actions-row">
            <button 
              className="btn-primary" 
              onClick={handleCopyLetter}
              disabled={!clipboardText && !calculatorResult}
            >
              📋 Copy Formatted Letter
            </button>
          </div>
        </section>

      </main>

      {/* Toast Notification Popup */}
      {toastMessage && (
        <div className="toast">
          <span>⚡</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}

export default App;
