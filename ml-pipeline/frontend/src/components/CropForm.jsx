import React, { useState } from 'react';

const INITIAL_STATE = {
  N: '',
  P: '',
  K: '',
  temperature: '',
  humidity: '',
  ph: '',
  rainfall: '',
};

const SAMPLE_PROFILES = [
  { label: 'Rice · High Rainfall', values: { N: '90', P: '42', K: '43', temperature: '20.9', humidity: '82.0', ph: '6.5', rainfall: '202.9' } },
  { label: 'Cotton · Warm Field', values: { N: '118', P: '46', K: '20', temperature: '24.0', humidity: '80.0', ph: '6.9', rainfall: '80.5' } },
  { label: 'Apple · Temperate', values: { N: '22', P: '134', K: '200', temperature: '22.7', humidity: '92.3', ph: '5.9', rainfall: '112.3' } },
  { label: 'Coffee · Highland', values: { N: '102', P: '29', K: '30', temperature: '25.6', humidity: '58.9', ph: '6.8', rainfall: '158.0' } },
];

export default function CropForm({ onSubmit, loading, disabled }) {
  const [formData, setFormData] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});

  const applyPreset = (presetValues) => {
    setFormData(presetValues);
    setErrors({});
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear field-specific error as user edits
    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[name];
        return next;
      });
    }
  };

  const validate = () => {
    const newErrors = {};

    const fields = [
      { key: 'N', label: 'Nitrogen' },
      { key: 'P', label: 'Phosphorus' },
      { key: 'K', label: 'Potassium' },
      { key: 'temperature', label: 'Temperature' },
      { key: 'humidity', label: 'Humidity' },
      { key: 'ph', label: 'pH' },
      { key: 'rainfall', label: 'Rainfall' },
    ];

    // 1. Completeness and finite number check
    for (const f of fields) {
      const raw = formData[f.key];
      if (raw === '' || raw === null || raw === undefined) {
        newErrors[f.key] = `${f.label} is required.`;
        continue;
      }
      const num = Number(raw);
      if (!Number.isFinite(num)) {
        newErrors[f.key] = `${f.label} must be a valid finite number.`;
        continue;
      }

      // 2. Specific constraints
      if (f.key === 'N' && num < 0) {
        newErrors[f.key] = 'Nitrogen cannot be negative (N >= 0).';
      } else if (f.key === 'P' && num < 0) {
        newErrors[f.key] = 'Phosphorus cannot be negative (P >= 0).';
      } else if (f.key === 'K' && num < 0) {
        newErrors[f.key] = 'Potassium cannot be negative (K >= 0).';
      } else if (f.key === 'rainfall' && num < 0) {
        newErrors[f.key] = 'Rainfall cannot be negative (Rainfall >= 0).';
      } else if (f.key === 'humidity' && (num < 0 || num > 100)) {
        newErrors[f.key] = 'Humidity must be bounded between 0% and 100%.';
      } else if (f.key === 'ph' && (num < 0 || num > 14)) {
        newErrors[f.key] = 'pH must be bounded between 0 and 14.';
      }
      // Temperature: finite check already done, no invented bounds
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (loading || disabled) return;

    if (!validate()) {
      return;
    }

    const payload = {
      N: Number(formData.N),
      P: Number(formData.P),
      K: Number(formData.K),
      temperature: Number(formData.temperature),
      humidity: Number(formData.humidity),
      ph: Number(formData.ph),
      rainfall: Number(formData.rainfall),
    };

    onSubmit(payload);
  };

  const handleReset = () => {
    setFormData(INITIAL_STATE);
    setErrors({});
  };

  return (
    <form className="crop-form" onSubmit={handleSubmit} noValidate>
      <div className="form-header">
        <h2 className="section-title">Environmental &amp; Soil Input Features</h2>
        <span className="form-hint">All 7 numerical features are required for pipeline inference</span>
        <div className="preset-bar">
          <span className="preset-label">Sample profiles:</span>
          {SAMPLE_PROFILES.map((preset) => (
            <button
              key={preset.label}
              type="button"
              className="preset-chip"
              onClick={() => applyPreset(preset.values)}
              disabled={loading}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      <div className="fields-grid">
        {/* Nitrogen */}
        <div className={`form-group ${errors.N ? 'has-error' : ''}`}>
          <label htmlFor="input-N" className="field-label">
            Nitrogen (N)
            <span className="field-unit">ratio</span>
          </label>
          <input
            id="input-N"
            name="N"
            type="number"
            step="any"
            placeholder="e.g. 90"
            value={formData.N}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.N}
            aria-describedby={errors.N ? 'error-N' : undefined}
          />
          {errors.N && <span id="error-N" className="field-error">{errors.N}</span>}
        </div>

        {/* Phosphorus */}
        <div className={`form-group ${errors.P ? 'has-error' : ''}`}>
          <label htmlFor="input-P" className="field-label">
            Phosphorus (P)
            <span className="field-unit">ratio</span>
          </label>
          <input
            id="input-P"
            name="P"
            type="number"
            step="any"
            placeholder="e.g. 42"
            value={formData.P}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.P}
            aria-describedby={errors.P ? 'error-P' : undefined}
          />
          {errors.P && <span id="error-P" className="field-error">{errors.P}</span>}
        </div>

        {/* Potassium */}
        <div className={`form-group ${errors.K ? 'has-error' : ''}`}>
          <label htmlFor="input-K" className="field-label">
            Potassium (K)
            <span className="field-unit">ratio</span>
          </label>
          <input
            id="input-K"
            name="K"
            type="number"
            step="any"
            placeholder="e.g. 43"
            value={formData.K}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.K}
            aria-describedby={errors.K ? 'error-K' : undefined}
          />
          {errors.K && <span id="error-K" className="field-error">{errors.K}</span>}
        </div>

        {/* Temperature */}
        <div className={`form-group ${errors.temperature ? 'has-error' : ''}`}>
          <label htmlFor="input-temperature" className="field-label">
            Temperature
            <span className="field-unit">°C</span>
          </label>
          <input
            id="input-temperature"
            name="temperature"
            type="number"
            step="any"
            placeholder="e.g. 20.88"
            value={formData.temperature}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.temperature}
            aria-describedby={errors.temperature ? 'error-temperature' : undefined}
          />
          {errors.temperature && <span id="error-temperature" className="field-error">{errors.temperature}</span>}
        </div>

        {/* Humidity */}
        <div className={`form-group ${errors.humidity ? 'has-error' : ''}`}>
          <label htmlFor="input-humidity" className="field-label">
            Relative Humidity
            <span className="field-unit">%</span>
          </label>
          <input
            id="input-humidity"
            name="humidity"
            type="number"
            step="any"
            placeholder="e.g. 82.0"
            value={formData.humidity}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.humidity}
            aria-describedby={errors.humidity ? 'error-humidity' : undefined}
          />
          {errors.humidity && <span id="error-humidity" className="field-error">{errors.humidity}</span>}
        </div>

        {/* Soil pH */}
        <div className={`form-group ${errors.ph ? 'has-error' : ''}`}>
          <label htmlFor="input-ph" className="field-label">
            Soil pH
            <span className="field-unit">0–14</span>
          </label>
          <input
            id="input-ph"
            name="ph"
            type="number"
            step="any"
            placeholder="e.g. 6.5"
            value={formData.ph}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.ph}
            aria-describedby={errors.ph ? 'error-ph' : undefined}
          />
          {errors.ph && <span id="error-ph" className="field-error">{errors.ph}</span>}
        </div>

        {/* Rainfall */}
        <div className={`form-group ${errors.rainfall ? 'has-error' : ''}`}>
          <label htmlFor="input-rainfall" className="field-label">
            Rainfall
            <span className="field-unit">mm</span>
          </label>
          <input
            id="input-rainfall"
            name="rainfall"
            type="number"
            step="any"
            placeholder="e.g. 202.94"
            value={formData.rainfall}
            onChange={handleChange}
            disabled={loading}
            aria-invalid={!!errors.rainfall}
            aria-describedby={errors.rainfall ? 'error-rainfall' : undefined}
          />
          {errors.rainfall && <span id="error-rainfall" className="field-error">{errors.rainfall}</span>}
        </div>
      </div>

      <div className="form-actions">
        <button
          type="submit"
          className="btn-primary"
          disabled={loading || disabled}
        >
          {loading ? (
            <>
              <span className="btn-spinner"></span>
              Running Analysis...
            </>
          ) : (
            'Run Analysis'
          )}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={handleReset}
          disabled={loading}
        >
          Clear
        </button>
      </div>
    </form>
  );
}
