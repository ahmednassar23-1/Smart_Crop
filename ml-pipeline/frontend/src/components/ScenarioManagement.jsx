import React, { useCallback, useEffect, useState } from 'react';
import { compareScenarios, deleteScenario, listScenarios, saveScenario } from '../services/api.js';

const FEATURE_LABELS = [
  ['N', 'Nitrogen (N)'], ['P', 'Phosphorus (P)'], ['K', 'Potassium (K)'],
  ['temperature', 'Temperature'], ['humidity', 'Humidity'], ['ph', 'Soil pH'], ['rainfall', 'Rainfall'],
];

export default function ScenarioManagement({ currentInputs, currentPrediction }) {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState([]);
  const [name, setName] = useState('');
  const [notes, setNotes] = useState('');
  const [comparison, setComparison] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const refresh = useCallback(async () => {
    try { setItems(await listScenarios()); setError(''); }
    catch (e) { setError(e.message); }
  }, []);
  useEffect(() => { refresh(); }, [refresh]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!currentInputs || !currentPrediction) return;
    setBusy(true); setError(''); setMessage('');
    try {
      await saveScenario({ name: name.trim() || `Scenario ${new Date().toLocaleString()}`, notes, inputs: currentInputs, prediction: currentPrediction });
      setName(''); setNotes(''); setMessage('Scenario saved successfully.'); await refresh();
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const toggle = (id) => setSelected(prev => prev.includes(id) ? prev.filter(x => x !== id) : (prev.length < 5 ? [...prev, id] : prev));
  const handleCompare = async () => {
    setBusy(true); setError('');
    try { setComparison(await compareScenarios(selected)); }
    catch (e) { setError(e.message); }
    finally { setBusy(false); }
  };
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this saved scenario?')) return;
    try { await deleteScenario(id); setSelected(s => s.filter(x => x !== id)); setComparison(null); await refresh(); }
    catch (e) { setError(e.message); }
  };

  return <section className="scenario-page">
    <div className="scenario-heading"><div><p className="eyebrow">WORKSPACE / EXPERIMENTS</p><h2>Scenario Management</h2><p>Save crop recommendation runs, revisit their inputs and compare outcomes side by side.</p></div><div className="scenario-count"><strong>{items.length}</strong><span>Saved scenarios</span></div></div>
    {error && <div className="alert-banner alert-error" role="alert">{String(error)}</div>}
    {message && <div className="alert-banner" role="status">{message}</div>}
    <div className="scenario-columns">
      <div className="panel scenario-save">
        <h3>Save current recommendation</h3>
        {currentInputs && currentPrediction ? <>
          <p className="scenario-hint">Latest result: <strong>{currentPrediction.predicted_crop}</strong>. Save an immutable snapshot of its seven input values and prediction.</p>
          <form onSubmit={handleSave}>
            <label>Scenario name<input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Rice — high rainfall" maxLength={100}/></label>
            <label>Notes (optional)<textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Describe the conditions or hypothesis..." maxLength={1000}/></label>
            <button className="primary-button" disabled={busy}>{busy ? 'Saving…' : 'Save scenario'}</button>
          </form>
        </> : <div className="scenario-empty"><strong>No current recommendation</strong><p>Run Crop Recommendation first. Its latest inputs and result will appear here for saving.</p></div>}
      </div>
      <div className="panel scenario-history">
        <div className="scenario-list-head"><div><h3>Scenario history</h3><p>Select 2–5 scenarios to compare.</p></div><button className="secondary-button" onClick={refresh}>Refresh</button></div>
        {items.length === 0 ? <div className="scenario-empty"><strong>Your history is empty</strong><p>Saved scenarios will be listed here.</p></div> : <div className="scenario-list">{items.map(item => <article className="scenario-item" key={item.id}>
          <input aria-label={`Select ${item.name} for comparison`} type="checkbox" checked={selected.includes(item.id)} onChange={() => toggle(item.id)} disabled={!selected.includes(item.id) && selected.length >= 5}/>
          <div className="scenario-item-main"><strong>{item.name}</strong><span>{item.prediction?.predicted_crop || 'No prediction'} · {new Date(item.created_at).toLocaleString()}</span>{item.notes && <small>{item.notes}</small>}</div>
          <button className="text-danger" onClick={() => handleDelete(item.id)} aria-label={`Delete ${item.name}`}>Delete</button>
        </article>)}</div>}
        <button className="primary-button compare-button" disabled={busy || selected.length < 2} onClick={handleCompare}>Compare selected ({selected.length}/5)</button>
      </div>
    </div>
    {comparison && <div className="panel comparison-panel"><h3>Scenario comparison</h3><div className="comparison-scroll"><table><thead><tr><th>Metric</th>{comparison.comparison.map(s => <th key={s.id}>{s.name}</th>)}</tr></thead><tbody>
      <tr><th>Recommended crop</th>{comparison.comparison.map(s => <td key={s.id}><strong>{s.predicted_crop}</strong></td>)}</tr>
      {FEATURE_LABELS.map(([key, label]) => <tr key={key}><th>{label}</th>{comparison.comparison.map(s => <td key={s.id}>{s.inputs[key]}</td>)}</tr>)}
      <tr><th>Top 3 predictions</th>{comparison.comparison.map(s => <td key={s.id}>{(s.top_probabilities || []).map(p => <div key={p.crop}>{p.crop}: {(p.probability * 100).toFixed(1)}%</div>)}</td>)}</tr>
      <tr><th>Saved at</th>{comparison.comparison.map(s => <td key={s.id}>{new Date(s.created_at).toLocaleString()}</td>)}</tr>
    </tbody></table></div></div>}
  </section>;
}
