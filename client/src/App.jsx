import { useState } from 'react';
import './App.css';
import InputPanel from './components/InputPanel';
import ResultsPanel from './components/ResultsPanel';

const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:3001';

function App() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (dataArray) => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch(`${API_BASE}/bfhl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: dataArray }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || `HTTP ${res.status}: ${res.statusText}`);
      }

      const json = await res.json();
      setResult(json);

      setTimeout(() => {
        document.getElementById('results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 100);
    } catch (err) {
      console.error('API error:', err);
      setError(err.message || 'Failed to connect to the API. Is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">


      <div className="container">
        {}
        <header className="header">
          <div className="header-badge">
            <span className="dot" />
            SRM Full Stack Engineering Challenge
          </div>
          <h1>Hierarchy Analyzer</h1>
          <p style={{ marginBottom: '24px' }}>
            Submit node-edge relationships to build tree hierarchies, detect cycles, 
            and extract structured insights — powered by a live REST API.
          </p>
          
          <div style={{ 
            background: 'var(--clr-surface)', 
            border: '1px solid var(--clr-border)', 
            borderRadius: 'var(--radius-lg)', 
            padding: '20px', 
            textAlign: 'left',
            maxWidth: '700px',
            margin: '0 auto',
            fontSize: '13.5px',
            color: 'var(--txt-secondary)'
          }}>
            <strong style={{ color: 'var(--txt-primary)' }}>💡 How it works:</strong>
            <ul style={{ paddingLeft: '20px', marginTop: '8px', lineHeight: '1.6' }}>
              <li>Type in relationships like <code>A-&gt;B</code> (meaning A is the parent of B).</li>
              <li>The API calculates the "Family Tree" and finds the longest path (Depth).</li>
              <li>If multiple parents claim the same child, the <strong>first one wins</strong> (the rest are silently ignored).</li>
              <li>If the nodes form an infinite loop (e.g. <code>X-&gt;Y</code>, <code>Y-&gt;X</code>), it flags it as a <strong>Cyclic Group</strong>.</li>
            </ul>
          </div>
        </header>

        {}
        <InputPanel onSubmit={handleSubmit} loading={loading} />

        {}
        {error && (
          <div className="error-banner" role="alert">
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {}
        {result && (
          <div id="results">
            <ResultsPanel data={result} />
          </div>
        )}
      </div>

      {}
      <footer className="footer">
        <p>SRM Full Stack Challenge · Built with Node.js + React · Round 1</p>
      </footer>
    </div>
  );
}

export default App;
