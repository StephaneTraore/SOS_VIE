import React, { useState } from 'react';
import toast from 'react-hot-toast';
import {
  ClipboardList, Hourglass, Siren, CheckCircle2, MapPin, User, Clock, Map, Play, Check, Inbox, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import { DashboardTopbar, DASH, useDashTheme } from '../../components/layout/DashboardLayout';
import { StatusBadge, PriorityBadge } from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LocationMapModal from '../../components/common/LocationMapModal';
import { getCoords, timeAgo, priorityColors, alertTypeLabels, alertTypeColors } from '../../utils/helpers';
import { Alert, ServiceType } from '../../types';

const BASE = { ...DASH, green: '#16a34a', greenSoft: '#dcfce7', amber: '#d97706' };

/** Wording that differs between the police, hospital and fire agent dashboards. */
export interface AgentDashboardConfig {
  service: Exclude<ServiceType, 'admin'>;
  title: string;
  subtitle: string;
  searchPlaceholder: string;
  /** Plural noun used for the KPI and the empty state, e.g. "Incidents". */
  items: string;
  emptyTitle: string;
  emptyHint: string;
  detailTitle: string;
  tabs: { all: string; active: string; assigned: string; inProgress: string; resolved: string };
  kpis: { toStart: string; inProgress: string; resolved: string };
  startLabel: string;
  startToast: string;
  resolveLabel: string;
  resolveToast: string;
  mapIcon: string;
}

export default function AgentDashboard({ config: cfg }: { config: AgentDashboardConfig }) {
  const { user } = useAuth();
  const { alerts, updateAlertStatus } = useAlerts();
  const C = { ...BASE, ...useDashTheme() };
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState<Alert | null>(null);
  const [notes, setNotes] = useState('');
  const [mapOpen, setMapOpen] = useState(false);

  // Only alerts assigned to this agent
  const allAlerts = alerts.filter(a => a.service === cfg.service && a.responder?.id === user?.id);
  const active = allAlerts.filter(a => a.status !== 'resolved' && a.status !== 'cancelled');
  const q = search.trim().toLowerCase();
  const filtered = (filter === 'all' ? allAlerts
    : filter === 'active' ? active
    : allAlerts.filter(a => a.status === filter))
    .filter(a => !q || a.title.toLowerCase().includes(q) || a.location.address.toLowerCase().includes(q));

  const closeDetail = () => { setSelected(null); setNotes(''); };

  const handleStart = (alert: Alert) => {
    updateAlertStatus(alert.id, 'in_progress');
    toast.success(cfg.startToast);
    closeDetail();
  };

  const handleResolve = (alert: Alert) => {
    updateAlertStatus(alert.id, 'resolved', notes);
    toast.success(cfg.resolveToast);
    closeDetail();
  };

  const tabs = [
    { value: 'all', label: cfg.tabs.all, count: allAlerts.length },
    { value: 'active', label: cfg.tabs.active, count: active.length },
    { value: 'assigned', label: cfg.tabs.assigned, count: allAlerts.filter(a => a.status === 'assigned').length },
    { value: 'in_progress', label: cfg.tabs.inProgress, count: allAlerts.filter(a => a.status === 'in_progress').length },
    { value: 'resolved', label: cfg.tabs.resolved, count: allAlerts.filter(a => a.status === 'resolved').length },
  ];

  const kpis = [
    { icon: ClipboardList, label: cfg.items, value: allAlerts.length, color: C.primary },
    { icon: Hourglass, label: cfg.kpis.toStart, value: allAlerts.filter(a => a.status === 'assigned').length, color: C.amber },
    { icon: Siren, label: cfg.kpis.inProgress, value: allAlerts.filter(a => a.status === 'in_progress').length, color: C.primary },
    { icon: CheckCircle2, label: cfg.kpis.resolved, value: allAlerts.filter(a => a.status === 'resolved').length, color: C.green },
  ];

  const card: React.CSSProperties = { background: '#fff', borderRadius: 20 };

  return (
    <>
      <DashboardTopbar search={search} onSearch={setSearch} placeholder={cfg.searchPlaceholder} />
      <style>{`
        .pd-wrap { height:100%; display:flex; flex-direction:column; gap:14px; min-height:0; }
        .pd-kpis { display:grid; grid-template-columns:repeat(4, 1fr); gap:14px; }
        .pd-chip { display:inline-flex; align-items:center; gap:6px; padding:7px 12px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; white-space:nowrap; flex-shrink:0; transition: background-color .15s ease, color .15s ease; }
        .pd-count { font-size:11px; padding:1px 7px; border-radius:999px; }
        .pd-item { display:flex; align-items:center; gap:14px; padding:14px 18px; cursor:pointer; border-bottom:1px solid #f1f5f9; transition: background-color .12s ease; }
        .pd-item:hover { background:${C.bg}; }
        .pd-meta { display:flex; gap:14px; flex-wrap:wrap; font-size:12px; color:${C.inkFaint}; }
        .pd-meta span { display:inline-flex; align-items:center; gap:4px; }
        .pd-ellipsis { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .pd-btn { display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:12px 22px; border-radius:999px; border:none; font-size:14px; font-weight:600; cursor:pointer; }
        @media (max-width: 1024px) { .pd-wrap { height:auto; } }
        @media (max-width: 640px) {
          .pd-kpis { grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px; }
          .pd-kpis > div { padding:14px !important; gap:10px !important; }
          .pd-item { flex-wrap:wrap; row-gap:10px; }
          .pd-badges { order:3; flex:0 0 100% !important; padding-left:18px; box-sizing:border-box; }
        }
        @media (max-width: 380px) {
          .pd-kpis > div { flex-direction:column !important; align-items:flex-start !important; }
        }
      `}</style>

      <div className="pd-wrap">
        {/* Header */}
        <div style={{ ...card, padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: C.ink, margin: 0 }}>{cfg.title}</h1>
            <div style={{ fontSize: 13, color: C.inkMuted }}>{cfg.subtitle}</div>
          </div>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 999, background: C.greenSoft, color: C.green, fontSize: 12.5, fontWeight: 600 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', background: C.green }} />
            En service — {user?.firstName} {user?.lastName}
          </span>
        </div>

        {/* KPIs */}
        <div className="pd-kpis">
          {kpis.map(({ icon: Icon, label, value, color }) => (
            <div key={label} style={{ ...card, padding: 16, display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}14`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} />
              </div>
              <div>
                <div style={{ fontSize: 24, fontWeight: 700, color: C.ink, lineHeight: 1.1 }}>{value}</div>
                <div style={{ fontSize: 12.5, color: C.inkMuted }}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Incidents */}
        <div style={{ ...card, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '14px 18px', borderBottom: `1px solid ${C.border}` }}>
            {tabs.map(t => {
              const on = filter === t.value;
              return (
                <button key={t.value} className="pd-chip" onClick={() => setFilter(t.value)}
                  style={{ background: on ? C.primary : C.bg, color: on ? '#fff' : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                  {t.label}
                  <span className="pd-count" style={{ background: on ? 'rgba(255,255,255,0.2)' : '#fff', color: on ? '#fff' : C.inkMuted }}>{t.count}</span>
                </button>
              );
            })}
          </div>

          <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            {filtered.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '56px 20px', color: C.inkFaint }}>
                <Inbox size={38} style={{ marginBottom: 12 }} />
                <p style={{ fontSize: 15, fontWeight: 600, color: C.inkMuted, margin: 0 }}>{cfg.emptyTitle}</p>
                <p style={{ fontSize: 13, margin: '4px 0 0' }}>{cfg.emptyHint}</p>
              </div>
            ) : filtered.map(alert => (
              <div key={alert.id} className="pd-item" onClick={() => setSelected(alert)}>
                <span style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: priorityColors[alert.priority], flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span className="pd-ellipsis" style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{alert.title}</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: C.inkMuted, flexShrink: 0 }}>
                      <span style={{ width: 7, height: 7, borderRadius: '50%', background: alertTypeColors[alert.type] }} />
                      {alertTypeLabels[alert.type]}
                    </span>
                  </div>
                  <div className="pd-meta">
                    <span><MapPin size={12} /> {alert.location.address}</span>
                    <span><User size={12} /> {alert.citizen.firstName} {alert.citizen.lastName}</span>
                    <span><Clock size={12} /> {timeAgo(alert.createdAt)}</span>
                  </div>
                </div>
                <div className="pd-badges" style={{ display: 'flex', gap: 6, alignItems: 'center', flexShrink: 0 }}>
                  <PriorityBadge priority={alert.priority} />
                  <StatusBadge status={alert.status} />
                </div>
                <ChevronRight size={18} color={C.inkFaint} style={{ flexShrink: 0 }} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={closeDetail} title={cfg.detailTitle} subtitle={selected ? `Signalé ${timeAgo(selected.createdAt)}` : undefined} size="lg">
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <StatusBadge status={selected.status} />
              <PriorityBadge priority={selected.priority} />
            </div>

            <div>
              <h3 style={{ fontSize: 24, letterSpacing: -0.6, lineHeight: 1.2, fontWeight: 700, color: C.ink, margin: '0 0 8px' }}>{selected.title}</h3>
              <p style={{ fontSize: 14, color: C.inkMuted, lineHeight: 1.7, margin: 0 }}>{selected.description}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              <button type="button" onClick={() => setMapOpen(true)} title="Voir la position sur la carte"
                style={{ display: 'flex', gap: 10, padding: 14, background: C.primarySoft, border: 'none', borderRadius: 14, cursor: 'pointer', textAlign: 'left' }}>
                <MapPin size={17} color={C.primary} style={{ flexShrink: 0, marginTop: 1 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12, color: C.inkMuted, marginBottom: 2 }}>Localisation</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>{selected.location.address}</div>
                  <div style={{ fontSize: 12, color: C.inkMuted }}>{selected.location.city}</div>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5, marginTop: 8, fontSize: 12, fontWeight: 600, color: C.primary }}>
                    <Map size={13} /> {getCoords(selected.location) ? 'Voir sur la carte' : 'Position exacte inconnue'}
                  </div>
                </div>
              </button>
              <div style={{ display: 'flex', gap: 10, padding: 14, background: C.bg, borderRadius: 14 }}>
                <User size={17} color={C.primary} style={{ flexShrink: 0, marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: 12, color: C.inkMuted, marginBottom: 2 }}>Déclarant</div>
                  <div style={{ fontSize: 13.5, fontWeight: 600, color: C.ink }}>{selected.citizen.firstName} {selected.citizen.lastName}</div>
                  <div style={{ fontSize: 12, color: C.inkMuted }}>{selected.citizen.phone}</div>
                </div>
              </div>
            </div>

            {selected.status === 'in_progress' && (
              <div>
                <label style={{ fontSize: 12.5, fontWeight: 600, color: C.inkMuted, display: 'block', marginBottom: 6 }}>Rapport d'intervention (optionnel)</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Décrivez les actions effectuées…" rows={3}
                  style={{ width: '100%', boxSizing: 'border-box', padding: '12px 16px', border: `1.5px solid ${C.border}`, borderRadius: 14, fontSize: 13.5, outline: 'none', resize: 'vertical', fontFamily: 'inherit' }} />
              </div>
            )}

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {selected.status === 'assigned' && (
                <button className="pd-btn" onClick={() => handleStart(selected)} style={{ flex: 1, minWidth: 180, background: C.primary, color: '#fff' }}>
                  <Play size={16} /> {cfg.startLabel}
                </button>
              )}
              {selected.status === 'in_progress' && (
                <button className="pd-btn" onClick={() => handleResolve(selected)} style={{ flex: 1, minWidth: 180, background: C.green, color: '#fff' }}>
                  <Check size={16} strokeWidth={2.5} /> {cfg.resolveLabel}
                </button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {selected && (
        <LocationMapModal
          isOpen={mapOpen}
          onClose={() => setMapOpen(false)}
          location={selected.location}
          citizenName={`${selected.citizen.firstName} ${selected.citizen.lastName}`}
          citizenPhone={selected.citizen.phone}
          accentColor={C.primary}
          accentIcon={cfg.mapIcon}
          title={`Localisation — ${selected.title}`}
        />
      )}
    </>
  );
}
