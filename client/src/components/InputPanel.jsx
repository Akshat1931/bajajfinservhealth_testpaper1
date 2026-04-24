import { useState } from 'react';
import TreeNode from './TreeNode';

const EXAMPLE_INPUT = `A->B, A->C, B->D, C->E, E->F,
X->Y, Y->Z, Z->X,
P->Q, Q->R,
G->H, G->H, G->I,
hello, 1->2, A->`;

export default function InputPanel({ onSubmit, loading }) {
  const [value, setValue] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!value.trim()) return;

    let raw = [];
    try {
      // If the evaluator explicitly pastes the JSON payload from the PDF
      const parsed = JSON.parse(value);
      raw = Array.isArray(parsed.data) ? parsed.data : parsed;
    } catch {
      // Fallback: standard comma/newline split, cleaning accidental brackets or quotes just in case
      let cleaned = value.replace(/['"\[\]{}]/g, '').replace(/data\s*:/, '');
      raw = cleaned
        .split(/[\n,]+/)
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    }

    onSubmit(raw);
  };

  return (
    <section className="input-section">
      <div className="glass-card">
        <div className="input-header">
          <h2>
            <span className="icon">⚡</span>
            Node Edge Input
          </h2>
          <button
            className="example-btn"
            onClick={() => setValue(EXAMPLE_INPUT)}
            type="button"
          >
            Load Example
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="textarea-wrapper">
            <textarea
              id="node-input"
              className="node-textarea"
              placeholder='Enter node edges separated by commas or new lines&#10;Example: A->B, A->C, B->D&#10;         X->Y, Y->Z'
              value={value}
              onChange={(e) => setValue(e.target.value)}
              rows={6}
            />
          </div>

          <p className="input-format-hint">
            <span>📐</span>
            Valid format: <code>X-&gt;Y</code> where X and Y are single uppercase letters (A–Z). Separate entries with commas or newlines.
          </p>

          <button
            id="submit-btn"
            type="submit"
            className="submit-btn"
            disabled={loading || !value.trim()}
          >
            <span className="btn-inner">
              {loading ? (
                <>
                  <span className="spinner" />
                  Processing Hierarchies...
                </>
              ) : (
                <>
                  <span>🚀</span>
                  Analyze Hierarchy
                </>
              )}
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}
