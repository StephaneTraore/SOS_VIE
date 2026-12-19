import { getCurrentPosition } from '../hooks/useGoogleMaps';

export interface AlertLocation {
  address: string;
  lat?: number;
  lng?: number;
}

/** Some browsers never answer when the permission prompt is ignored: an alert must not wait forever. */
const MAX_WAIT_MS = 15_000;

/**
 * Where the citizen is, for an alert: real GPS coordinates when available, plus what they typed.
 * Returns null when neither is known. Never returns a default position: responders would be sent there.
 */
export async function getAlertLocation(details: string): Promise<AlertLocation | null> {
  const typed = details.trim();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const pos = await Promise.race([
    getCurrentPosition(),
    new Promise<null>(resolve => { timer = setTimeout(() => resolve(null), MAX_WAIT_MS); }),
  ]);
  clearTimeout(timer);

  if (pos?.fromGPS) {
    return {
      address: typed || `Position GPS : ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)}`,
      lat: pos.lat,
      lng: pos.lng,
    };
  }
  return typed ? { address: typed } : null;
}
