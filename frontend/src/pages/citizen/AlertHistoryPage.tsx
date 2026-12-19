import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Siren, MapPin, ListChecks, Hourglass, Activity, CheckCircle2, ChevronRight, Inbox, Clock, RefreshCw, UserCheck, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import PageLayout from '../../components/layout/PageLayout';
import Modal from '../../components/common/Modal';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { useCitizenSearch } from '../../components/layout/CitizenLayout';
import { CitizenStyles, Tag, typeIcons, INK, MUTED, FAINT, LINE } from '../../components/citizen/citizenUi';
import {
  timeAgo, formatDate, statusColors, statusLabels, priorityColors, priorityLabels, alertTypeLabels, alertTypeColors,
} from '../../utils/helpers';
import { Alert, AlertStatus } from '../../types';

type Filter = 'all' | 'pending' | 'active' | 'resolved';

const matches = (f: Filter, s: AlertStatus) =>
  f === 'all' || (f === 'active' ? s === 'assigned' || s === 'in_progress' : s === f);

export default function AlertHistoryPage() {
  const { user } = useAuth();
  const { getMyAlerts } = useAlerts();
  const query = useCitizenSearch().trim().toLowerCase();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');
  const [selected, setSelected] = useState<Alert | null>(null);

  if (!user) return null;

  const theme = themeForRole(user.role);
  const all = [...getMyAlerts(user.id)].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const searched = all.filter(a => !query
    || a.title.toLowerCase().includes(query)
    || a.location.address.toLowerCase().includes(query)
    || alertTypeLabels[a.type].toLowerCase().includes(query));
  const rows = searched.filter(a => matches(filter, a.status));

  const folders: { key: Filter; label: string; Icon: React.ElementType; color: string }[] = [
    { key: 'all', label: 'Toutes', Icon: ListChecks, color: theme.primary },
    { key: 'pending', label: 'En attente', Icon: Hourglass, color: statusColors.pending },
    { key: 'active', label: 'En cours', Icon: Activity, color: statusColors.in_progress },
    { key: 'resolved', label: 'Résolues', Icon: CheckCircle2, color: statusColors.resolved },
  ];

  return (
    <PageLayout>
      <CitizenStyles theme={theme} />

      {/* Title */}
      <div className="cz-head">
        <div>
          <div className="cz-title">
            <h1>Historique des alertes</h1>
            <button type="button" className="cz-sos" onClick={() => navigate('/citizen/alert')} title="Lancer une alerte" aria-label="SOS, lancer une alerte">
              <Siren size={20} /> SOS
            </button>
          </div>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>
            {all.length} alerte{all.length > 1 ? 's' : ''} au total
          </div>
        </div>
        <button type="button" className="cz-sq is-line" onClick={() => navigate('/citizen/nearby')} title="Secours à proximité" aria-label="Secours à proximité">
          <MapPin size={17} />
        </button>
      </div>

      {/* Status folders */}
      <div className="cz-label">
        FILTRER PAR STATUT
        {filter !== 'all' && (
          <button type="button" onClick={() => setFilter('all')}
            style={{ border: 'none', background: 'transparent', color: theme.primary, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, letterSpacing: 0, cursor: 'pointer', padding: 0 }}>
            Réinitialiser
          </button>
        )}
      </div>
      <div className="cz-quick">
        {folders.map(({ key, label, Icon, color }) => {
          const count = searched.filter(a => matches(key, a.status)).length;
          const on = filter === key;
          return (
            <button key={key} type="button" aria-pressed={on}
              className={`cz-folder${on ? '' : ' is-dim'}`} style={{ '--c': color } as React.CSSProperties}
              onClick={() => setFilter(key)}>
              <span className="cz-ico"><Icon size={19} /></span>
              <span className="cz-name">{label}</span>
              <span className="cz-count">{count}</span>
            </button>
          );
        })}
      </div>

      {/* Table */}
      <div className="cz-label">MES ALERTES</div>
      {rows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: FAINT, borderTop: `1px solid ${LINE}` }}>
          <Inbox size={34} style={{ marginBottom: 10 }} />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: MUTED }}>Aucune alerte trouvée</p>
          <p style={{ margin: '4px 0 0', fontSize: 13 }}>
            {query ? 'Aucune alerte ne correspond à votre recherche' : "Vous n'avez pas encore d'alerte dans cette catégorie"}
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="cz-table m-cards">
            <thead>
              <tr>
                <th>Alerte</th>
                <th className="cz-hide-sm">Localisation</th>
                <th className="cz-hide-sm">Secouriste</th>
                <th>Date</th>
                <th className="cz-hide-sm">Priorité</th>
                <th>Statut</th>
                <th aria-label="Ouvrir" />
              </tr>
            </thead>
            <tbody>
              {rows.map(alert => {
                const Icon = typeIcons[alert.type];
                return (
                  <tr key={alert.id} onClick={() => setSelected(alert)}>
                    <td>
                      <div className="cz-file">
                        <span className="cz-badge" style={{ background: alertTypeColors[alert.type] }}><Icon size={14} /></span>
                        <span>{alert.title}</span>
                      </div>
                    </td>
                    <td className="cz-hide-sm"><span className="cz-ellipsis">{alert.location.address}</span></td>
                    <td className="cz-hide-sm">{alert.responder ? `${alert.responder.firstName} ${alert.responder.lastName}` : '—'}</td>
                    <td>{timeAgo(alert.createdAt)}</td>
                    <td className="cz-hide-sm"><Tag color={priorityColors[alert.priority]}>{priorityLabels[alert.priority]}</Tag></td>
                    <td><Tag color={statusColors[alert.status]}>{statusLabels[alert.status]}</Tag></td>
                    <td style={{ textAlign: 'right', color: FAINT }}><ChevronRight size={16} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Détails de l'alerte" size="md">
        {selected && (() => {
          const Icon = typeIcons[selected.type];
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span style={{ width: 44, height: 44, borderRadius: 12, background: alertTypeColors[selected.type], color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Icon size={20} />
                </span>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ fontSize: 24, letterSpacing: -0.6, lineHeight: 1.2, fontWeight: 700, color: INK, margin: 0 }}>{selected.title}</h3>
                  <div style={{ display: 'flex', gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12.5, color: MUTED }}>{alertTypeLabels[selected.type]}</span>
                    <Tag color={statusColors[selected.status]}>{statusLabels[selected.status]}</Tag>
                    <Tag color={priorityColors[selected.priority]}>{priorityLabels[selected.priority]}</Tag>
                  </div>
                </div>
              </div>

              {selected.description && (
                <p style={{ fontSize: 14, color: MUTED, lineHeight: 1.65, margin: 0 }}>{selected.description}</p>
              )}

              <div>
                {([
                  [MapPin, 'Localisation', `${selected.location.address}, ${selected.location.city}`],
                  [Clock, 'Créée', formatDate(selected.createdAt)],
                  [RefreshCw, 'Mise à jour', formatDate(selected.updatedAt)],
                ] as [React.ElementType, string, string][]).map(([RowIcon, label, value]) => (
                  <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderTop: `1px solid ${LINE}`, fontSize: 13 }}>
                    <RowIcon size={15} color={FAINT} style={{ flexShrink: 0 }} />
                    <span style={{ color: MUTED }}>{label}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 600, color: INK, textAlign: 'right', maxWidth: '60%' }}>{value}</span>
                  </div>
                ))}
              </div>

              {selected.responder && (
                <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, padding: '14px 16px', borderRadius: 14, background: theme.primarySoft }}>
                  <span style={{ width: 38, height: 38, borderRadius: '50%', background: theme.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <UserCheck size={18} />
                  </span>
                  <div style={{ flex: '1 1 160px', minWidth: 0 }}>
                    <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: 1, color: theme.primary }}>SECOURISTE ASSIGNÉ</div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: INK }}>{selected.responder.firstName} {selected.responder.lastName}</div>
                  </div>
                  {selected.responder.phone && (
                    <a href={`tel:${selected.responder.phone}`} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: theme.primary, textDecoration: 'none' }}>
                      <Phone size={15} /> {selected.responder.phone}
                    </a>
                  )}
                </div>
              )}
            </div>
          );
        })()}
      </Modal>
    </PageLayout>
  );
}
