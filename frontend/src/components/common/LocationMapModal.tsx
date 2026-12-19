import React, { useEffect, useMemo, useState } from 'react';
import { MapPin, MapPinOff, Navigation, Phone, Search } from 'lucide-react';
import Modal from './Modal';
import GoogleMap, { MapMarker, RouteInfo } from './GoogleMap';
import { getCurrentPosition } from '../../hooks/useGoogleMaps';
import { getCoords } from '../../utils/helpers';

const INK = '#0f172a';
const MUTED = '#64748b';
const LINE = '#e2e8f0';
const AMBER = '#b45309';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  /** lat/lng are null when the alert was sent without coordinates. */
  location: { lat: number | null; lng: number | null; address: string; city?: string };
  citizenName?: string;
  citizenPhone?: string;
  /** Accent color used for the citizen marker + route. */
  accentColor?: string;
  /** One character shown on the citizen marker. */
  accentIcon?: string;
  /** Title text for the modal. */
  title?: string;
}

const button: React.CSSProperties = {
  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, height: 46, padding: '0 20px',
  border: `1px solid ${LINE}`, borderRadius: 12, background: '#fff', color: INK, fontFamily: 'inherit', fontSize: 14, fontWeight: 600,
  textDecoration: 'none', cursor: 'pointer', boxSizing: 'border-box',
};

export default function LocationMapModal({
  isOpen,
  onClose,
  location,
  citizenName,
  citizenPhone,
  accentColor = '#ef4444',
  accentIcon = '!',
  title = 'Localisation du citoyen',
}: Props) {
  const { lat, lng, address, city } = location;
  const coords = useMemo(() => getCoords({ lat, lng }), [lat, lng]);
  const [responderPos, setResponderPos] = useState<{ lat: number; lng: number } | null>(null);
  const [routeInfo, setRouteInfo] = useState<RouteInfo | null>(null);

  useEffect(() => {
    if (!isOpen || !coords) { setRouteInfo(null); return; }
    getCurrentPosition(coords).then(p => {
      if (p.fromGPS) setResponderPos({ lat: p.lat, lng: p.lng });
    });
  }, [isOpen, coords]);

  const markers = useMemo<MapMarker[]>(() => (coords ? [{
    id: 'citizen',
    ...coords,
    icon: accentIcon,
    color: accentColor,
    title: citizenName || 'Citoyen',
    size: 'lg',
    popup: (
      <div style={{ minWidth: 160, padding: '2px 4px 4px' }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: INK, marginBottom: 4 }}>{citizenName || 'Position signalée'}</div>
        <div style={{ fontSize: 12, color: MUTED }}>{address}</div>
      </div>
    ),
  }] : []), [coords, accentIcon, accentColor, citizenName, address]);

  const place = [address, city].filter(Boolean).join(', ');
  const mapsUrl = coords
    ? `https://www.google.com/maps/dir/?api=1&destination=${coords.lat},${coords.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place)}`;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="xl">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ width: 40, height: 40, borderRadius: 10, background: accentColor, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <MapPin size={19} />
          </span>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 14, fontWeight: 700, color: INK }}>{citizenName || 'Position signalée'}</div>
            <div style={{ fontSize: 13, color: MUTED }}>{place}</div>
          </div>
          {routeInfo && (
            <div style={{ textAlign: 'right', flexShrink: 0 }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: INK }}>{routeInfo.durationText}</div>
              <div style={{ fontSize: 12.5, color: MUTED }}>{routeInfo.distanceText}</div>
            </div>
          )}
        </div>

        {coords ? (
          <div style={{ height: 'clamp(260px, 55vh, 460px)', borderRadius: 14, overflow: 'hidden', border: `1px solid ${LINE}` }}>
            <GoogleMap
              center={coords}
              zoom={15}
              markers={markers}
              selectedId="citizen"
              userLocation={responderPos}
              drawRouteToSelected
              onRouteInfo={setRouteInfo}
              style={{ borderRadius: 0, height: '100%' }}
            />
          </div>
        ) : (
          <div style={{ padding: '34px 20px', borderTop: `1px solid ${LINE}`, borderBottom: `1px solid ${LINE}`, textAlign: 'center' }}>
            <MapPinOff size={32} color={AMBER} />
            <div style={{ fontSize: 16, fontWeight: 700, color: AMBER, margin: '10px 0 4px' }}>Position exacte inconnue</div>
            <div style={{ fontSize: 13.5, color: MUTED }}>L'alerte a été envoyée sans coordonnées GPS. Appelez le citoyen pour confirmer où il se trouve.</div>
          </div>
        )}

        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          {citizenPhone && (
            <a href={`tel:${citizenPhone}`} style={{ ...button, flex: 1, minWidth: 180, ...(coords ? {} : { background: accentColor, borderColor: accentColor, color: '#fff' }) }}>
              <Phone size={16} /> Appeler {citizenPhone}
            </a>
          )}
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer"
            style={{ ...button, flex: 1, minWidth: 180, ...(coords ? { background: accentColor, borderColor: accentColor, color: '#fff' } : {}) }}>
            {coords ? <><Navigation size={16} /> Itinéraire Google Maps</> : <><Search size={16} /> Chercher l'adresse</>}
          </a>
        </div>
      </div>
    </Modal>
  );
}
