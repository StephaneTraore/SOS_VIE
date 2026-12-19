import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Building2, Check, Loader2, LocateFixed, LocateOff, MapPin, Phone, Send, Siren } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import PageLayout from '../../components/layout/PageLayout';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { CitizenStyles, priorities, typeIcons, INK, MUTED, LINE } from '../../components/citizen/citizenUi';
import { AlertType, AlertPriority, Facility } from '../../types';
import { facilityService } from '../../services/facilityService';
import GoogleMap, { MapMarker } from '../../components/common/GoogleMap';
import { getCurrentPosition } from '../../hooks/useGoogleMaps';
import { getAlertLocation } from '../../utils/alertLocation';
import { alertTypeLabels, alertTypeColors, priorityColors } from '../../utils/helpers';
import toast from 'react-hot-toast';

const CONAKRY = { lat: 9.5370, lng: -13.6773 };
const GREEN = '#16a34a';

const kmDist = (lat1: number, lng1: number, lat2: number, lng2: number) => {
  const dy = (lat2 - lat1) * 111;
  const dx = (lng2 - lng1) * 111 * Math.cos(lat1 * Math.PI / 180);
  return Math.sqrt(dx * dx + dy * dy);
};

type FacType = 'hospital' | 'police' | 'fire';
type FacilityWithDist = Facility & { distance: number };

const typeToFac: Record<string, FacType> = {
  medical: 'hospital', fire: 'fire', flood: 'fire', accident: 'police', violence: 'police',
};
const facConfig: Record<FacType, { letter: string; label: string }> = {
  hospital: { letter: 'H', label: 'Hôpitaux et cliniques' },
  police:   { letter: 'P', label: 'Postes de police' },
  fire:     { letter: 'F', label: 'Casernes de pompiers' },
};
const types: AlertType[] = ['medical', 'fire', 'accident', 'violence', 'flood'];

export default function NearbyFacilitiesPage() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const { user } = useAuth();
  const { createAlert } = useAlerts();

  const alertType = (params.get('type') || 'medical') as AlertType;
  const facType: FacType = typeToFac[alertType] || 'hospital';
  const fac = facConfig[facType];
  const color = alertTypeColors[alertType] || alertTypeColors.other;

  const [allFacilities, setAllFacilities] = useState<Facility[]>([]);
  const [facLoading, setFacLoading] = useState(true);
  const [userPos, setUserPos] = useState(CONAKRY);
  const [gps, setGps] = useState<'loading' | 'on' | 'off'>('loading');

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [step, setStep] = useState<'map' | 'form'>('map');
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ description: '', priority: 'high' as AlertPriority, note: '' });

  useEffect(() => {
    facilityService.getAll()
      .then(setAllFacilities)
      .catch(() => {})
      .finally(() => setFacLoading(false));
  }, []);

  useEffect(() => {
    getCurrentPosition(CONAKRY).then(p => {
      setUserPos({ lat: p.lat, lng: p.lng });
      setGps(p.fromGPS ? 'on' : 'off');
    });
  }, []);

  const facilities = useMemo<FacilityWithDist[]>(() =>
    allFacilities
      .filter(f => f.type === facType)
      .map(f => ({ ...f, distance: kmDist(userPos.lat, userPos.lng, f.lat, f.lng) }))
      .sort((a, b) => a.distance - b.distance),
    [allFacilities, facType, userPos]
  );
  // Looked up in the current list, so a facility of another service can never stay selected
  const selected = facilities.find(f => f.id === selectedId) || null;

  const markers = useMemo<MapMarker[]>(() => facilities.map(f => ({
    id: f.id,
    lat: f.lat,
    lng: f.lng,
    icon: fac.letter,
    color,
    title: f.name,
    size: selectedId === f.id ? 'lg' : 'md',
    popup: (
      <div style={{ minWidth: 160, maxWidth: 240, padding: '2px 4px 4px' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: INK, marginBottom: 4 }}>{f.name}</div>
        <div style={{ fontSize: 12, color: MUTED }}>{f.address}</div>
      </div>
    ),
  })), [facilities, color, fac.letter, selectedId]);

  if (!user) return null;

  const theme = themeForRole(user.role);
  const mapCenter = selected ? { lat: selected.lat, lng: selected.lng } : userPos;
  // Distances are only meaningful from the citizen's real position
  const distance = (f: FacilityWithDist) => (gps === 'on' ? `${f.distance.toFixed(1)} km` : null);

  const handleSubmit = async () => {
    if (!form.description.trim()) return toast.error('Décrivez la situation');
    if (!selected) return toast.error('Sélectionnez un établissement');
    setLoading(true);
    try {
      // The citizen's position, not the facility's address
      const location = await getAlertLocation(form.note);
      if (!location) {
        toast.error('Position introuvable. Précisez où vous êtes puis renvoyez.');
        setLoading(false);
        return;
      }
      await createAlert({
        type: alertType,
        title: `${alertTypeLabels[alertType] || alertTypeLabels.other} — ${selected.name}`,
        description: form.description,
        priority: form.priority,
        ...location,
        city: 'Conakry',
        citizenId: user.id,
        citizenFirstName: user.firstName,
        citizenLastName: user.lastName,
        citizenPhone: user.phone,
        citizenEmail: user.email,
        facilityId: selected.id,
      });
      // Stays disabled until the redirect, so the alert cannot be sent twice
      toast.success(`Alerte envoyée à ${selected.name}`);
      setTimeout(() => navigate('/citizen/history'), 2000);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de l\'envoi. Réessayez.');
      setLoading(false);
    }
  };

  const facilityInfo = (f: FacilityWithDist) => (
    <span style={{ flex: 1, minWidth: 0 }}>
      <span style={{ display: 'block', fontSize: 13.5, fontWeight: 600, color: INK }}>{f.name}</span>
      <span className="nf-meta">
        <span><MapPin size={12} /> {f.address}</span>
        {f.phone && <span><Phone size={12} /> {f.phone}</span>}
      </span>
    </span>
  );

  const showForm = step === 'form' && selected;

  return (
    <PageLayout noPadding>
      <CitizenStyles theme={theme} />

      <div className={showForm ? 'ca-page' : 'nf-page'}>
        {/* Title */}
        <div className="cz-head" style={{ flexShrink: 0 }}>
          <div className="cz-title">
            <button type="button" className="cz-sq is-line" title="Retour" aria-label="Retour"
              onClick={() => (showForm ? setStep('map') : navigate('/citizen/dashboard'))}>
              <ArrowLeft size={18} />
            </button>
            <h1>{showForm ? 'Envoyer l\'alerte' : 'Secours à proximité'}</h1>
          </div>
          <a href="tel:18" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#dc2626', textDecoration: 'none', fontSize: 14, fontWeight: 700 }}>
            <Phone size={18} /> Danger immédiat ? Appelez le 18
          </a>
        </div>

        {showForm ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '16px 0', borderBottom: `1px solid ${LINE}` }}>
              <span className="cz-badge" style={{ width: 36, height: 36, background: color }}><Building2 size={18} /></span>
              {facilityInfo(selected)}
              <button type="button" onClick={() => setStep('map')}
                style={{ border: 'none', background: 'transparent', color: theme.primary, fontFamily: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Changer
              </button>
            </div>

            <div className="ca-cols" style={{ marginTop: 22 }}>
              <div>
                <span className="ca-q">Est-ce grave ?</span>
                <div className="ca-opts">
                  {priorities.map(p => {
                    const on = form.priority === p.value;
                    return (
                      <button key={p.value} type="button" aria-pressed={on} className={`ca-opt${on ? ' is-on' : ''}`}
                        style={{ '--c': priorityColors[p.value] } as React.CSSProperties} onClick={() => setForm(f => ({ ...f, priority: p.value }))}>
                        {p.label}
                      </button>
                    );
                  })}
                </div>
                <label className="ca-q" htmlFor="nf-note" style={{ marginTop: 22 }}>Où êtes-vous exactement ?</label>
                <input id="nf-note" className="ca-input" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
                  placeholder="Ex. devant la pharmacie, 2e étage…" />
                <div style={{ fontSize: 12.5, color: MUTED, marginTop: 8 }}>
                  {gps === 'off' ? 'Position non détectée : ce champ est nécessaire.' : 'Votre position GPS est envoyée avec l\'alerte.'}
                </div>
              </div>
              <div>
                <label className="ca-q" htmlFor="nf-desc">Décrivez la situation</label>
                <textarea id="nf-desc" className="ca-input" rows={6} value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  placeholder="Nombre de victimes, état, détails importants…" style={{ resize: 'vertical', lineHeight: 1.5, display: 'block' }} />
              </div>
            </div>

            <button type="button" className="ca-send" onClick={handleSubmit} disabled={loading}>
              {loading ? <><Loader2 size={18} className="ca-spin" /> Envoi en cours…</> : <><Send size={18} /> Envoyer l'alerte</>}
            </button>
            {user.phone && (
              <p style={{ margin: '12px 0 0', textAlign: 'center', fontSize: 12.5, color: MUTED }}>Une équipe vous contactera au {user.phone}</p>
            )}
          </>
        ) : (
          <>
            {/* Type of emergency */}
            <div className="nf-types">
              {types.map(t => {
                const Icon = typeIcons[t];
                const on = alertType === t;
                return (
                  <button key={t} type="button" aria-pressed={on} className={`cz-folder${on ? '' : ' is-dim'}`}
                    style={{ '--c': alertTypeColors[t] } as React.CSSProperties} onClick={() => setParams({ type: t }, { replace: true })}>
                    <span className="cz-ico"><Icon size={17} /></span>
                    <span className="cz-name">{alertTypeLabels[t]}</span>
                  </button>
                );
              })}
            </div>

            <div className="nf-split">
              <div className="nf-list">
                <div className="nf-list-head">
                  {fac.label}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: gps === 'on' ? GREEN : MUTED }}>
                    {gps === 'off' ? <LocateOff size={14} /> : <LocateFixed size={14} />}
                    {gps === 'on' ? 'Position détectée' : gps === 'off' ? 'Position non détectée' : 'Localisation…'}
                  </span>
                </div>
                {facLoading ? (
                  <div className="nf-empty"><Loader2 size={20} className="ca-spin" /><div>Chargement…</div></div>
                ) : facilities.length === 0 ? (
                  <div className="nf-empty">Aucun établissement disponible</div>
                ) : facilities.map((f, i) => {
                  const on = selectedId === f.id;
                  return (
                    <button key={f.id} type="button" aria-pressed={on} className={`nf-row${on ? ' is-on' : ''}`} onClick={() => setSelectedId(f.id)}>
                      <span className="cz-badge" style={{ width: 32, height: 32, background: color }}>
                        {on ? <Check size={17} strokeWidth={2.5} /> : <Building2 size={16} />}
                      </span>
                      {facilityInfo(f)}
                      {distance(f) && (
                        <span className="nf-dist">
                          {distance(f)}
                          {i === 0 && <span style={{ display: 'block', fontSize: 11, color: GREEN }}>Le plus proche</span>}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <div className="nf-map">
                <GoogleMap
                  center={mapCenter}
                  zoom={selected ? 15 : 13}
                  markers={markers}
                  selectedId={selected?.id || null}
                  userLocation={gps === 'on' ? userPos : null}
                  drawRouteToSelected
                  onMarkerClick={setSelectedId}
                  style={{ borderRadius: 0, height: '100%' }}
                />
              </div>
            </div>

            <div className="nf-bar">
              <div style={{ minWidth: 0, fontSize: 13.5, color: MUTED }}>
                {selected ? <><strong style={{ color: INK }}>{selected.name}</strong>{distance(selected) && ` · ${distance(selected)}`}</> : 'Choisissez un établissement dans la liste ou sur la carte'}
              </div>
              <button type="button" className="ca-send" disabled={!selected} onClick={() => setStep('form')}>
                <Siren size={18} /> Alerter
              </button>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  );
}
