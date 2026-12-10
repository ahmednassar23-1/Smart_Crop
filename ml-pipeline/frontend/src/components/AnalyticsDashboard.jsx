import React, { useEffect, useState } from 'react';
import { getDashboardSummary } from '../services/api.js';
import { Icon } from './Icons.jsx';
import HologramScene3D from './HologramScene3D.jsx';
import Tilt3D from './Tilt3D.jsx';

export default function AnalyticsDashboard({ onNavigate }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    getDashboardSummary()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setBusy(false));
  }, []);

  if (busy) {
    return (
      <section className="panel analytics-page">
        <div className="state-placeholder loading-state">
          <div className="spinner" />
          <p className="state-title">Loading Research Dashboard...</p>
          <p className="state-desc">Aggregating dataset statistics and activity telemetry</p>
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

  const max = Math.max(...data.crop_distribution.map((x) => x.count), 1);

  return (
    <section className="analytics-page">
      <Tilt3D intensity={3.5}>
        <div className="hero-research-card">
          <div className="hero-research-copy">
            <span className="result-tag">SMARTCROP AI · DUAL-MODALITY SYSTEM</span>
            <h2>
              Precision Crop Fit &amp; <em>Bioluminescent</em> Leaf Pathology
            </h2>
            <p>
              An integrated graduation research platform combining tabular soil-climate modeling (<strong>GaussianNB</strong> across 22 crops) with deep transfer learning (<strong>EfficientNet-B0</strong>) and structured plant pathology knowledge cards.
            </p>
            {onNavigate && (
              <div className="hero-cta-row">
                <button type="button" className="btn-primary" onClick={() => onNavigate('recommendation')}>
                  <Icon name="sprout" size={16} />
                  <span>Launch Crop Recommendation</span>
                </button>
                <button type="button" className="btn-secondary" onClick={() => onNavigate('disease')}>
                  <Icon name="scan" size={16} />
                  <span>Open Leaf Diagnosis</span>
                </button>
              </div>
            )}
            <div className="hero-arch-strip">
              <div className="arch-pill">
                <span>TABULAR ML</span>
                <b>7 Features → 22 Crops</b>
              </div>
              <div className="arch-pill">
                <span>VISION DL</span>
                <b>EfficientNet-B0 → 52 Classes</b>
              </div>
            </div>
          </div>

          <HologramScene3D />
        </div>
      </Tilt3D>

      <div className="analytics-kpis">
        <Tilt3D intensity={9}>
          <article className="panel kpi-card">
            <div className="kpi-head">
              <span>Dataset records</span>
              <Icon name="layers" size={16} />
            </div>
            <strong>{data.dataset_rows.toLocaleString()}</strong>
            <small>{data.dataset_source}</small>
          </article>
        </Tilt3D>
        <Tilt3D intensity={9}>
          <article className="panel kpi-card">
            <div className="kpi-head">
              <span>Target crop classes</span>
              <Icon name="sprout" size={16} />
            </div>
            <strong>{data.crop_classes}</strong>
            <small>Balanced benchmark classes</small>
          </article>
        </Tilt3D>
        <Tilt3D intensity={9}>
          <article className="panel kpi-card">
            <div className="kpi-head">
              <span>Input features</span>
              <Icon name="chart" size={16} />
            </div>
            <strong>{data.feature_count}</strong>
            <small>N, P, K, Temp, RH, pH, Rain</small>
          </article>
        </Tilt3D>
        <Tilt3D intensity={9}>
          <article className="panel kpi-card kpi-card-glow">
            <div className="kpi-head">
              <span>Logged predictions</span>
              <Icon name="history" size={16} />
            </div>
            <strong>{data.prediction_count}</strong>
            <small>Persisted in SQLite</small>
          </article>
        </Tilt3D>
      </div>

      <div className="dashboard-split-grid">
        <div className="panel analytics-panel">
          <div className="panel-title-row">
            <div>
              <span className="result-tag">CLASS BALANCE</span>
              <h3>Crop Class Distribution</h3>
            </div>
            <span className="metric-chip">{data.crop_classes} Classes</span>
          </div>
          <div className="bar-list">
            {data.crop_distribution.map((x) => (
              <div className="bar-row" key={x.crop}>
                <span>{x.crop}</span>
                <div className="bar-track">
                  <i style={{ width: `${(x.count / max) * 100}%` }} />
                </div>
                <b>{x.count}</b>
              </div>
            ))}
          </div>
        </div>

        <div className="panel analytics-panel">
          <div className="panel-title-row">
            <div>
              <span className="result-tag">TABLE 02 · FEATURE BOUNDS</span>
              <h3>Training Feature Statistics</h3>
            </div>
            <span className="metric-chip">7 Dimensions</span>
          </div>
          <div className="comparison-scroll">
            <table className="research-table">
              <thead>
                <tr>
                  <th>Feature</th>
                  <th>Min</th>
                  <th>Mean</th>
                  <th>Max</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(data.feature_ranges).map(([k, v]) => (
                  <tr key={k}>
                    <th>{k}</th>
                    <td className="mono">{v.min.toFixed(2)}</td>
                    <td className="mono"><strong>{v.mean.toFixed(2)}</strong></td>
                    <td className="mono">{v.max.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="scenario-hint" style={{ marginTop: '0.9rem', marginBottom: 0 }}>
            Observed ranges reflect the public training dataset and serve as out-of-distribution bounds during explainability checks.
          </p>
        </div>
      </div>
    </section>
  );
}
