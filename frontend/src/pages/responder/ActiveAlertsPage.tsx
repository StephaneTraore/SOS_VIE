import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Activity, Check, ChevronRight, Hourglass, Inbox, ListChecks, Loader2, Map as MapIcon, MapPin, MapPinOff, Phone, Play, User, UserCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import PageLayout from '../../components/layout/PageLayout';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { useCitizenSearch } from '../../components/layout/CitizenLayout';
import { CitizenStyles, Tag, typeIcons, INK, MUTED, FAINT, LINE } from '../../components/citizen/citizenUi';
import Modal from '../../components/common/Modal';
import LocationMapModal from '../../components/common/LocationMapModal';
import { getCoords, timeAgo, alertTypeColors, alertTypeLabels, priorityColors, priorityLabels, statusColors, statusLabels } from '../../utils/helpers';
import { Alert } from '../../types';

const GREEN = '#16a34a';
const AMBER = '#b45309';

type Filter = 'all' | 'pending' | 'ongoing' | 'mine';

export default function ActiveAlertsPage() {
  const { user } = useAuth();
  const { alerts, updateAlertStatus, assignAlert } = useAlerts();
  const query = useCitizenSearch().trim().toLowerCase();
  const navigate = useNavigate();
  const { state } = useLocation();
  const [filter, setFilter] = useState<Filter>('all');
  // The dashboard and the map can open a given alert directly
  const [selectedId, setSelectedId] = useState<string | null>(state?.alertId ?? null);
  const [notes, setNotes] = useState('');
  const [mapOpen, setMapOpen] = useState(false);
  const [accepting, setAccepting] = useState(false);

  if (!user) return null;

  const theme = themeForRole(user.role);
  const selected = alerts.find(a => a.id === selectedId) || null;
  const isMine = (a: Alert) => a.responder?.id === user.id;

  const matches = (f: Filter, a: Alert) =>
    f === 'all'
    || (f === 'pending' && a.status === 'pending')
    || (f === 'ongoing' && (a.status === 'assigned' || a.status === 'in_progress'))
    || (f === 'mine' && isMine(a));

  const active = alerts.filter(a => a.status !== 'resolved' && a.status !== 'cancelled');
  const searched = active.filter(a => !query
    || a.title.toLowerCase().includes(query)
    || a.location.address.toLowerCase().includes(query)
    || alertTypeLabels[a.type].toLowerCase().includes(query)
    || `${a.citizen.firstName} ${a.citizen.lastName}`.toLowerCase().includes(query));
  const rows = searched.filter(a => matches(filter, a));

  const close = () => { setSelectedId(null); setNotes(''); setMapOpen(false); };

  const handleAccept = async (alert: Alert) => {
    setAccepting(true);
    // One after the other: sent together, "assigned" could overwrite "in progress"
    const ok = await assignAlert(alert.id, user.id, user);
    setAccepting(false);
    if (!ok) return;
    updateAlertStatus(alert.id, 'in_progress');
    toast.success('Intervention prise en charge');
    close();
  };

  const handleStart = (alert: Alert) => {
    updateAlertStatus(alert.id, 'in_progress');
    toast.success('Intervention démarrée');
    close();
  };

  const handleResolve = (alert: Alert) => {
    updateAlertStatus(alert.id, 'resolved', notes);
    toast.success('Alerte résolue');
    close();
  };

  const folders: { key: Filter; label: string; Icon: React.ElementType; color: string }[] = [
    { key: 'all', label: 'Toutes', Icon: ListChecks, color: theme.primary },
    { key: 'pending', label: 'En attente', Icon: Hourglass, color: statusColors.pending },
    { key: 'ongoing', label: 'En cours', Icon: Activity, color: statusColors.in_progress },
    { key: 'mine', label: 'Mes interventions', Icon: UserCheck, color: GREEN },
  ];

  const sendStyle = (color: string): React.CSSProperties => ({ flex: 1, minWidth: 200, width: 'auto', height: 48, margin: 0, background: color });

  return (
    <PageLayout>
      <CitizenStyles theme={theme} />

      {/* Title */}
      <div className="cz-head">
        <div>
          <div className="cz-title">
            <h1>Alertes actives</h1>
            <button type="button" className="cz-sq is-fill" onClick={() => navigate('/responder/map')} title="Ouvrir la carte" aria-label="Ouvrir la carte">
              <MapIcon size={18} />
            </button>
          </div>
          <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>
            {active.length} alerte{active.length > 1 ? 's' : ''} à traiter
          </div>
        </div>
      </div>

      {/* Folders */}
      <div className="cz-label">FILTRER</div>
      <div className="cz-quick">
        {folders.map(({ key, label, Icon, color }) => (
          <button key={key} type="button" aria-pressed={filter === key} className={`cz-folder${filter === key ? '' : ' is-dim'}`}
            style={{ '--c': color } as React.CSSProperties} onClick={() => setFilter(key)}>
            <span className="cz-ico"><Icon size={19} /></span>
            <span className="cz-name">{label}</span>
            <span className="cz-count">{searched.filter(a => matches(key, a)).length}</span>
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="cz-label">ALERTES</div>
      {rows.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: FAINT, borderTop: `1px solid ${LINE}` }}>
          <Inbox size={34} style={{ marginBottom: 10 }} />
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: MUTED }}>
            {query ? 'Aucune alerte ne correspond à votre recherche' : 'Aucune alerte dans cette catégorie'}
          </p>
        </div>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table className="cz-table m-cards">
            <thead>
              <tr>
                <th>Alerte</th>
                <th className="cz-hide-sm">Localisation</th>
                <th className="cz-hide-sm">Citoyen</th>
                <th className="cz-hide-sm">Reçue</th>
                <th>Priorité</th>
                <th className="cz-hide-sm">Statut</th>
                <th className="cz-hide-sm">Secouriste</th>
                <th aria-label="Ouvrir" />
              </tr>
            </thead>
            <tbody>
              {rows.map(a => {
                const Icon = typeIcons[a.type];
                return (
                  <tr key={a.id} onClick={() => setSelectedId(a.id)}>
                    <td>
                      <div className="cz-file">
                        <span className="cz-badge" style={{ background: alertTypeColors[a.type] }}><Icon size={14} /></span>
                        <span>{a.title}</span>
                      </div>
                    </td>
                    <td className="cz-hide-sm"><span className="cz-ellipsis">{a.location.address}</span></td>
                    <td className="cz-hide-sm">{a.citizen.firstName} {a.citizen.lastName}</td>
                    <td className="cz-hide-sm">{timeAgo(a.createdAt)}</td>
                    <td><Tag color={priorityColors[a.priority]}>{priorityLabels[a.priority]}</Tag></td>
                    <td className="cz-hide-sm"><Tag color={statusColors[a.status]}>{statusLabels[a.status]}</Tag></td>
                    <td className="cz-hide-sm">{a.responder ? a.responder.firstName : '—'}</td>
                    <td style={{ textAlign: 'right', color: FAINT }}><ChevronRight size={16} /></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail */}
      <Modal isOpen={!!selected} onClose={close} title="Détail de l'alerte" subtitle={selected ? `Signalée ${timeAgo(selected.createdAt)}` : undefined} size="lg">
        {selected && (() => {
          const Icon = typeIcons[selected.type];
          const located = !!getCoords(selected.location);
          const line: React.CSSProperties = { display: 'flex', alignItems: 'center', gap: 12, padding: '13px 0', borderTop: `1px solid ${LINE}`, fontSize: 13.5 };
          const link: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 6, marginLeft: 'auto', flexShrink: 0, border: 'none', background: 'transparent', color: theme.primary, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, textDecoration: 'none', cursor: 'pointer', padding: 0 };
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                <span className="cz-badge" style={{ width: 44, height: 44, borderRadius: 12, background: alertTypeColors[selected.type] }}><Icon size={20} /></span>
                <div style={{ minWidth: 0 }}>
                  <h3 style={{ fontSize: 24, letterSpacing: -0.6, lineHeight: 1.2, fontWeight: 700, color: INK, margin: 0 }}>{selected.title}</h3>
                  <div style={{ display: 'flex', gap: 14, marginTop: 4, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 12.5, color: MUTED }}>{alertTypeLabels[selected.type]}</span>
                    <Tag color={statusColors[selected.status]}>{statusLabels[selected.status]}</Tag>
                    <Tag color={priorityColors[selected.priority]}>{priorityLabels[selected.priority]}</Tag>
                  </div>
                </div>
              </div>

              <p style={{ fontSize: 14, color: INK, lineHeight: 1.65, margin: 0 }}>{selected.description}</p>

              <div>
                <div style={line}>
                  {located ? <MapPin size={16} color={FAINT} style={{ flexShrink: 0 }} /> : <MapPinOff size={16} color={AMBER} style={{ flexShrink: 0 }} />}
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, color: INK }}>{selected.location.address}, {selected.location.city}</div>
                    {!located && <div style={{ fontSize: 12.5, fontWeight: 600, color: AMBER }}>Position exacte inconnue</div>}
                  </div>
                  {located && <button type="button" style={link} onClick={() => setMapOpen(true)}><MapIcon size={15} /> Voir sur la carte</button>}
                </div>
                <div style={line}>
                  <User size={16} color={FAINT} style={{ flexShrink: 0 }} />
                  <span style={{ fontWeight: 600, color: INK }}>{selected.citizen.firstName} {selected.citizen.lastName}</span>
                  {selected.citizen.phone && <a href={`tel:${selected.citizen.phone}`} style={link}><Phone size={15} /> {selected.citizen.phone}</a>}
                </div>
                {selected.responder && (
                  <div style={line}>
                    <UserCheck size={16} color={GREEN} style={{ flexShrink: 0 }} />
                    <span style={{ color: MUTED }}>Prise en charge par <strong style={{ color: INK }}>{isMine(selected) ? 'vous' : `${selected.responder.firstName} ${selected.responder.lastName}`}</strong></span>
                    {!isMine(selected) && selected.responder.phone && <a href={`tel:${selected.responder.phone}`} style={link}><Phone size={15} /> {selected.responder.phone}</a>}
                  </div>
                )}
              </div>

              {selected.status === 'in_progress' && isMine(selected) && (
                <div>
                  <label className="ca-q" htmlFor="ra-notes">Notes d'intervention (optionnel)</label>
                  <textarea id="ra-notes" className="ca-input" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Décrivez les actions effectuées…" rows={3}
                    style={{ resize: 'vertical', lineHeight: 1.5, display: 'block' }} />
                </div>
              )}

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                {selected.status === 'pending' && !selected.responder && (
                  <button type="button" className="ca-send" style={sendStyle(theme.primary)} disabled={accepting} onClick={() => handleAccept(selected)}>
                    {accepting ? <Loader2 size={17} className="ca-spin" /> : <Check size={17} strokeWidth={2.5} />} Prendre en charge
                  </button>
                )}
                {selected.status === 'assigned' && isMine(selected) && (
                  <button type="button" className="ca-send" style={sendStyle(theme.primary)} disabled={accepting} onClick={() => handleStart(selected)}>
                    <Play size={16} /> Démarrer l'intervention
                  </button>
                )}
                {selected.status === 'in_progress' && isMine(selected) && (
                  <button type="button" className="ca-send" style={sendStyle(GREEN)} onClick={() => handleResolve(selected)}>
                    <Check size={17} strokeWidth={2.5} /> Marquer comme résolue
                  </button>
                )}
              </div>
            </div>
          );
        })()}
      </Modal>

      {selected && (
        <LocationMapModal
          isOpen={mapOpen}
          onClose={() => setMapOpen(false)}
          location={selected.location}
          citizenName={`${selected.citizen.firstName} ${selected.citizen.lastName}`}
          citizenPhone={selected.citizen.phone}
          accentColor={alertTypeColors[selected.type]}
          title={`Localisation — ${selected.title}`}
        />
      )}
    </PageLayout>
  );
}
