import React from 'react';

/**
 * ResultCard Component displaying the inference results from the backend:
 * - Predicted crop label
 * - Top 3 model probabilities with visual percentage meters
 * - Backend agronomic disclaimer
 */
export default function ResultCard({ result }) {
  if (!result) return null;

  const { predicted_crop, top_probabilities, disclaimer } = result;

  // Format probabilities as percentages
  const formatPercent = (val) => {
    return (val * 100).toFixed(2) + '%';
  };

  return (
    <section className="result-card" aria-labelledby="result-heading">
      <div className="result-header">
        <span className="result-tag">INFERENCE COMPLETE</span>
        <h2 id="result-heading" className="result-title">Model Recommendation</h2>
      </div>

      <div className="recommendation-hero">
        <div className="hero-label">Recommended Crop</div>
        <div className="hero-value-badge">
          <span className="crop-name">{predicted_crop}</span>
        </div>
      </div>

      {top_probabilities && top_probabilities.length > 0 && (
        <div className="probabilities-section">
          <h3 className="section-subtitle">Top Model Probabilities</h3>
          <p className="probabilities-hint">
            Posterior probability distribution across candidate crop classes (GaussianNB):
          </p>
          <div className="probabilities-list">
            {top_probabilities.map((item, index) => {
              const pct = (item.probability * 100);
              const isTop = index === 0;
              return (
                <div key={item.crop} className={`probability-row ${isTop ? 'is-top' : ''}`}>
                  <div className="prob-info">
                    <span className="prob-rank">#{index + 1}</span>
                    <span className="prob-crop">{item.crop}</span>
                    <span className="prob-value">{formatPercent(item.probability)}</span>
                  </div>
                  <div className="prob-bar-track">
                    <div
                      className="prob-bar-fill"
                      style={{ width: `${Math.max(pct, 0.5)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {disclaimer && (
        <div className="disclaimer-box" role="note">
          <div className="disclaimer-header">
            <svg
              className="disclaimer-icon"
              viewBox="0 0 20 20"
              fill="currentColor"
              width="16"
              height="16"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                clipRule="evenodd"
              />
            </svg>
            <span className="disclaimer-title">Agronomic Notice &amp; Scope</span>
          </div>
          <p className="disclaimer-text">{disclaimer}</p>
        </div>
      )}
    </section>
  );
}
