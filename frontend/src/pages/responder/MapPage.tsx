import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, LocateFixed, LocateOff, MapPin, MapPinOff } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import PageLayout from '../../components/layout/PageLayout';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { useCitizenSearch } from '../../components/layout/CitizenLayout';
import { CitizenStyles, Tag, typeIcons, INK, MUTED } from '../../components/citizen/citizenUi';
import GoogleMap, { MapMarker } from '../../components/common/GoogleMap';
import { getCurrentPosition } from '../../hooks/useGoogleMaps';
import { getCoords, priorityColors, priorityLabels, timeAgo, alertTypeLabels } from '../../utils/helpers';

const CONAKRY = { lat: 9.537, lng: -13.6773 };
const GREEN = '#16a34a';
const AMBER = '#b45309';

export default function MapPage() {
  const { user } = useAuth();
  const { alerts } = useAlerts();
  const query = useCitizenSearch().trim().toLowerCase();
  const navigate = useNavigate();
  const [showAll, setShowAll] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [gps, setGps] = useState<'loading' | 'on' | 'off'>('loading');
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);

  useEffect(() => {
    getCurrentPosition(CONAKRY).then(p => {
      setGps(p.fromGPS ? 'on' : 'off');
      if (p.fromGPS) setUserPos({ lat: p.lat, lng: p.lng });
    });
  }, []);

  const displayed = useMemo(() => alerts
    .filter(a => showAll || (a.status !== 'resolved' && a.status !== 'cancelled'))
    .filter(a => !query
      || a.title.toLowerCase().includes(query)
      || a.location.address.toLowerCase().includes(query)
      || alertTypeLabels[a.type].toLowerCase().includes(query)),
  [alerts, showAll, query]);

  // Alerts without coordinates stay in the list but never get a pin
  const markers = useMemo<MapMarker[]>(() => displayed.flatMap(a => {
    const coords = getCoords(a.location);
    return coords ? [{
      id: a.id,
      ...coords,
      icon: '!',
      color: priorityColors[a.priority],
      title: a.title,
      size: selectedId === a.id ? 'lg' as const : 'md' as const,
      popup: (
        <div style={{ minWidth: 160, maxWidth: 240, padding: '2px 4px 4px' }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: INK, marginBottom: 4 }}>{a.title}</div>
          <div style={{ fontSize: 12, color: MUTED }}>{a.location.address}</div>
        </div>
      ),
    }] : [];
  }), [displayed, selectedId]);

  if (!user) return null;

  const theme = themeForRole(user.role);
  const selected = displayed.find(a => a.id === selectedId) || null;
  const selectedCoords = selected && getCoords(selected.location);

  return (
    <PageLayout noPadding>
      <CitizenStyles theme={theme} />
      <div className="nf-page">
        {/* Title */}
        <div className="cz-head" style={{ flexShrink: 0, marginBottom: 20 }}>
          <div>
            <div className="cz-title"><h1>Carte des alertes</h1></div>
            <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>
              {displayed.length} alerte{displayed.length > 1 ? 's' : ''} · {markers.length} sur la carte
            </div>
          </div>
          <div className="ca-opts" style={{ width: 240 }}>
            {[{ val: false, label: 'Actives' }, { val: true, label: 'Toutes' }].map(({ val, label }) => (
              <button key={label} type="button" aria-pressed={showAll === val} className={`ca-opt${showAll === val ? ' is-on' : ''}`}
                style={{ '--c': theme.primary, height: 40 } as React.CSSProperties} onClick={() => setShowAll(val)}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="nf-split">
          <div className="nf-list">
            <div className="nf-list-head">
              Alertes
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: gps === 'on' ? GREEN : MUTED }}>
                {gps === 'off' ? <LocateOff size={14} /> : <LocateFixed size={14} />}
                {gps === 'on' ? 'Position détectée' : gps === 'off' ? 'Position non détectée' : 'Localisation…'}
              </span>
            </div>
            {displayed.length === 0 ? (
              <div className="nf-empty">Aucune alerte à afficher</div>
            ) : displayed.map(a => {
              const Icon = typeIcons[a.type];
              const on = selectedId === a.id;
              return (
                <button key={a.id} type="button" aria-pressed={on} className={`nf-row${on ? ' is-on' : ''}`} onClick={() => setSelectedId(on ? null : a.id)}>
                  <span className="cz-badge" style={{ width: 32, height: 32, background: priorityColors[a.priority] }}><Icon size={16} /></span>
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span style={{ display: 'block', fontSize: 13.5, fontWeight: 600, color: INK }}>{a.title}</span>
                    <span className="nf-meta">
                      <span><MapPin size={12} /> {a.location.address}</span>
                      {!getCoords(a.location) && <span style={{ color: AMBER, fontWeight: 600 }}><MapPinOff size={12} /> Position exacte inconnue</span>}
                    </span>
                  </span>
                  <span style={{ flexShrink: 0, textAlign: 'right' }}>
                    <Tag color={priorityColors[a.priority]}>{priorityLabels[a.priority]}</Tag>
                    <span style={{ display: 'block', fontSize: 11.5, color: MUTED, marginTop: 3 }}>{timeAgo(a.createdAt)}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <div className="nf-map">
            <GoogleMap
              center={selectedCoords || userPos || CONAKRY}
              zoom={selectedCoords ? 15 : 13}
              markers={markers}
              selectedId={selectedCoords ? selectedId : null}
              userLocation={userPos}
              drawRouteToSelected
              onMarkerClick={setSelectedId}
              style={{ borderRadius: 0, height: '100%' }}
            />
          </div>
        </div>

        <div className="nf-bar">
          <div style={{ minWidth: 0, fontSize: 13.5, color: MUTED }}>
            {selected ? (
              <>
                <strong style={{ color: INK }}>{selected.title}</strong>
                {!selectedCoords && <span style={{ color: AMBER, fontWeight: 600 }}> · Position exacte inconnue</span>}
              </>
            ) : 'Choisissez une alerte dans la liste ou sur la carte'}
          </div>
          <button type="button" className="ca-send" disabled={!selected}
            onClick={() => selected && navigate('/responder/alerts', { state: { alertId: selected.id } })}>
            Voir l'alerte <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </PageLayout>
  );
}
