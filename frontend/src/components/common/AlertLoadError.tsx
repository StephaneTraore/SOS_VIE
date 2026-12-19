import React from 'react';
import { RefreshCw, TriangleAlert } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';

/** Shown when the alerts could not be loaded, so an empty list is never mistaken for "no alerts". */
export default function AlertLoadError() {
  const { alerts, loadError, isLoading, refreshAlerts } = useAlerts();
  if (!loadError) return null;

  return (
    <div role="alert" className="ale-box">
      <style>{`
        .ale-box { display:flex; flex-wrap:wrap; align-items:center; gap:10px 12px; flex-shrink:0; padding:12px 16px; border:1px solid #fecaca; border-radius:14px; background:#fef2f2; color:#991b1b; font-size:13px; line-height:1.45; }
        .ale-text { flex:1 1 200px; min-width:0; }
        .ale-text strong { display:block; font-size:13.5px; }
        .ale-btn { display:inline-flex; align-items:center; gap:7px; min-height:38px; padding:0 16px; border:none; border-radius:999px; background:#b91c1c; color:#fff; font-family:inherit; font-size:13px; font-weight:600; cursor:pointer; }
        .ale-btn:hover:not(:disabled) { background:#991b1b; }
        .ale-btn:disabled { opacity:.6; cursor:wait; }
      `}</style>
      <TriangleAlert size={20} style={{ flexShrink: 0 }} />
      <div className="ale-text">
        <strong>{alerts.length > 0 ? 'Les alertes ne sont peut-être pas à jour' : "Les alertes n'ont pas pu être chargées"}</strong>
        {loadError}
      </div>
      <button type="button" className="ale-btn" onClick={() => refreshAlerts()} disabled={isLoading}>
        <RefreshCw size={14} /> {isLoading ? 'Chargement…' : 'Réessayer'}
      </button>
    </div>
  );
}
