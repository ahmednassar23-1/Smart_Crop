import React, { useEffect, useState } from 'react';
import { getDiseaseStatus, predictDisease } from '../services/api.js';
import { Icon } from './Icons.jsx';

function formatLabel(text) {
  return String(text)
    .replaceAll('_', ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function formatText(value) {
  const str = String(value).trim();
  if (/^[a-z0-9_]+$/.test(str) && str.includes('_')) {
    return formatLabel(str);
  }
  return str;
}

function hasContent(value) {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  if (Array.isArray(value)) return value.some(hasContent);
  if (typeof value === 'object') return Object.values(value).some(hasContent);
  return true;
}

function StructuredValue({ value }) {
  if (!hasContent(value)) return null;

  if (typeof value !== 'object') {
    return <span>{formatText(value)}</span>;
  }

  if (Array.isArray(value)) {
    const items = value.filter(hasContent);
    if (!items.length) return null;
    if (items.length === 1 && typeof items[0] !== 'object') {
      return <span>{formatText(items[0])}</span>;
    }
    return (
      <ul className="disease-bullet-list">
        {items.map((item, idx) => (
          <li key={idx}>
            <StructuredValue value={item} />
          </li>
        ))}
      </ul>
    );
  }

  const entries = Object.entries(value).filter(([, v]) => hasContent(v));
  if (!entries.length) return null;

  return (
    <table className="disease-subtable">
      <tbody>
        {entries.map(([key, val]) => (
          <tr key={key}>
            <th>{formatLabel(key)}</th>
            <td>
              <StructuredValue value={val} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function DiseaseDetection() {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [status, setStatus] = useState(null);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getDiseaseStatus().then(setStatus).catch(() => setStatus({ model_loaded: false, message: 'Backend is unavailable.' }));
  }, []);

  useEffect(() => () => { if (preview) URL.revokeObjectURL(preview); }, [preview]);

  const chooseFile = (event) => {
    const selected = event.target.files?.[0];
    setResult(null); setError(''); setFile(null);
    if (!selected) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(selected.type)) {
      setError('Please choose a JPG, PNG, or WEBP image.'); return;
    }
    if (selected.size > 12 * 1024 * 1024) {
      setError('Image size must be 12 MB or less.'); return;
    }
    if (preview) URL.revokeObjectURL(preview);
    setFile(selected); setPreview(URL.createObjectURL(selected));
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!file) { setError('Choose a plant image first.'); return; }
    setLoading(true); setError(''); setResult(null);
    try { setResult(await predictDisease(file)); }
    catch (err) { setError(err.message || 'Disease prediction failed.'); }
    finally { setLoading(false); }
  };

  const knowledge = result?.knowledge;
  const knowledgeRows = knowledge
    ? [
        ['Cause / Pathogen', knowledge.cause],
        ['Symptoms', knowledge.symptoms],
        ['Transmission', knowledge.transmission],
        ['Risk Factors', knowledge.risk_factors],
        ['Management / Treatment', knowledge.treatment],
        ['Prevention', knowledge.prevention],
      ].filter(([, val]) => hasContent(val))
    : [];

  return (
    <section className="disease-page">
      <div className="disease-intro">
        <div>
          <span className="result-tag">IMAGE CLASSIFICATION</span>
          <h2>Plant Disease Detection</h2>
          <p>Upload a clear leaf image to identify the crop and the disease class supported by the trained model.</p>
        </div>
        <div className={`disease-model-pill ${status?.model_loaded ? 'ready' : 'not-ready'}`}>
          <span className="status-dot" /> {status?.model_loaded ? `${status.model_type || 'Image Model'} · ${status.classes_count} classes` : 'Model Not Trained'}
        </div>
      </div>

      {!status?.model_loaded && (
        <div className="disease-notice">
          <strong>Training model required</strong>
          <p>{status?.message || 'Download the image dataset, audit crop coverage, and run the training script. The upload interface is ready, but predictions are disabled until a real model is installed.'}</p>
          <p>See <code>README_AR.md</code> for the dataset and training commands.</p>
        </div>
      )}

      <div className="disease-layout">
        <form className="disease-upload-card" onSubmit={submit}>
          <label className={`disease-dropzone ${preview ? 'has-preview' : ''} ${loading ? 'is-scanning' : ''}`} htmlFor="disease-image">
            {preview ? (
              <>
                <img src={preview} alt="Selected plant leaf preview" />
                <span className="scan-beam" aria-hidden="true" />
              </>
            ) : (
              <div className="upload-placeholder">
                <span className="upload-symbol">
                  <Icon name="upload" size={22} />
                </span>
                <strong>Select a leaf photograph</strong>
                <span>JPG, PNG, or WEBP · Up to 12 MB</span>
              </div>
            )}
          </label>
          <input id="disease-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={chooseFile} />
          {file && (
            <div className="selected-file-bar">
              <span>{file.name}</span>
              <small>{(file.size / 1024).toFixed(0)} KB</small>
            </div>
          )}
          {error && <div className="disease-error" role="alert">{error}</div>}
          <button className="btn-primary disease-submit" type="submit" disabled={loading || !file || !status?.model_loaded}>
            <Icon name="scan" size={16} />
            <span>{loading ? 'Analyzing image…' : 'Run Leaf Classification'}</span>
          </button>
          <p className="disease-small-note">Use a focused image of a single leaf in even lighting. Avoid glare, heavy shadows, and overlapping foliage.</p>
        </form>

        <div className="disease-result-card">
          {!result && !loading && (
            <div className="disease-empty">
              <div className="empty-icon-wrap">
                <Icon name="scan" size={28} />
              </div>
              <h3>Awaiting Leaf Image</h3>
              <p>Predicted crop species, foliar condition, confidence score, top-3 probabilities, and structured agronomy knowledge will appear here.</p>
            </div>
          )}
          {loading && <div className="disease-empty"><div className="spinner" /><h3>Analyzing image…</h3><p>Running image preprocessing and EfficientNet-B0 inference.</p></div>}
          {result && <div className="disease-result">
            <div className="result-header"><span className="result-tag">INFERENCE COMPLETE</span><h3>Classification Result</h3></div>
            {result.needs_review && <div className="disease-warning">Low confidence: please retake the image or ask an agricultural specialist to verify the result.</div>}

            <div className="disease-table-wrap">
              <table className="disease-table disease-summary-table">
                <thead>
                  <tr>
                    <th>Field</th>
                    <th>Result</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th>Plant</th>
                    <td><strong>{formatLabel(result.crop)}</strong></td>
                  </tr>
                  <tr>
                    <th>Predicted Condition</th>
                    <td><strong>{formatLabel(result.condition)}</strong></td>
                  </tr>
                  <tr>
                    <th>Confidence Score</th>
                    <td className="disease-mono">{(result.confidence * 100).toFixed(1)}%</td>
                  </tr>
                  <tr>
                    <th>Status</th>
                    <td>
                      <span className={`disease-status-badge ${result.needs_review ? 'review' : 'confident'}`}>
                        {result.needs_review ? 'Needs Specialist Review' : 'Confident Match'}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {result.top_predictions?.length > 0 && (
              <div className="disease-section-block">
                <h4>Top Model Predictions</h4>
                <div className="disease-table-wrap">
                  <table className="disease-table disease-top3-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Crop</th>
                        <th>Condition</th>
                        <th>Confidence</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.top_predictions.map((item, index) => (
                        <tr key={item.class_label} className={index === 0 ? 'is-top-row' : ''}>
                          <td className="disease-mono">{index + 1}</td>
                          <td>{formatLabel(item.crop)}</td>
                          <td>{formatLabel(item.condition)}</td>
                          <td>
                            <div className="disease-score-cell">
                              <span className="disease-mono">{(item.confidence * 100).toFixed(1)}%</span>
                              <div className="top-prediction-track">
                                <i style={{ width: `${Math.max(3, item.confidence * 100)}%` }} />
                              </div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {knowledge ? (
              <div className="disease-knowledge">
                <h4>Disease Information</h4>
                {knowledgeRows.length > 0 ? (
                  <div className="disease-table-wrap">
                    <table className="disease-table disease-knowledge-table">
                      <thead>
                        <tr>
                          <th>Category</th>
                          <th>Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {knowledgeRows.map(([label, val]) => (
                          <tr key={label}>
                            <th>{label}</th>
                            <td>
                              <StructuredValue value={val} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="disease-notice compact">
                    <p>A knowledge card matched this disease, but no structured details were populated for display.</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="disease-notice compact">
                <strong>No matching knowledge card found.</strong>
                <p>The image class was predicted, but no verified cause or treatment will be invented. Add a reviewed disease card to the knowledge base.</p>
              </div>
            )}
            <p className="disease-disclaimer">{result.disclaimer}</p>
          </div>}
        </div>
      </div>
      {status?.supported_crops?.length > 0 && <p className="supported-crops"><strong>Currently supported crops:</strong> {status.supported_crops.join(', ')}</p>}
    </section>
  );
}
