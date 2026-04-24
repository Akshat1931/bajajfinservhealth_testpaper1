import { useState } from 'react';
import TreeNode from './TreeNode';
import GraphCanvas from './GraphCanvas';

function HierarchyCard({ h, index }) {
  const [view, setView] = useState('graph');

  return (
    <div
      className="hierarchy-card glass-card"
      style={{ animationDelay: `${index * 0.07}s` }}
    >
      {}
      <div className="hierarchy-card-header">
        <span className={`root-badge ${h.has_cycle ? 'cycle' : 'tree'}`}>
          {h.has_cycle ? '🔄 Cyclic Group' : '🌳 Tree'} — Root: {h.root}
        </span>
        {!h.has_cycle && (
          <span className="depth-badge">📏 Depth: {h.depth}</span>
        )}
        {h.has_cycle && (
          <span className="cycle-tag">⚠️ Cycle Detected</span>
        )}
      </div>

      {}
      {!h.has_cycle && (
        <div className="view-tabs">
          <button
            className={`view-tab ${view === 'graph' ? 'active' : ''}`}
            onClick={() => setView('graph')}
          >
            ◉ Graph View
          </button>
          <button
            className={`view-tab ${view === 'tree' ? 'active' : ''}`}
            onClick={() => setView('tree')}
          >
            ≡ Text View
          </button>
        </div>
      )}

      {}
      {view === 'graph' || h.has_cycle ? (
        <GraphCanvas
          root={h.root}
          treeObj={h.tree}
          hasCycle={!!h.has_cycle}
        />
      ) : (
        <div className="tree-container">
          <TreeNode
            node={h.root}
            data={h.tree[h.root] || {}}
            isRoot={true}
          />
        </div>
      )}
    </div>
  );
}

function ChipsSection({ title, items, type, icon }) {
  return (
    <div className="chips-section">
      <p className="section-title">{icon} {title}</p>
      <div className="chips-wrapper">
        {items.length === 0 ? (
          <span className="empty-chips">None ✓</span>
        ) : (
          items.map((item, i) => (
            <span
              key={i}
              className={`chip ${type}`}
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              {type === 'invalid' ? '✗' : '⟳'} {item}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

export default function ResultsPanel({ data }) {
  const [showJson, setShowJson] = useState(false);
  const { summary, hierarchies, invalid_entries, duplicate_edges, user_id, email_id, college_roll_number } = data;

  return (
    <div className="results-section">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
        <h2 style={{ marginBottom: 0 }}>
          Analysis Results&nbsp;
          <span className="gradient-text">✦</span>
        </h2>
        {data._metrics && (
          <div style={{ 
            fontSize: '12px', 
            background: 'rgba(46, 160, 67, 0.1)', 
            border: '1px solid rgba(46, 160, 67, 0.4)',
            color: '#3fb950', 
            padding: '4px 12px', 
            borderRadius: '100px',
            fontFamily: 'JetBrains Mono, monospace'
          }}>
            ⚡ Computed in {data._metrics.execution_time_ms}ms
          </div>
        )}
      </div>

      {}
      <div className="glass-card" style={{ padding: '16px 24px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '24px', flexWrap: 'wrap', alignItems: 'center' }}>
          <span style={{ fontSize: '13px', color: 'var(--txt-secondary)' }}>
            👤 <strong style={{ color: 'var(--txt-primary)' }}>{user_id}</strong>
          </span>
          <span style={{ fontSize: '13px', color: 'var(--txt-secondary)' }}>
            📧 <strong style={{ color: 'var(--txt-primary)' }}>{email_id}</strong>
          </span>
          <span style={{ fontSize: '13px', color: 'var(--txt-secondary)' }}>
            🎓 <strong style={{ color: 'var(--txt-primary)' }}>{college_roll_number}</strong>
          </span>
        </div>
      </div>

      {}
      <div className="stats-grid">
        <div className="stat-card violet" style={{ animationDelay: '0s' }}>
          <p className="stat-label">🌳 Total Trees</p>
          <p className="stat-value">{summary.total_trees}</p>
        </div>
        <div className="stat-card cyan" style={{ animationDelay: '0.1s' }}>
          <p className="stat-label">🔄 Cyclic Groups</p>
          <p className="stat-value">{summary.total_cycles}</p>
        </div>
        <div className="stat-card teal" style={{ animationDelay: '0.2s' }}>
          <p className="stat-label">🏆 Largest Root</p>
          <p className="stat-value">{summary.largest_tree_root || '—'}</p>
        </div>
      </div>

      {}
      {hierarchies.length > 0 && (
        <div className="hierarchies-section">
          <p className="section-title">🌿 Hierarchy Trees</p>
          <div className="hierarchy-cards">
            {hierarchies.map((h, i) => (
              <HierarchyCard key={`${h.root}-${i}`} h={h} index={i} />
            ))}
          </div>
        </div>
      )}

      {}
      <ChipsSection title="Invalid Entries" items={invalid_entries} type="invalid" icon="🚫" />
      <ChipsSection title="Duplicate Edges" items={duplicate_edges} type="duplicate" icon="♻️" />

      {}
      {}
      <div className="json-section">
        <div style={{ display: 'flex', gap: '10px', marginBottom: '12px' }}>
          <button
            className={`json-toggle-btn ${showJson ? 'open' : ''}`}
            style={{ marginBottom: 0 }}
            onClick={() => setShowJson(!showJson)}
          >
            <span>{'{ }'}</span>
            View Raw API Response
            <span className="chevron">▾</span>
          </button>
          
          <button
            className="json-toggle-btn"
            style={{ marginBottom: 0 }}
            onClick={() => {
              const str = JSON.stringify(data, null, 2);
              const blob = new Blob([str], { type: 'application/json' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = 'hierarchy_analysis_report.json';
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            <span>📥</span> Download Report
          </button>
        </div>
        {showJson && (
          <pre className="json-pre">{JSON.stringify(data, null, 2)}</pre>
        )}
      </div>
    </div>
  );
}
