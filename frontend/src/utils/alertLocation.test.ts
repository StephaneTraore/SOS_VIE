import { getAlertLocation } from './alertLocation';

const mockGeolocation = (getCurrentPosition: unknown) =>
  Object.defineProperty(navigator, 'geolocation', { configurable: true, value: { getCurrentPosition } });

const granted = (ok: (p: unknown) => void) => ok({ coords: { latitude: 10.38, longitude: -9.3 } });
const denied = (_ok: unknown, fail: () => void) => fail();

describe('getAlertLocation', () => {
  it('sends the coordinates with the typed details', async () => {
    mockGeolocation(granted);
    expect(await getAlertLocation(' devant la pharmacie ')).toEqual({ address: 'devant la pharmacie', lat: 10.38, lng: -9.3 });
  });

  it('describes the position when nothing is typed', async () => {
    mockGeolocation(granted);
    expect(await getAlertLocation('')).toEqual({ address: 'Position GPS : 10.38000, -9.30000', lat: 10.38, lng: -9.3 });
  });

  it('never invents coordinates when GPS is refused', async () => {
    mockGeolocation(denied);
    expect(await getAlertLocation('marché Madina')).toEqual({ address: 'marché Madina' });
    expect(await getAlertLocation('')).toBeNull();
  });

  it('stops waiting when the permission prompt is ignored', async () => {
    jest.useFakeTimers();
    mockGeolocation(() => {});
    const result = getAlertLocation('marché Madina');
    jest.advanceTimersByTime(15_000);
    expect(await result).toEqual({ address: 'marché Madina' });
    jest.useRealTimers();
  });
});
