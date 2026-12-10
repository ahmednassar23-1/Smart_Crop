import React, { useEffect, useState } from 'react';
import { clearPredictionHistory, getPredictionHistory } from '../services/api.js';
import { Icon } from './Icons.jsx';

const fields = ['N', 'P', 'K', 'temperature', 'humidity', 'ph', 'rainfall'];

export default function PredictionHistory() {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  const refresh = () => {
    setBusy(true);
    getPredictionHistory()
      .then((d) => {
        setRows(d);
        setError('');
      })
      .catch((e) => setError(e.message))
      .finally(() => setBusy(false));
  };

  useEffect(refresh, []);

  const clear = async () => {
    if (!window.confirm('Clear all prediction history?')) return;
    try {
      await clearPredictionHistory();
      refresh();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <section className="analytics-page">
      <div className="research-banner">
        <div>
          <span className="result-tag">AUDIT LOG · SQLITE</span>
          <h2>Prediction History</h2>
          <p>Every successful crop recommendation inference is persisted automatically with its 7 input features and top-3 probabilities.</p>
        </div>
        <div className="banner-actions">
          <button className="btn-secondary" type="button" onClick={refresh}>
            <Icon name="refresh" size={15} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {error && <div className="alert-banner alert-error">{error}</div>}

      <div className="panel analytics-panel">
        <div className="panel-title-row">
          <div>
            <span className="result-tag">INFERENCE RECORDS</span>
            <h3>{rows.length} Recorded Predictions</h3>
          </div>
          <button className="text-danger" type="button" onClick={clear} disabled={!rows.length}>
            Clear history
          </button>
        </div>

        {busy ? (
          <div className="state-placeholder loading-state" style={{ minHeight: '200px' }}>
            <div className="spinner" />
            <p className="state-title">Loading History...</p>
          </div>
        ) : !rows.length ? (
          <div className="scenario-empty">
            <strong>No predictions recorded yet</strong>
            <p>Run a Crop Recommendation analysis to automatically log records here.</p>
          </div>
        ) : (
          <div className="comparison-scroll">
            <table className="research-table">
              <thead>
                <tr>
                  <th>Predicted Crop</th>
                  {fields.map((k) => (
                    <th key={k}>{k}</th>
                  ))}
                  <th>Top 3 Candidates</th>
                  <th>Timestamp</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <th>
                      <span className="crop-pill">{r.prediction?.predicted_crop || 'Unknown'}</span>
                    </th>
                    {fields.map((k) => (
                      <td key={k} className="mono">
                        {Number(r.inputs?.[k] ?? 0).toFixed(1)}
                      </td>
                    ))}
                    <td>
                      <div className="history-top-inline">
                        {(r.prediction?.top_probabilities || []).map((p) => (
                          <span key={p.crop}>
                            {p.crop}: {(p.probability * 100).toFixed(1)}%
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="mono" style={{ whiteSpace: 'nowrap' }}>
                      {new Date(r.created_at).toLocaleString()}
                    </td>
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
