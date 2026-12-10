import React, { useEffect, useState } from 'react';
import { getModelComparison } from '../services/api.js';

function BenchmarkChart({ results }) {
  if (!results?.length) return null;
  const width = 720;
  const height = 240;
  const pad = { top: 24, right: 20, bottom: 42, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;
  const minVal = 0.85;
  const ticks = [0.85, 0.90, 0.95, 1.0];
  const groupW = plotW / results.length;
  const barW = Math.min(20, groupW * 0.22);

  const yPos = (val) => {
    const clamped = Math.max(minVal, Math.min(1, val));
    return pad.top + ((1 - clamped) / (1 - minVal)) * plotH;
  };

  return (
    <div className="chart-figure">
      <div className="chart-figure-head">
        <div>
          <span className="result-tag">FIGURE 01 · CLASSIFIER METRICS</span>
          <h4>Holdout Accuracy, Macro F1 &amp; 5-Fold Cross-Validation Comparison</h4>
        </div>
        <div className="chart-legend">
          <span><i style={{ background: '#a7f46b' }} /> Accuracy</span>
          <span><i style={{ background: '#3df2b4' }} /> Macro F1</span>
          <span><i style={{ background: '#56c2ff' }} /> 5-Fold CV F1</span>
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart" role="img" aria-label="Classifier performance grouped bar chart">
        {ticks.map((t) => {
          const y = yPos(t);
          return (
            <g key={t}>
              <line x1={pad.left} x2={width - pad.right} y1={y} y2={y} stroke="rgba(116, 214, 158, 0.14)" strokeDasharray="3 3" />
              <text x={pad.left - 8} y={y + 4} textAnchor="end" fontSize="10" fill="#8fb39e" fontFamily="JetBrains Mono, monospace">
                {(t * 100).toFixed(0)}%
              </text>
            </g>
          );
        })}

        {results.map((r, idx) => {
          const cx = pad.left + idx * groupW + groupW / 2;
          const metrics = [
            { val: r.accuracy, color: '#a7f46b', label: 'Acc' },
            { val: r.f1_macro, color: '#3df2b4', label: 'F1' },
            { val: r.cv_f1_macro_mean, color: '#56c2ff', label: 'CV' },
          ];
          return (
            <g key={r.model}>
              {metrics.map((m, mIdx) => {
                const x = cx - (metrics.length * barW + 4) / 2 + mIdx * (barW + 2);
                const y = yPos(m.val);
                const h = Math.max(2, pad.top + plotH - y);
                return (
                  <g key={m.label}>
                    <rect x={x} y={y} width={barW} height={h} rx="3" fill={m.color}>
                      <title>{`${r.model} ${m.label}: ${(m.val * 100).toFixed(2)}%`}</title>
                    </rect>
                  </g>
                );
              })}
              <text x={cx} y={height - 16} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="#d7ebe0">
                {r.model.replace('Gaussian Naive Bayes', 'GaussianNB')}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function ModelComparison() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);
  const [chosen, setChosen] = useState(null);

  useEffect(() => {
    getModelComparison()
      .then((d) => {
        setData(d);
        setChosen(d.results[0]?.model);
      })
      .catch((e) => setError(e.message))
      .finally(() => setBusy(false));
  }, []);

  if (busy) {
    return (
      <section className="panel analytics-page">
        <div className="state-placeholder loading-state">
          <div className="spinner" />
          <p className="state-title">Evaluating Five Classifiers...</p>
          <p className="state-desc">Running 80/20 stratified holdout and 5-fold cross-validation</p>
        </div>
      </section>
    );
  }
  if (error) {
    return (
      <section className="panel analytics-page">
        <div className="alert-banner alert-error">{error}</div>
      </section>
    );
  }

  const best = [...data.results].sort((a, b) => b.f1_macro - a.f1_macro)[0];
  const active = data.results.find((x) => x.model === chosen);
  const maxMatrixVal = active
    ? Math.max(1, ...active.confusion_matrix.flat())
    : 1;

  return (
    <section className="analytics-page">
      <div className="research-banner">
        <div>
          <span className="result-tag">EXPERIMENTAL PROTOCOL</span>
          <h2>Comparative Model Evaluation</h2>
          <p>
            All five candidate models are trained and evaluated on the identical{' '}
            <strong>80/20 stratified split</strong> (<code>random_state=42</code>,{' '}
            <code>n={data.rows}</code>) alongside <strong>5-fold stratified cross-validation</strong>.
          </p>
        </div>
        <div className="banner-highlight">
          <span>TOP HOLDOUT MACRO F1</span>
          <strong>{best.model}</strong>
          <small>{(best.f1_macro * 100).toFixed(2)}% Macro F1</small>
        </div>
      </div>

      <div className="panel analytics-panel">
        <BenchmarkChart results={data.results} />
      </div>

      <div className="panel analytics-panel">
        <div className="panel-title-row">
          <div>
            <span className="result-tag">TABLE 01 · QUANTITATIVE BENCHMARK</span>
            <h3>Classification Metrics Summary</h3>
          </div>
          <span className="metric-chip">{data.results.length} Algorithms Evaluated</span>
        </div>
        <div className="comparison-scroll">
          <table className="research-table">
            <thead>
              <tr>
                <th>Model</th>
                <th>Accuracy</th>
                <th>Macro Precision</th>
                <th>Macro Recall</th>
                <th>Macro F1</th>
                <th>5-Fold CV Macro F1</th>
              </tr>
            </thead>
            <tbody>
              {data.results.map((r) => (
                <tr key={r.model} className={r.model === best.model ? 'best-model-row' : ''}>
                  <th>
                    {r.model}
                    {r.model === best.model && <span className="best-badge">Best F1</span>}
                  </th>
                  <td className="mono">{(r.accuracy * 100).toFixed(2)}%</td>
                  <td className="mono">{(r.precision_macro * 100).toFixed(2)}%</td>
                  <td className="mono">{(r.recall_macro * 100).toFixed(2)}%</td>
                  <td className="mono">{(r.f1_macro * 100).toFixed(2)}%</td>
                  <td className="mono">
                    {(r.cv_f1_macro_mean * 100).toFixed(2)}% ± {(r.cv_f1_macro_std * 100).toFixed(2)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="scenario-hint" style={{ marginTop: '0.85rem', marginBottom: 0 }}>
          Note: Benchmark scores reflect the supplied tabular dataset split and do not establish regional field generalization.
        </p>
      </div>

      <div className="panel analytics-panel">
        <div className="panel-title-row">
          <div>
            <span className="result-tag">FIGURE 02 · ERROR ANALYSIS</span>
            <h3>22-Class Confusion Matrix Heatmap</h3>
          </div>
          <label className="model-select">
            <span>Classifier</span>
            <select value={chosen || ''} onChange={(e) => setChosen(e.target.value)}>
              {data.results.map((r) => (
                <option key={r.model}>{r.model}</option>
              ))}
            </select>
          </label>
        </div>

        {active && (
          <div className="comparison-scroll matrix-scroll">
            <table className="matrix-table">
              <thead>
                <tr>
                  <th>Actual ↓ / Pred →</th>
                  {active.labels.map((l) => (
                    <th key={l}>{l}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {active.confusion_matrix.map((row, i) => (
                  <tr key={active.labels[i]}>
                    <th>{active.labels[i]}</th>
                    {row.map((v, j) => {
                      const ratio = v / maxMatrixVal;
                      const style =
                        v > 0
                          ? i === j
                            ? { backgroundColor: `rgba(61, 242, 180, ${0.18 + ratio * 0.48})`, color: ratio > 0.5 ? '#04140d' : '#a7f46b', fontWeight: 700 }
                            : { backgroundColor: `rgba(246, 196, 83, ${0.18 + ratio * 0.45})`, color: '#ffe39b', fontWeight: 700 }
                          : undefined;
                      return (
                        <td key={j} style={style}>
                          {v || '·'}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}
