import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Siren, ChevronRight, History, Inbox, MapPin } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import { useBroadcasts } from '../../context/BroadcastContext';
import PageLayout from '../../components/layout/PageLayout';
import BroadcastFeed from '../../components/citizen/BroadcastFeed';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { useCitizenSearch } from '../../components/layout/CitizenLayout';
import { timeAgo, statusColors, statusLabels, alertTypeLabels, alertTypeColors } from '../../utils/helpers';
import { AlertType } from '../../types';
import { CitizenStyles, typeIcons, MUTED, FAINT, LINE } from '../../components/citizen/citizenUi';

const quickActions: { type: AlertType; label: string; hint: string }[] = [
  { type: 'medical', label: 'Urgence médicale', hint: 'Hôpitaux et cliniques' },
  { type: 'fire', label: 'Incendie', hint: 'Sapeurs-pompiers' },
  { type: 'accident', label: 'Accident', hint: 'Police et secours' },
  { type: 'violence', label: 'Violence', hint: 'Police nationale' },
];

const NEARBY_TYPES: AlertType[] = ['medical', 'fire', 'accident', 'violence', 'flood'];
const alertPath = (type: AlertType) =>
  NEARBY_TYPES.includes(type) ? `/citizen/nearby?type=${type}` : `/citizen/alert?type=${type}`;

export default function CitizenDashboard() {
  const { user } = useAuth();
  const { getMyAlerts } = useAlerts();
  const { broadcasts } = useBroadcasts();
  const query = useCitizenSearch().trim().toLowerCase();
  const navigate = useNavigate();

  if (!user) return null;

  const theme = themeForRole(user.role);
  const myAlerts = [...getMyAlerts(user.id)].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const activeCount = myAlerts.filter(a => a.status !== 'resolved' && a.status !== 'cancelled').length;
  const resolvedCount = myAlerts.filter(a => a.status === 'resolved').length;
  const rows = myAlerts.filter(a => !query
    || a.title.toLowerCase().includes(query)
    || a.location.address.toLowerCase().includes(query)
    || alertTypeLabels[a.type].toLowerCase().includes(query));

  return (
    <PageLayout>
      <CitizenStyles theme={theme} />

      {/* Title */}
      <div className="cz-head">
        <div>
          <div className="cz-title">
            <button type="button" className="cz-sos" onClick={() => navigate('/citizen/alert')} title="Lancer une alerte" aria-label="SOS, lancer une alerte">
              <Siren size={20} /> SOS
            </button>
          </div>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>
            {myAlerts.length} alerte{myAlerts.length > 1 ? 's' : ''} · {activeCount} en cours · {resolvedCount} résolue{resolvedCount > 1 ? 's' : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button type="button" className="cz-sq is-line" onClick={() => navigate('/citizen/history')} title="Historique" aria-label="Historique">
            <History size={17} />
          </button>
          <button type="button" className="cz-sq is-line" onClick={() => navigate('/citizen/nearby')} title="Secours à proximité" aria-label="Secours à proximité">
            <MapPin size={17} />
          </button>
        </div>
      </div>

      {/* Quick access */}
      <div className="cz-label">
        ACCÈS RAPIDE
        <span style={{ fontWeight: 500, letterSpacing: 0, fontSize: 12.5 }}>Choisissez le type d'urgence</span>
      </div>
      <div className="cz-quick">
        {quickActions.map(a => {
          const Icon = typeIcons[a.type];
          return (
            <button key={a.type} type="button" className="cz-folder" style={{ '--c': alertTypeColors[a.type] } as React.CSSProperties}
              onClick={() => navigate(alertPath(a.type))}>
              <span className="cz-ico"><Icon size={19} /></span>
              <span style={{ minWidth: 0 }}>
                <span className="cz-name" style={{ display: 'block' }}>{a.label}</span>
                <span className="cz-hint" style={{ display: 'block' }}>{a.hint}</span>
              </span>
            </button>
          );
        })}
      </div>

      {/* All alerts */}
      <div className="cz-label">
        MES ALERTES
        {myAlerts.length > 0 && (
          <button type="button" onClick={() => navigate('/citizen/history')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 2, border: 'none', background: 'transparent', color: theme.primary, fontFamily: 'inherit', fontSize: 12.5, fontWeight: 600, letterSpacing: 0, cursor: 'pointer', padding: 0 }}>
            Tout voir <ChevronRight size={15} />
          </button>
        )}
      </div>

      {rows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: FAINT, borderTop: `1px solid ${LINE}` }}>
          <Inbox size={34} style={{ marginBottom: 10 }} />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: MUTED }}>
            {query ? 'Aucune alerte ne correspond à votre recherche' : "Vous n'avez encore lancé aucune alerte"}
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="cz-table m-cards">
            <thead>
              <tr>
                <th>Alerte</th>
                <th className="cz-hide-sm">Type</th>
                <th className="cz-hide-sm">Localisation</th>
                <th>Date</th>
                <th>Statut</th>
                <th aria-label="Ouvrir" />
              </tr>
            </thead>
            <tbody>
              {rows.slice(0, 8).map(alert => {
                const Icon = typeIcons[alert.type];
                const color = statusColors[alert.status];
                return (
                  <tr key={alert.id} onClick={() => navigate('/citizen/history')}>
                    <td>
                      <div className="cz-file">
                        <span className="cz-badge" style={{ background: alertTypeColors[alert.type] }}><Icon size={14} /></span>
                        <span>{alert.title}</span>
                      </div>
                    </td>
                    <td className="cz-hide-sm">{alertTypeLabels[alert.type]}</td>
                    <td className="cz-hide-sm"><span className="cz-ellipsis">{alert.location.address}</span></td>
                    <td>{timeAgo(alert.createdAt)}</td>
                    <td>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontWeight: 600, color }}>
                        <span style={{ width: 7, height: 7, borderRadius: '50%', background: color }} />
                        {statusLabels[alert.status]}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right', color: FAINT }}><ChevronRight size={16} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Announcements */}
      {broadcasts.length > 0 && (
        <>
          <div className="cz-label">ANNONCES OFFICIELLES</div>
          <div style={{ borderTop: `1px solid ${LINE}` }}>
            <BroadcastFeed limit={3} />
          </div>
        </>
      )}
    </PageLayout>
  );
}
