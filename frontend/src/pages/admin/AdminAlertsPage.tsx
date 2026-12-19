import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Eye, Check, SearchX, MapPin, User, UserCheck, Clock, ArrowDownUp } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';
import { DashboardTopbar, DASH } from '../../components/layout/DashboardLayout';
import { StatusBadge, PriorityBadge, TypeBadge } from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { timeAgo, statusLabels, statusColors, priorityLabels, priorityColors, alertTypeLabels, alertTypeColors } from '../../utils/helpers';
import { Alert, AlertType, AlertStatus, ServiceType } from '../../types';

const C = { ...DASH, green: '#16a34a', greenSoft: '#dcfce7' };

const serviceLabels: Record<string, string> = { police: 'Police', hospital: 'Hôpital', fire: 'Pompiers', admin: 'Admin' };
const serviceColors: Record<string, string> = { police: '#1e40af', hospital: '#047857', fire: '#b91c1c', admin: '#475569' };

const statusOptions: AlertStatus[] = ['pending', 'assigned', 'in_progress', 'resolved', 'cancelled'];
const typeOptions: AlertType[] = ['medical', 'fire', 'accident', 'violence', 'flood', 'other'];
const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 };

export default function AdminAlertsPage() {
  const { alerts, updateAlertStatus } = useAlerts();
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | AlertStatus>('all');
  const [filterType, setFilterType] = useState('all');
  const [filterService, setFilterService] = useState('all');
  const [selected, setSelected] = useState<Alert | null>(null);
  const [sortBy, setSortBy] = useState<'date' | 'priority'>('date');

  const q = search.trim().toLowerCase();
  const base = alerts
    .filter(a => filterType === 'all' || a.type === filterType)
    .filter(a => filterService === 'all' || a.service === filterService)
    .filter(a => !q || a.title.toLowerCase().includes(q) || a.description.toLowerCase().includes(q) || a.location.address.toLowerCase().includes(q));

  const filtered = base
    .filter(a => filterStatus === 'all' || a.status === filterStatus)
    .sort((a, b) => sortBy === 'priority'
      ? priorityOrder[a.priority] - priorityOrder[b.priority]
      : new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const countFor = (s: 'all' | AlertStatus) => (s === 'all' ? base.length : base.filter(a => a.status === s).length);

  const resolve = (alert: Alert) => {
    updateAlertStatus(alert.id, 'resolved');
    toast.success('Alerte résolue.');
  };

  return (
    <>
      <DashboardTopbar search={search} onSearch={setSearch}
      placeholder="Rechercher une alerte…"
      />
      <style>{`
        .aa-wrap { height:100%; display:flex; flex-direction:column; gap:14px; min-height:0; }
        .aa-card { background:#fff; border-radius:20px; }
        .aa-chip { display:inline-flex; align-items:center; gap:6px; padding:7px 12px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; white-space:nowrap; transition: background-color .15s ease, color .15s ease; }
        .aa-count { font-size:11px; padding:1px 7px; border-radius:999px; }
        .aa-select { padding:8px 32px 8px 14px; border-radius:999px; border:1px solid ${C.border}; background:#fff; font-size:12.5px; color:${C.ink}; cursor:pointer; outline:none; appearance:none;
          background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2364748b' stroke-width='1.5' fill='none'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 13px center; }
        .aa-select:focus { border-color:${C.primary}; }

        .aa-table { width:100%; border-collapse:separate; border-spacing:0; }
        .aa-table th { position:sticky; top:0; z-index:1; background:#fff; padding:14px 16px; text-align:left; font-size:11.5px; font-weight:600; color:${C.inkFaint}; white-space:nowrap; border-bottom:1px solid ${C.border}; }
        .aa-table td { padding:12px 16px; font-size:13px; color:${C.ink}; border-bottom:1px solid ${C.border}; vertical-align:middle; }
        .aa-tag { display:inline-flex; align-items:center; gap:7px; font-size:12.5px; font-weight:600; white-space:nowrap; }
        .aa-tag i { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
        .aa-table tbody tr { cursor:pointer; transition: background-color .12s ease; }
        .aa-table tbody tr:hover { background:${C.bg}; }
        .aa-ellipsis { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .aa-icon-btn { width:32px; height:32px; border-radius:10px; border:none; background:transparent; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition: background-color .15s ease; }
        .aa-icon-btn.is-view { color:${C.primary}; }
        .aa-icon-btn.is-view:hover { background:${C.primarySoft}; }
        .aa-icon-btn.is-ok { color:${C.green}; }
        .aa-icon-btn.is-ok:hover { background:${C.greenSoft}; }

        @media (max-width: 1024px) {
          .aa-wrap { height:auto; }
          .aa-scroll { max-height:none !important; }
        }
        @media (max-width: 640px) {
          .aa-select { flex:1 0 100%; }
        }
      `}</style>

      <div className="aa-wrap">
        {/* Header + filters */}
        <div className="aa-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: C.ink, margin: 0 }}>Alertes</h1>
              <div style={{ fontSize: 13, color: C.inkMuted }}>{filtered.length} résultat{filtered.length > 1 ? 's' : ''}</div>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <select className="aa-select" value={filterType} onChange={e => setFilterType(e.target.value)} aria-label="Filtrer par type">
                <option value="all">Tous les types</option>
                {typeOptions.map(t => <option key={t} value={t}>{alertTypeLabels[t]}</option>)}
              </select>
              <select className="aa-select" value={filterService} onChange={e => setFilterService(e.target.value)} aria-label="Filtrer par service">
                <option value="all">Tous les services</option>
                {(['police', 'hospital', 'fire', 'admin'] as ServiceType[]).map(s => <option key={s} value={s}>{serviceLabels[s]}</option>)}
              </select>
              <div style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 999, background: C.bg }}>
                {([['date', 'Date'], ['priority', 'Priorité']] as const).map(([v, l]) => (
                  <button key={v} className="aa-chip" onClick={() => setSortBy(v)}
                    style={{ padding: '6px 12px', background: sortBy === v ? '#fff' : 'transparent', color: sortBy === v ? C.primary : C.inkMuted, fontWeight: sortBy === v ? 600 : 500 }}>
                    {sortBy === v && <ArrowDownUp size={13} />}{l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Status tabs */}
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
            {(['all', ...statusOptions] as const).map(s => {
              const on = filterStatus === s;
              return (
                <button key={s} className="aa-chip" onClick={() => setFilterStatus(s)}
                  style={{ background: on ? C.primary : C.bg, color: on ? '#fff' : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                  {s === 'all' ? 'Toutes' : statusLabels[s]}
                  <span className="aa-count" style={{ background: on ? 'rgba(255,255,255,0.2)' : '#fff', color: on ? '#fff' : C.inkMuted }}>{countFor(s)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="aa-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div className="aa-scroll" style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            <table className="aa-table m-cards">
              <thead>
                <tr>
                  {['Alerte', 'Type', 'Service', 'Localisation', 'Citoyen', 'Priorité', 'Statut', 'Date', ''].map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {filtered.map(alert => (
                  <tr key={alert.id} onClick={() => setSelected(alert)}>
                    <td style={{ maxWidth: 240 }}>
                      <div className="aa-ellipsis" style={{ fontWeight: 600 }}>{alert.title}</div>
                      <div className="aa-ellipsis" style={{ fontSize: 12, color: C.inkFaint }}>{alert.description}</div>
                    </td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
                        <span style={{ width: 8, height: 8, borderRadius: '50%', background: alertTypeColors[alert.type] }} />
                        {alertTypeLabels[alert.type]}
                      </span>
                    </td>
                    <td style={{ whiteSpace: 'nowrap', color: serviceColors[alert.service], fontWeight: 600, fontSize: 12.5 }}>{serviceLabels[alert.service]}</td>
                    <td style={{ maxWidth: 180, color: C.inkMuted }}><div className="aa-ellipsis">{alert.location.address}</div></td>
                    <td style={{ whiteSpace: 'nowrap', color: C.inkMuted }}>{alert.citizen.firstName} {alert.citizen.lastName}</td>
                    <td><span className="aa-tag" style={{ color: priorityColors[alert.priority] }}><i style={{ background: priorityColors[alert.priority] }} />{priorityLabels[alert.priority]}</span></td>
                    <td><span className="aa-tag" style={{ color: statusColors[alert.status] }}><i style={{ background: statusColors[alert.status] }} />{statusLabels[alert.status]}</span></td>
                    <td style={{ whiteSpace: 'nowrap', fontSize: 12, color: C.inkFaint }}>{timeAgo(alert.createdAt)}</td>
                    <td onClick={e => e.stopPropagation()}>
                      <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                        <button className="aa-icon-btn is-view" title="Voir le détail" aria-label="Voir le détail" onClick={() => setSelected(alert)}>
                          <Eye size={15} />
                        </button>
                        {alert.status !== 'resolved' && (
                          <button className="aa-icon-btn is-ok" title="Marquer comme résolue" aria-label="Marquer comme résolue" onClick={() => resolve(alert)}>
                            <Check size={15} strokeWidth={2.5} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: C.inkFaint }}>
                <SearchX size={36} style={{ marginBottom: 12 }} />
                <p style={{ margin: 0, fontSize: 14 }}>Aucune alerte ne correspond aux filtres sélectionnés</p>
              </div>
            )}
          </div>
        </div>
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Détails de l'alerte" size="lg">
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
              <TypeBadge type={selected.type} />
              <StatusBadge status={selected.status} />
              <PriorityBadge priority={selected.priority} />
              <span className="badge" style={{ background: C.bg, color: serviceColors[selected.service] }}>{serviceLabels[selected.service]}</span>
            </div>

            <div>
              <h3 style={{ fontSize: 24, letterSpacing: -0.6, lineHeight: 1.2, fontWeight: 700, color: C.ink, margin: '0 0 8px' }}>{selected.title}</h3>
              <p style={{ fontSize: 14, color: C.inkMuted, lineHeight: 1.7, margin: 0 }}>{selected.description}</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 10 }}>
              {([
                [MapPin, 'Localisation', `${selected.location.address}, ${selected.location.city}`],
                [User, 'Citoyen', `${selected.citizen.firstName} ${selected.citizen.lastName} — ${selected.citizen.phone}`],
                [UserCheck, 'Secouriste', selected.responder ? `${selected.responder.firstName} ${selected.responder.lastName}` : 'Non assigné'],
                [Clock, 'Créée', timeAgo(selected.createdAt)],
              ] as [React.ElementType, string, string][]).map(([Icon, k, v]) => (
                <div key={k} style={{ display: 'flex', gap: 10, padding: 12, background: C.bg, borderRadius: 12 }}>
                  <Icon size={16} color={C.primary} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 12, color: C.inkMuted, marginBottom: 2 }}>{k}</div>
                    <div style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>{v}</div>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {selected.status !== 'resolved' && (
                <button onClick={() => { resolve(selected); setSelected(null); }}
                  style={{ flex: 1, minWidth: 180, padding: 12, background: C.green, border: 'none', borderRadius: 999, color: '#fff', fontSize: 14, fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <Check size={16} strokeWidth={2.5} /> Marquer comme résolue
                </button>
              )}
              <button onClick={() => setSelected(null)}
                style={{ padding: '12px 22px', background: '#fff', border: `1px solid ${C.border}`, borderRadius: 999, color: C.ink, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                Fermer
              </button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
