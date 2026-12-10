import React, { useEffect, useState } from 'react';
import { explainPrediction } from '../services/api.js';

export default function Explainability({ inputs, prediction }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!inputs || !prediction) return;
    let live = true;
    explainPrediction({ ...inputs, predicted_crop: prediction.predicted_crop })
      .then((x) => {
        if (live) {
          setData(x);
          setError('');
        }
      })
      .catch((e) => {
        if (live) setError(e.message);
      });
    return () => {
      live = false;
    };
  }, [inputs, prediction]);

  if (!inputs || !prediction) return null;

  const maxAbs = data?.feature_contributions?.length
    ? Math.max(...data.feature_contributions.map((x) => Math.abs(x.contribution)), 0.1)
    : 1;

  return (
    <section className="explain-panel">
      <div className="explain-head">
        <div>
          <span className="result-tag">LOCAL EXPLAINABILITY · XAI</span>
          <h3>Why {prediction.predicted_crop} over {data?.runner_up || 'runner-up'}?</h3>
        </div>
        {data && (
          <span className="explain-method-badge">Δ Log-Likelihood</span>
        )}
      </div>

      {error ? (
        <p className="scenario-hint">Explanation unavailable: {error}</p>
      ) : !data ? (
        <p className="scenario-hint">Calculating feature-level log-likelihood contributions…</p>
      ) : (
        <>
          <p className="scenario-hint">
            Per-feature GaussianNB log-likelihood difference relative to runner-up class{' '}
            <strong>{data.runner_up}</strong>. Positive values support{' '}
            <strong>{data.explained_crop}</strong>; negative values favor <strong>{data.runner_up}</strong>.
          </p>

          {data.confidence_warning && (
            <div className="alert-banner alert-warn">
              Low posterior confidence ({(data.confidence * 100).toFixed(1)}%). Interpret this decision cautiously.
            </div>
          )}

          {data.out_of_training_range.length > 0 && (
            <div className="alert-banner alert-warn">
              Out-of-distribution inputs detected: {data.out_of_training_range.map((x) => x.feature).join(', ')}.
            </div>
          )}

          <div className="diverging-chart" role="img" aria-label="Feature contribution diverging bar chart">
            <div className="diverging-axis-label">
              <span>← Favors {data.runner_up}</span>
              <span>0.0</span>
              <span>Supports {data.explained_crop} →</span>
            </div>
            {data.feature_contributions.map((x) => {
              const widthPct = Math.min(100, (Math.abs(x.contribution) / maxAbs) * 100);
              const isPos = x.contribution >= 0;
              return (
                <div className="diverging-row" key={x.feature}>
                  <span className="diverging-feature">{x.feature}</span>
                  <div className="diverging-track">
                    <div className="diverging-half left">
                      {!isPos && <i className="neg" style={{ width: `${widthPct}%` }} />}
                    </div>
                    <div className="diverging-zero" />
                    <div className="diverging-half right">
                      {isPos && <i className="pos" style={{ width: `${widthPct}%` }} />}
                    </div>
                  </div>
                  <b className={`diverging-val ${isPos ? 'pos' : 'neg'}`}>
                    {isPos ? '+' : ''}{x.contribution.toFixed(3)}
                  </b>
                </div>
              );
            })}
          </div>

          <p className="scenario-hint">{data.note}</p>
        </>
      )}
    </section>
  );
}
