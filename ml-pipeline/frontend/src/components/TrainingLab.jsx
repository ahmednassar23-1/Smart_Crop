import React, { useEffect, useState } from 'react';
import { getDiseaseTrainingStatus } from '../services/api.js';
import { Icon } from './Icons.jsx';

const TRAIN_COMMAND = 'python scripts/train_disease_model.py --architecture efficientnet_b0 --epochs 15 --batch-size 24 --patience 4';
const EXPERIMENT_COMMAND = 'python scripts/run_disease_experiments.py --epochs 15 --batch-size 24 --patience 4';
const AUDIT_COMMAND = 'python scripts/audit_disease_coverage.py';

function Metric({ label, value, hint }) {
  return (
    <div className="lab-metric">
      <span>{label}</span>
      <strong>{value}</strong>
      {hint && <small>{hint}</small>}
    </div>
  );
}

function LearningCurves({ history }) {
  if (!history || history.length < 2) return null;
  const width = 720;
  const height = 225;
  const pad = { top: 20, right: 20, bottom: 34, left: 46 };
  const plotW = width - pad.left - pad.right;
  const plotH = height - pad.top - pad.bottom;

  const maxEpoch = Math.max(...history.map((h) => h.epoch), 1);
  const minEpoch = Math.min(...history.map((h) => h.epoch), 1);
  const xPos = (epoch) =>
    pad.left + ((epoch - minEpoch) / Math.max(1, maxEpoch - minEpoch)) * plotW;
  const yPos = (val) => pad.top + (1 - Math.max(0, Math.min(1, val))) * plotH;

  const buildPath = (key) =>
    history
      .map((row, idx) => `${idx === 0 ? 'M' : 'L'} ${xPos(row.epoch).toFixed(1)} ${yPos(row[key]).toFixed(1)}`)
      .join(' ');

  const series = [
    { key: 'train_accuracy', label: 'Train Accuracy', color: '#a7f46b' },
    { key: 'validation_accuracy', label: 'Validation Accuracy', color: '#3df2b4' },
    { key: 'validation_macro_f1', label: 'Validation Macro-F1', color: '#f6c453' },
  ];

  return (
    <div className="chart-figure" style={{ marginTop: '1rem' }}>
      <div className="chart-figure-head">
        <div>
          <span className="result-tag">TRAINING DYNAMICS</span>
          <h4>Epoch Learning Curves (Accuracy &amp; Macro-F1)</h4>
        </div>
        <div className="chart-legend">
          {series.map((s) => (
            <span key={s.key}><i style={{ background: s.color }} /> {s.label}</span>
          ))}
        </div>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="svg-chart" role="img" aria-label="Training and validation learning curves">
        {[0.2, 0.4, 0.6, 0.8, 1.0].map((t) => {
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

        {history.map((row) => (
          <text
            key={row.epoch}
            x={xPos(row.epoch)}
            y={height - 12}
            textAnchor="middle"
            fontSize="10"
            fill="#8fb39e"
            fontFamily="JetBrains Mono, monospace"
          >
            E{row.epoch}
          </text>
        ))}

        {series.map((s) => (
          <g key={s.key}>
            <path d={buildPath(s.key)} fill="none" stroke={s.color} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
            {history.map((row) => (
              <circle
                key={`${s.key}-${row.epoch}`}
                cx={xPos(row.epoch)}
                cy={yPos(row[s.key])}
                r="3.4"
                fill="#07130e"
                stroke={s.color}
                strokeWidth="2"
              >
                <title>{`Epoch ${row.epoch} · ${s.label}: ${(row[s.key] * 100).toFixed(2)}%`}</title>
              </circle>
            ))}
          </g>
        ))}
      </svg>
    </div>
  );
}

export default function TrainingLab() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [classQuery, setClassQuery] = useState('');
  const [copiedCmd, setCopiedCmd] = useState('');

  const refresh = async () => {
    setRefreshing(true);
    setError('');
    try {
      setData(await getDiseaseTrainingStatus());
    } catch (e) {
      setError(e.message || 'Could not read training status.');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    refresh();
  }, []);

  const copyCommand = (label, cmd) => {
    navigator.clipboard?.writeText(cmd);
    setCopiedCmd(label);
    setTimeout(() => setCopiedCmd(''), 1800);
  };

  const report = data?.training_report;
  const experiment = report?.experiment;
  const test = report?.test;

  const classRows = Object.entries(test?.classification_report || {})
    .filter(([, value]) => typeof value === 'object' && value !== null && 'f1-score' in value)
    .filter(([label]) => !classQuery.trim() || label.toLowerCase().includes(classQuery.trim().toLowerCase()));

  return (
    <section className="training-lab">
      <div className="research-banner">
        <div>
          <span className="result-tag">MODEL DEVELOPMENT WORKSPACE</span>
          <h2>Training &amp; Experiment Lab</h2>
          <p>
            Inspect image-dataset readiness, verify 22-crop coverage, track PyTorch learning curves, and audit held-out per-class metrics.
          </p>
        </div>
        <button className="btn-secondary" type="button" onClick={refresh} disabled={refreshing}>
          <Icon name="refresh" size={15} />
          <span>{refreshing ? 'Refreshing…' : 'Refresh status'}</span>
        </button>
      </div>

      {error && <div className="disease-error" role="alert">{error}</div>}
      {!data && !error && (
        <div className="panel">
          <div className="state-placeholder loading-state" style={{ minHeight: '220px' }}>
            <div className="spinner" />
            <p className="state-title">Loading Dataset &amp; Experiment Status…</p>
          </div>
        </div>
      )}

      {data && (
        <>
          <div className="lab-metrics">
            <Metric label="Crop coverage" value={`${data.crop_coverage_count}/22`} hint="Based on labeled training data" />
            <Metric label="Disease classes" value={data.splits?.train?.classes ?? 0} hint="Distinct crop-condition labels" />
            <Metric label="Training images" value={(data.splits?.train?.images ?? 0).toLocaleString()} hint="Unique image paths" />
            <Metric label="Test images" value={(data.splits?.test?.images ?? 0).toLocaleString()} hint="Held-out split" />
          </div>

          <div className="lab-grid">
            <article className="panel lab-panel">
              <div className="lab-panel-heading">
                <div>
                  <span className="result-tag">01 / DATA</span>
                  <h3>Dataset readiness</h3>
                </div>
                <span className={`lab-status ${data.dataset_ready ? 'is-ready' : 'is-pending'}`}>
                  {data.dataset_ready ? 'Splits detected' : 'Dataset incomplete'}
                </span>
              </div>
              <p className="lab-copy">
                The training pipeline reads official train, validation, and test CSV manifests where image paths resolve to files on disk.
              </p>
              <div className="split-list">
                {Object.entries(data.splits || {}).map(([name, split]) => (
                  <div className="split-row" key={name}>
                    <span>{name}</span>
                    <strong>{split.images > 0 ? split.images.toLocaleString() : 'Not found'}</strong>
                    <small>{split.classes} classes</small>
                  </div>
                ))}
              </div>
              <div className="command-block">
                <div>
                  <span>Coverage audit</span>
                  <button onClick={() => copyCommand('audit', AUDIT_COMMAND)} type="button">
                    {copiedCmd === 'audit' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <code>{AUDIT_COMMAND}</code>
              </div>
            </article>

            <article className="panel lab-panel">
              <div className="lab-panel-heading">
                <div>
                  <span className="result-tag">02 / COVERAGE</span>
                  <h3>SmartCrop 22-crop coverage</h3>
                </div>
                <strong>{data.crop_coverage_count}/22</strong>
              </div>
              <p className="lab-copy">
                A crop is marked covered only when labeled conditions exist in the training split. Uncovered crops require external verified data.
              </p>
              <div className="coverage-track">
                <span style={{ width: `${(data.crop_coverage_count / 22) * 100}%` }} />
              </div>
              <div className="coverage-tags">
                {(data.supported_crops || []).map((crop) => (
                  <span className="coverage-tag covered" key={crop}>✓ {crop}</span>
                ))}
                {(data.missing_crops || []).map((crop) => (
                  <span className="coverage-tag missing" key={crop}>+ {crop}</span>
                ))}
              </div>
              {data.missing_crops?.length > 0 && (
                <div className="lab-warning">
                  <strong>Coverage gap:</strong> {data.missing_crops.join(', ')}. These crops are excluded from disease inference claims.
                </div>
              )}
            </article>
          </div>

          <article className="panel lab-panel">
            <div className="lab-panel-heading">
              <div>
                <span className="result-tag">03 / RESULTS</span>
                <h3>Latest experiment report</h3>
              </div>
              <span className={`lab-status ${test ? 'is-ready' : 'is-pending'}`}>
                {test ? 'Evaluated' : 'No report yet'}
              </span>
            </div>
            {!test ? (
              <p className="lab-copy">No completed experiment report was found. Run a training experiment to populate this section.</p>
            ) : (
              <>
                <div className="lab-metrics report-metrics">
                  <Metric label="Test accuracy" value={`${(test.accuracy * 100).toFixed(2)}%`} />
                  <Metric label="Test macro-F1" value={`${(test.macro_f1 * 100).toFixed(2)}%`} />
                  <Metric label="Test samples" value={test.sample_count?.toLocaleString()} />
                  <Metric label="Architecture" value={experiment?.architecture || '—'} />
                </div>
                <p className="lab-copy">
                  Completed <strong>{experiment?.epochs_completed}</strong> epochs on <code>{experiment?.device}</code>;{' '}
                  <strong>{experiment?.class_count}</strong> disease classes across{' '}
                  <strong>{experiment?.supported_crops?.length}/22</strong> crop labels
                  {experiment?.elapsed_seconds ? ` (${Math.round(experiment.elapsed_seconds / 60)} min)` : ''}.
                </p>

                <LearningCurves history={report?.history} />

                <details className="report-details" open>
                  <summary>Per-class test precision, recall &amp; F1 ({classRows.length} classes)</summary>
                  <div className="report-filter-bar">
                    <input
                      type="search"
                      value={classQuery}
                      onChange={(e) => setClassQuery(e.target.value)}
                      placeholder="Filter classes (e.g. apple, mango, blight)…"
                    />
                  </div>
                  <div className="report-table-wrap">
                    <table className="report-table">
                      <thead>
                        <tr>
                          <th>Class</th>
                          <th>Precision</th>
                          <th>Recall</th>
                          <th>F1</th>
                          <th>Support</th>
                        </tr>
                      </thead>
                      <tbody>
                        {classRows.map(([label, metric]) => (
                          <tr key={label}>
                            <td>{label.replaceAll('__', ' / ').replaceAll('_', ' ')}</td>
                            <td>{(metric.precision * 100).toFixed(1)}%</td>
                            <td>{(metric.recall * 100).toFixed(1)}%</td>
                            <td>{(metric['f1-score'] * 100).toFixed(1)}%</td>
                            <td>{metric.support}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              </>
            )}
          </article>

          <article className="panel lab-panel experiment-panel">
            <div className="lab-panel-heading">
              <div>
                <span className="result-tag">04 / PROTOCOL</span>
                <h3>Reproducible CLI training protocol</h3>
              </div>
              <span className="lab-status">CLI controlled</span>
            </div>
            <div className="experiment-cards">
              <div>
                <span className="experiment-number">A</span>
                <strong>EfficientNet-B0</strong>
                <p>Primary transfer-learning backbone for fine-grained foliar symptom classification.</p>
              </div>
              <div>
                <span className="experiment-number">B</span>
                <strong>MobileNetV3-Small</strong>
                <p>Lightweight comparison architecture for lower-memory and edge deployments.</p>
              </div>
              <div>
                <span className="experiment-number">C</span>
                <strong>Held-out evaluation</strong>
                <p>Checkpoints selected by validation macro-F1, then scored on held-out test metrics.</p>
              </div>
            </div>
            <div className="command-block">
              <div>
                <span>Start EfficientNet-B0 training from ml-pipeline/</span>
                <button onClick={() => copyCommand('train', TRAIN_COMMAND)} type="button">
                  {copiedCmd === 'train' ? 'Copied' : 'Copy command'}
                </button>
              </div>
              <code>{TRAIN_COMMAND}</code>
            </div>
            <div className="command-block secondary-command">
              <div>
                <span>Run both architectures and generate comparison CSV</span>
                <button onClick={() => copyCommand('exp', EXPERIMENT_COMMAND)} type="button">
                  {copiedCmd === 'exp' ? 'Copied' : 'Copy command'}
                </button>
              </div>
              <code>{EXPERIMENT_COMMAND}</code>
            </div>
          </article>
        </>
      )}

      <div className="lab-footnote">
        <strong>Research validity note:</strong> Benchmark test accuracy on curated datasets does not guarantee field performance under unseen lighting, cultivars, or capture devices. Confirm high-stakes agricultural interventions with local agronomy experts.
      </div>
    </section>
  );
}
