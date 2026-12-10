import React from 'react';
import { Icon } from './Icons.jsx';

/**
 * Top Research Workbench Header showing current module metadata,
 * live backend readiness, and print/export support for paper figures.
 */
export default function Header({ healthStatus, onRetryHealth, activeMeta }) {
  const renderStatusBadge = () => {
    switch (healthStatus) {
      case 'healthy':
        return (
          <span className="status-badge status-healthy" title="FastAPI backend is online and models are ready">
            <span className="status-dot" />
            API Online · Models Ready
          </span>
        );
      case 'unavailable':
        return (
          <button
            type="button"
            className="status-badge status-error"
            onClick={onRetryHealth}
            title="Backend is unreachable. Click to retry."
          >
            <span className="status-dot" />
            API Offline (Retry)
          </button>
        );
      case 'checking':
      default:
        return (
          <span className="status-badge status-checking" title="Checking backend health...">
            <span className="status-dot" />
            Checking API...
          </span>
        );
    }
  };

  return (
    <header className="app-header">
      <div className="header-brand">
        <div className="brand-badge">{activeMeta?.section || 'RESEARCH WORKSPACE'}</div>
        <h1 className="brand-title">{activeMeta?.title || 'SmartCrop AI'}</h1>
        <p className="brand-subtitle">
          {activeMeta?.subtitle || 'Crop Recommendation & Plant Leaf Pathology Platform'}
        </p>
      </div>
      <div className="header-meta">
        {renderStatusBadge()}
        <button
          type="button"
          className="btn-print no-print"
          onClick={() => window.print()}
          title="Print or save current view as PDF for thesis/paper figures"
        >
          <Icon name="printer" size={15} />
          <span>Export PDF</span>
        </button>
      </div>
    </header>
  );
}
