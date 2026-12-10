import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header.jsx';
import CropForm from './components/CropForm.jsx';
import ResultCard from './components/ResultCard.jsx';
import DiseaseDetection from './components/DiseaseDetection.jsx';
import ScenarioManagement from './components/ScenarioManagement.jsx';
import AnalyticsDashboard from './components/AnalyticsDashboard.jsx';
import ModelComparison from './components/ModelComparison.jsx';
import PredictionHistory from './components/PredictionHistory.jsx';
import TrainingLab from './components/TrainingLab.jsx';
import Explainability from './components/Explainability.jsx';
import { Icon } from './components/Icons.jsx';
import AmbientField from './components/AmbientField.jsx';
import { checkHealth, predictCrop } from './services/api.js';
import './App.css';

const NAV_GROUPS = [
  {
    group: 'Overview & Inference',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: 'dashboard', section: 'SYSTEM OVERVIEW', title: 'Research Dashboard', subtitle: 'Dataset profile, class distribution, and live telemetry across 22 crops.' },
      { id: 'recommendation', label: 'Crop Recommendation', icon: 'sprout', section: 'MODULE 01 · TABULAR ML', title: 'Crop Recommendation & XAI', subtitle: 'Gaussian Naive Bayes inference across 7 soil & climate features with log-likelihood explainability.' },
      { id: 'disease', label: 'Disease Detection', icon: 'scan', section: 'MODULE 02 · VISION DL', title: 'Plant Leaf Disease Detection', subtitle: 'EfficientNet-B0 image classification paired with structured agronomy knowledge cards.' },
    ],
  },
  {
    group: 'Evaluation & Experiments',
    items: [
      { id: 'models', label: 'Model Comparison', icon: 'chart', section: 'BENCHMARKING · 5 CLASSIFIERS', title: 'Classifier Benchmark & Confusion Matrix', subtitle: 'Stratified 80/20 holdout evaluation and 5-fold cross-validation across five ML families.' },
      { id: 'training', label: 'Training Lab', icon: 'flask', section: 'DEEP LEARNING · EXPERIMENTS', title: 'Training & Experiment Lab', subtitle: 'Dataset coverage audit, learning curves, and per-class test metrics for PlantExpertVQA.' },
    ],
  },
  {
    group: 'Experiment Records',
    items: [
      { id: 'scenarios', label: 'Scenario Lab', icon: 'layers', section: 'DECISION SUPPORT', title: 'Scenario Management', subtitle: 'Save immutable soil-climate snapshots and compare candidate crops side by side.' },
      { id: 'history', label: 'Prediction History', icon: 'history', section: 'AUDIT LOG', title: 'Prediction History', subtitle: 'Persistent SQLite log of executed crop recommendation runs.' },
    ],
  },
];

const ALL_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

export default function App() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [healthStatus, setHealthStatus] = useState('checking');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [result, setResult] = useState(null);
  const [lastInputs, setLastInputs] = useState(null);

  const verifyBackendHealth = useCallback(async () => {
    setHealthStatus('checking');
    try {
      const data = await checkHealth();
      setHealthStatus(data?.model_loaded ? 'healthy' : 'unavailable');
    } catch {
      setHealthStatus('unavailable');
    }
  }, []);

  useEffect(() => {
    verifyBackendHealth();
  }, [verifyBackendHealth]);

  const handleFormSubmit = async (payload) => {
    setLoading(true);
    setApiError(null);
    setResult(null);
    setLastInputs(payload);
    try {
      setResult(await predictCrop(payload));
      if (healthStatus !== 'healthy') setHealthStatus('healthy');
    } catch (err) {
      setApiError(err.message || 'Unexpected API error.');
    } finally {
      setLoading(false);
    }
  };

  const activeMeta = ALL_NAV_ITEMS.find((item) => item.id === activeModule) || ALL_NAV_ITEMS[0];

  return (
    <div className="app-shell">
      <AmbientField />
      <aside className="app-sidebar no-print" aria-label="Primary navigation">
        <div className="sidebar-brand">
          <div className="sidebar-logo">
            <Icon name="leaf" size={20} />
          </div>
          <div>
            <strong>SmartCrop <span>AI</span></strong>
            <small>Graduation Research Lab</small>
          </div>
        </div>

        <div className="sidebar-nav-groups">
          {NAV_GROUPS.map((section) => (
            <div className="sidebar-group" key={section.group}>
              <div className="sidebar-group-label">{section.group}</div>
              <nav className="sidebar-nav">
                {section.items.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`sidebar-link ${activeModule === item.id ? 'active' : ''}`}
                    onClick={() => setActiveModule(item.id)}
                  >
                    <Icon name={item.icon} size={17} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          ))}
        </div>

        <div className="sidebar-footer">
          <div className="sidebar-spec-card">
            <span className="spec-kicker">DEPLOYED PIPELINES</span>
            <div className="spec-row">
              <span>Tabular</span>
              <b>GaussianNB · 22 crops</b>
            </div>
            <div className="spec-row">
              <span>Vision</span>
              <b>EfficientNet-B0 · 52 cls</b>
            </div>
          </div>
          <div className="sidebar-version">
            <span className={`version-dot ${healthStatus === 'healthy' ? 'online' : ''}`} />
            <span>FastAPI + PyTorch + React</span>
          </div>
        </div>
      </aside>

      <div className="app-workspace">
        <Header
          healthStatus={healthStatus}
          onRetryHealth={verifyBackendHealth}
          activeMeta={activeMeta}
        />

        <main className="main-content">
          {activeModule === 'recommendation' ? (
            <>
              {apiError && (
                <div className="alert-banner alert-error" role="alert">
                  <div className="alert-content">
                    <strong>Prediction Request Failed:</strong> {apiError}
                  </div>
                  <button
                    type="button"
                    className="alert-dismiss"
                    onClick={() => setApiError(null)}
                    aria-label="Dismiss error"
                  >
                    &times;
                  </button>
                </div>
              )}
              <div className="dashboard-grid">
                <div className="panel panel-form">
                  <CropForm
                    onSubmit={handleFormSubmit}
                    loading={loading}
                    disabled={healthStatus === 'unavailable'}
                  />
                </div>
                <div className="panel panel-results">
                  {loading && (
                    <div className="state-placeholder loading-state">
                      <div className="spinner" />
                      <p className="state-title">Executing Inference...</p>
                      <p className="state-desc">
                        Evaluating GaussianNB posterior likelihood across 22 crop classes
                      </p>
                    </div>
                  )}
                  {!loading && !result && (
                    <div className="state-placeholder empty-state">
                      <div className="empty-icon-wrap">
                        <Icon name="sprout" size={28} />
                      </div>
                      <p className="state-title">Awaiting Field Measurements</p>
                      <p className="state-desc">
                        Enter soil nutrients and climate parameters, or select a sample profile to inspect crop probabilities and feature explanations.
                      </p>
                    </div>
                  )}
                  {!loading && result && (
                    <>
                      <ResultCard result={result} />
                      <Explainability inputs={lastInputs} prediction={result} />
                    </>
                  )}
                </div>
              </div>
            </>
          ) : activeModule === 'disease' ? (
            <DiseaseDetection />
          ) : activeModule === 'scenarios' ? (
            <ScenarioManagement currentInputs={lastInputs} currentPrediction={result} />
          ) : activeModule === 'models' ? (
            <ModelComparison />
          ) : activeModule === 'history' ? (
            <PredictionHistory />
          ) : activeModule === 'training' ? (
            <TrainingLab />
          ) : (
            <AnalyticsDashboard onNavigate={setActiveModule} />
          )}
        </main>

        <footer className="app-footer">
          <p>
            SmartCrop AI Graduation Project &bull; Soil-Climate Crop Recommendation &amp; Leaf Pathology Classification &bull; FastAPI + PyTorch + Scikit-Learn
          </p>
        </footer>
      </div>
    </div>
  );
}
