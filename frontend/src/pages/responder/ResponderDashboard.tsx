import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Activity, Check, CheckCircle2, ChevronRight, Hourglass, Inbox, Loader2, Map as MapIcon, Play, Siren } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import PageLayout from '../../components/layout/PageLayout';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { useCitizenSearch } from '../../components/layout/CitizenLayout';
import { CitizenStyles, Tag, typeIcons, MUTED, FAINT, LINE } from '../../components/citizen/citizenUi';
import { timeAgo, alertTypeColors, alertTypeLabels, priorityColors, priorityLabels, statusColors, statusLabels } from '../../utils/helpers';
import { Alert } from '../../types';
import toast from 'react-hot-toast';

const RED = '#dc2626';
const GREEN = '#16a34a';
const PRIORITY_ORDER = { critical: 0, high: 1, medium: 2, low: 3 };

export default function ResponderDashboard() {
  const { user } = useAuth();
  const { alerts, updateAlertStatus, assignAlert } = useAlerts();
  const query = useCitizenSearch().trim().toLowerCase();
  const navigate = useNavigate();
  const [accepting, setAccepting] = useState<string | null>(null);

  if (!user) return null;

  const theme = themeForRole(user.role);
  const active = alerts.filter(a => a.status !== 'resolved' && a.status !== 'cancelled');
  // Most serious first, then the one waiting the longest
  const pending = alerts
    .filter(a => a.status === 'pending')
    .sort((a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      || new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const mine = active.filter(a => a.responder?.id === user.id && a.status !== 'pending');
  const resolvedCount = alerts.filter(a => a.status === 'resolved').length;

  const matches = (a: Alert) => !query
    || a.title.toLowerCase().includes(query)
    || a.location.address.toLowerCase().includes(query)
    || alertTypeLabels[a.type].toLowerCase().includes(query);

  const handleAccept = async (alert: Alert) => {
    setAccepting(alert.id);
    // One after the other: sent together, "assigned" could overwrite "in progress"
    if (await assignAlert(alert.id, user.id, user)) {
      updateAlertStatus(alert.id, 'in_progress');
      toast.success('Alerte prise en charge');
    }
    setAccepting(null);
  };

  const handleStart = (alert: Alert) => {
    updateAlertStatus(alert.id, 'in_progress');
    toast.success('Intervention démarrée');
  };

  const handleResolve = (alert: Alert) => {
    updateAlertStatus(alert.id, 'resolved');
    toast.success('Alerte résolue');
  };

  const folders = [
    { label: 'Alertes actives', value: active.length, Icon: Siren, color: RED },
    { label: 'En attente', value: pending.length, Icon: Hourglass, color: statusColors.pending },
    { label: 'Mes interventions', value: mine.length, Icon: Activity, color: theme.primary },
    { label: 'Résolues', value: resolvedCount, Icon: CheckCircle2, color: GREEN },
  ];

  const table = (rows: Alert[], empty: string, showStatus: boolean, action: (a: Alert) => React.ReactNode) => {
    const shown = rows.filter(matches);
    if (shown.length === 0) {
      return (
        <div style={{ textAlign: 'center', padding: '30px 20px', color: FAINT, borderTop: `1px solid ${LINE}` }}>
          <Inbox size={30} style={{ marginBottom: 8 }} />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: MUTED }}>
            {query && rows.length > 0 ? 'Aucune alerte ne correspond à votre recherche' : empty}
          </p>
        </div>
      );
    }
    return (
      <div style={{ overflowX: 'auto' }}>
        <table className="cz-table m-cards">
          <thead>
            <tr>
              <th>Alerte</th>
              <th className="cz-hide-sm">Localisation</th>
              <th className="cz-hide-sm">Reçue</th>
              <th className="cz-hide-sm">{showStatus ? 'Statut' : 'Priorité'}</th>
              <th aria-label="Action" />
            </tr>
          </thead>
          <tbody>
            {shown.map(a => {
              const Icon = typeIcons[a.type];
              return (
                <tr key={a.id} onClick={() => navigate('/responder/alerts', { state: { alertId: a.id } })}>
                  <td>
                    <div className="cz-file">
                      <span className="cz-badge" style={{ background: alertTypeColors[a.type] }}><Icon size={14} /></span>
                      <span>{a.title}</span>
                    </div>
                  </td>
                  <td className="cz-hide-sm"><span className="cz-ellipsis">{a.location.address}</span></td>
                  <td className="cz-hide-sm">{timeAgo(a.createdAt)}</td>
                  <td>
                    {showStatus
                      ? <Tag color={statusColors[a.status]}>{statusLabels[a.status]}</Tag>
                      : <Tag color={priorityColors[a.priority]}>{priorityLabels[a.priority]}</Tag>}
                  </td>
                  <td style={{ textAlign: 'right' }} onClick={e => e.stopPropagation()}>{action(a)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <PageLayout>
      <CitizenStyles theme={theme} />
      <style>{`
        .rd-btn { display:inline-flex; align-items:center; justify-content:center; gap:7px; height:36px; padding:0 16px; border:none; border-radius:10px; background:var(--c); color:#fff; font-family:inherit; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; transition: filter .15s ease; }
        .rd-btn:hover:not(:disabled) { filter:brightness(0.92); }
        .rd-btn:disabled { opacity:.6; cursor:not-allowed; }
      `}</style>

      {/* Title */}
      <div className="cz-head">
        <div>
          <div className="cz-title">
            <h1>Bonjour, {user.firstName}</h1>
            <button type="button" className="cz-sq is-fill" onClick={() => navigate('/responder/map')} title="Ouvrir la carte" aria-label="Ouvrir la carte">
              <MapIcon size={18} />
            </button>
          </div>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>
            {pending.length} alerte{pending.length > 1 ? 's' : ''} en attente · {mine.length} intervention{mine.length > 1 ? 's' : ''} en cours
          </div>
        </div>
        <span style={{ fontSize: 13 }}><Tag color={GREEN}>En service</Tag></span>
      </div>

      {/* Figures */}
      <div className="cz-label">EN UN COUP D'ŒIL</div>
      <div className="cz-quick">
        {folders.map(({ label, value, Icon, color }) => (
          <div key={label} className="cz-folder is-static" style={{ '--c': color } as React.CSSProperties}>
            <span className="cz-ico"><Icon size={19} /></span>
            <span className="cz-name">{label}</span>
            <span className="cz-count">{value}</span>
          </div>
        ))}
      </div>

      {/* Own interventions */}
      <div className="cz-label">
        MES INTERVENTIONS
        <button type="button" onClick={() => navigate('/responder/alerts')}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 2, border: 'none', background: 'transparent', color: theme.primary, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, letterSpacing: 0, cursor: 'pointer', padding: 0 }}>
          Tout voir <ChevronRight size={15} />
        </button>
      </div>
      {table(mine, 'Aucune intervention en cours', true, a => (a.status === 'assigned' ? (
        <button type="button" className="rd-btn" style={{ '--c': theme.primary } as React.CSSProperties} disabled={accepting === a.id} onClick={() => handleStart(a)}>
          <Play size={14} /> Démarrer
        </button>
      ) : (
        <button type="button" className="rd-btn" style={{ '--c': GREEN } as React.CSSProperties} onClick={() => handleResolve(a)}>
          <Check size={15} strokeWidth={2.5} /> Résoudre
        </button>
      )))}

      {/* Waiting alerts */}
      <div className="cz-label">À PRENDRE EN CHARGE</div>
      {table(pending, 'Aucune alerte en attente', false, a => (
        <button type="button" className="rd-btn" style={{ '--c': theme.primary } as React.CSSProperties} disabled={accepting !== null} onClick={() => handleAccept(a)}>
          {accepting === a.id ? <Loader2 size={15} className="ca-spin" /> : <Check size={15} strokeWidth={2.5} />} Prendre en charge
        </button>
      ))}
    </PageLayout>
  );
}
