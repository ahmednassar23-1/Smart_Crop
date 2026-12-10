/**
 * SmartCrop API Service Client.
 * Connects to the FastAPI backend with configurable base URL.
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

/**
 * Checks backend health and model loading readiness.
 * @returns {Promise<{ status: string, model_loaded: boolean, model_type: string }>}
 */
export async function checkHealth() {
  const response = await fetch(`${API_BASE_URL}/health`, {
    method: 'GET',
    headers: {
      'Accept': 'application/json',
    },
  });

  if (!response.ok) {
    const errorBody = await response.text().catch(() => '');
    throw new Error(`Health check failed with status ${response.status}: ${errorBody}`);
  }

  return response.json();
}

/**
 * Sends validated soil and environmental features to get crop recommendation.
 * @param {Object} payload - { N, P, K, temperature, humidity, ph, rainfall }
 * @returns {Promise<{ predicted_crop: string, top_probabilities: Array<{ crop: string, probability: number }>, disclaimer: string }>}
 */
export async function predictCrop(payload) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    let errorDetail = 'Prediction request failed';
    try {
      const errJson = await response.json();
      if (errJson && errJson.detail) {
        if (Array.isArray(errJson.detail)) {
          errorDetail = errJson.detail.map((d) => d.msg || JSON.stringify(d)).join('; ');
        } else {
          errorDetail = errJson.detail;
        }
      }
    } catch {
      errorDetail = `Server responded with status ${response.status}`;
    }
    throw new Error(errorDetail);
  }

  return response.json();
}

export { API_BASE_URL };


export async function getDiseaseStatus() {
  const response = await fetch(`${API_BASE_URL}/disease/status`);
  if (!response.ok) throw new Error(`Disease status failed: ${response.status}`);
  return response.json();
}

export async function predictDisease(file) {
  const body = new FormData();
  body.append('file', file);
  const response = await fetch(`${API_BASE_URL}/disease/predict`, { method: 'POST', body });
  if (!response.ok) {
    let message = `Disease prediction failed (${response.status})`;
    try { const data = await response.json(); message = data.detail || message; } catch {}
    throw new Error(message);
  }
  return response.json();
}

// Scenario management: persistent snapshots stored by the FastAPI backend.
export async function listScenarios() {
  const r = await fetch(`${API_BASE_URL}/scenarios`);
  if (!r.ok) throw new Error(`Could not load scenarios (${r.status})`);
  return r.json();
}
export async function saveScenario(payload) {
  const r = await fetch(`${API_BASE_URL}/scenarios`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  });
  if (!r.ok) { let d = {}; try { d = await r.json(); } catch {} throw new Error(d.detail || `Save failed (${r.status})`); }
  return r.json();
}
export async function compareScenarios(ids) {
  const r = await fetch(`${API_BASE_URL}/scenarios/compare`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scenario_ids: ids }),
  });
  if (!r.ok) { let d = {}; try { d = await r.json(); } catch {} throw new Error(d.detail || `Comparison failed (${r.status})`); }
  return r.json();
}
export async function deleteScenario(id) {
  const r = await fetch(`${API_BASE_URL}/scenarios/${encodeURIComponent(id)}`, { method: 'DELETE' });
  if (!r.ok) throw new Error(`Delete failed (${r.status})`);
  return r.json();
}

export async function getDashboardSummary(){const r=await fetch(`${API_BASE_URL}/dashboard/summary`);if(!r.ok)throw new Error(`Dashboard request failed (${r.status})`);return r.json();}
export async function getModelComparison(){const r=await fetch(`${API_BASE_URL}/models/compare`);if(!r.ok){let d={};try{d=await r.json()}catch{}throw new Error(d.detail||`Model comparison failed (${r.status})`)}return r.json();}
export async function explainPrediction(payload){const r=await fetch(`${API_BASE_URL}/explain`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});if(!r.ok){let d={};try{d=await r.json()}catch{}throw new Error(d.detail||`Explainability request failed (${r.status})`)}return r.json();}
export async function getPredictionHistory(){const r=await fetch(`${API_BASE_URL}/history`);if(!r.ok)throw new Error(`History request failed (${r.status})`);return r.json();}
export async function clearPredictionHistory(){const r=await fetch(`${API_BASE_URL}/history`,{method:'DELETE'});if(!r.ok)throw new Error(`Clear history failed (${r.status})`);return r.json();}


export async function getDiseaseTrainingStatus() {
  const response = await fetch(`${API_BASE_URL}/training/status`);
  if (!response.ok) throw new Error(`Training status failed (${response.status})`);
  return response.json();
}
