import React, { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, SearchX, Loader2, LocateFixed, Hospital, Shield, Flame, Building2 } from 'lucide-react';
import { DashboardTopbar, DASH } from '../../components/layout/DashboardLayout';
import Modal from '../../components/common/Modal';
import GoogleMap, { MapMarker } from '../../components/common/GoogleMap';
import { Facility } from '../../types';
import { facilityService, FacilityInput } from '../../services/facilityService';
import { getCurrentPosition } from '../../hooks/useGoogleMaps';

type FacType = 'hospital' | 'police' | 'fire';

const CONAKRY = { lat: 9.5370, lng: -13.6773 };

const C = { ...DASH, green: '#16a34a', greenSoft: '#dcfce7', red: '#dc2626', redSoft: '#fee2e2' };

const typeConfig: Record<FacType, { pin: string; Icon: React.ElementType; color: string; light: string; label: string; plural: string }> = {
  hospital: { pin: 'H', Icon: Hospital, color: '#047857', light: '#d1fae5', label: 'Hôpital', plural: 'Hôpitaux & cliniques' },
  police:   { pin: 'P', Icon: Shield,   color: '#1e40af', light: '#dbeafe', label: 'Police',  plural: 'Postes de police' },
  fire:     { pin: 'SP', Icon: Flame,   color: '#b91c1c', light: '#fee2e2', label: 'Pompiers', plural: 'Garnisons de pompiers' },
};

type FormState = {
  id?: string;
  name: string;
  type: FacType;
  address: string;
  city: string;
  phone: string;
  lat: number;
  lng: number;
  isActive: boolean;
};

const emptyForm: FormState = {
  name: '', type: 'hospital', address: '', city: 'Conakry', phone: '',
  lat: CONAKRY.lat, lng: CONAKRY.lng, isActive: true,
};

export default function AdminFacilitiesPage() {
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<'all' | FacType>('all');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState<Facility | null>(null);
  const [mapCenter, setMapCenter] = useState(CONAKRY);

  const loadAll = async () => {
    setLoading(true);
    try {
      const data = await facilityService.getAll();
      setFacilities(data);
    } catch (err: any) {
      toast.error(err?.message || 'Impossible de charger les établissements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadAll(); }, []);

  const filtered = useMemo(() => facilities
    .filter(f => filterType === 'all' || f.type === filterType)
    .filter(f => !search || `${f.name} ${f.address} ${f.city}`.toLowerCase().includes(search.toLowerCase())),
    [facilities, filterType, search]
  );

  const countFor = (t: 'all' | FacType) => facilities
    .filter(f => t === 'all' || f.type === t)
    .filter(f => !search || `${f.name} ${f.address} ${f.city}`.toLowerCase().includes(search.toLowerCase())).length;
  const closeForm = () => { setShowForm(false); setForm(emptyForm); };

  const openCreate = () => {
    setForm({ ...emptyForm, lat: CONAKRY.lat, lng: CONAKRY.lng });
    setMapCenter(CONAKRY);
    setShowForm(true);
  };

  const openEdit = (f: Facility) => {
    setForm({
      id: f.id, name: f.name, type: f.type, address: f.address,
      city: f.city || 'Conakry', phone: f.phone || '',
      lat: f.lat, lng: f.lng, isActive: f.isActive,
    });
    setMapCenter({ lat: f.lat, lng: f.lng });
    setShowForm(true);
  };

  const useMyPosition = async () => {
    const pos = await getCurrentPosition(CONAKRY);
    if (!pos.fromGPS) {
      toast.error('Position GPS indisponible — utilisez la carte pour placer le marqueur');
      return;
    }
    setForm(p => ({ ...p, lat: pos.lat, lng: pos.lng }));
    setMapCenter({ lat: pos.lat, lng: pos.lng });
    toast.success('Position GPS récupérée');
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) return toast.error('Nom de l\'établissement requis');
    if (!form.address.trim()) return toast.error('Adresse requise');
    if (!isFinite(form.lat) || !isFinite(form.lng)) return toast.error('Coordonnées GPS invalides');
    const payload: FacilityInput = {
      name: form.name.trim(), type: form.type, address: form.address.trim(),
      city: form.city.trim() || 'Conakry',
      phone: form.phone.trim() || undefined,
      lat: Number(form.lat), lng: Number(form.lng),
      isActive: form.isActive,
    };
    setSubmitting(true);
    try {
      if (form.id) {
        const updated = await facilityService.update(form.id, payload);
        setFacilities(p => p.map(f => f.id === updated.id ? updated : f));
        toast.success('Établissement mis à jour');
      } else {
        const created = await facilityService.create(payload);
        setFacilities(p => [created, ...p]);
        toast.success('Établissement ajouté');
      }
      setShowForm(false);
      setForm(emptyForm);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de l\'enregistrement');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await facilityService.remove(deleting.id);
      setFacilities(p => p.filter(f => f.id !== deleting.id));
      toast.success('Établissement supprimé');
      setDeleting(null);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la suppression');
    }
  };

  const previewMarkers: MapMarker[] = useMemo(() => ([
    {
      id: 'new-pin',
      lat: form.lat, lng: form.lng,
      icon: typeConfig[form.type].pin,
      color: typeConfig[form.type].color,
      title: form.name || 'Nouvel établissement',
      size: 'lg',
    },
  ]), [form.lat, form.lng, form.type, form.name]);

  const overviewMarkers: MapMarker[] = useMemo(() => filtered.map(f => ({
    id: f.id,
    lat: f.lat, lng: f.lng,
    icon: typeConfig[f.type].pin,
    color: typeConfig[f.type].color,
    title: f.name,
    popup: (
      <div style={{ minWidth: 180, maxWidth: 240, padding: '2px 4px 4px' }}>
        <div style={{ fontSize: 13, fontWeight: 800, color: '#0f172a', marginBottom: 4 }}>{f.name}</div>
        <div style={{ fontSize: 11, color: '#475569', marginBottom: 4 }}>{f.address}</div>
        {f.phone && <div style={{ fontSize: 11, color: typeConfig[f.type].color, fontWeight: 700 }}>{f.phone}</div>}
      </div>
    ),
  })), [filtered]);

  return (
    <>
      <DashboardTopbar
      search={search}
      onSearch={setSearch}
      actions={
        <button onClick={openCreate}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 999, border: '1.5px dashed rgba(255,255,255,0.7)', background: 'transparent', color: '#fff', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
          <Plus size={15} /> Établissement
        </button>
      }
      placeholder="Rechercher un établissement…"
      />
      <style>{`
        .af-wrap { height:100%; display:flex; flex-direction:column; gap:14px; min-height:0; }
        .af-body { flex:1; min-height:0; display:grid; grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr); gap:14px; }
        .af-card { background:#fff; border-radius:20px; }
        .af-chip { display:inline-flex; align-items:center; gap:6px; padding:7px 12px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; white-space:nowrap; flex-shrink:0; transition: background-color .15s ease, color .15s ease; }
        .af-count { font-size:11px; padding:1px 7px; border-radius:999px; }
        .af-primary { display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:11px 20px; border-radius:999px; border:none; background:${C.primary}; color:#fff; font-size:13.5px; font-weight:600; cursor:pointer; white-space:nowrap; transition: background-color .15s ease; }
        .af-primary:hover:not(:disabled) { background:${C.primaryHover}; }
        .af-primary:disabled { opacity:.7; cursor:not-allowed; }
        .af-ghost { padding:11px 20px; border-radius:999px; border:1px solid ${C.border}; background:#fff; color:${C.ink}; font-size:13.5px; font-weight:600; cursor:pointer; }

        .af-table { width:100%; border-collapse:separate; border-spacing:0; }
        .af-table th { position:sticky; top:0; z-index:1; background:#fff; padding:14px 16px; text-align:left; font-size:11.5px; font-weight:600; color:${C.inkFaint}; white-space:nowrap; border-bottom:1px solid ${C.border}; }
        .af-table td { padding:12px 16px; font-size:13px; color:${C.ink}; border-bottom:1px solid ${C.border}; vertical-align:middle; }
        .af-table tbody tr { cursor:pointer; transition: background-color .12s ease; }
        .af-table tbody tr:hover { background:${C.bg}; }
        .af-icon-btn { width:32px; height:32px; border-radius:10px; border:none; background:transparent; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition: background-color .15s ease; }
        .af-icon-btn.is-primary { color:${C.primary}; }
        .af-icon-btn.is-primary:hover { background:${C.primarySoft}; }
        .af-icon-btn.is-red { color:${C.red}; }
        .af-icon-btn.is-red:hover { background:${C.redSoft}; }
        .af-icon-btn.is-green { color:${C.green}; }
        .af-icon-btn.is-green:hover { background:${C.greenSoft}; }
        .af-ellipsis { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }

        .af-label { font-size:12px; font-weight:600; color:${C.inkMuted}; display:block; margin-bottom:6px; }
        .af-input { width:100%; box-sizing:border-box; padding:11px 16px; border-radius:12px; border:1.5px solid ${C.border}; background:#fff; font-size:13.5px; color:${C.ink}; outline:none; transition: border-color .15s ease; }
        .af-input:focus { border-color:${C.primary}; }
        .af-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        @keyframes afSpin { to { transform:rotate(360deg); } }

        @media (max-width: 1024px) {
          .af-wrap { height:auto; }
          .af-body { grid-template-columns:minmax(0, 1fr); }
          .af-map { height:320px; order:-1; }
        }
        @media (max-width: 520px) {
          .af-grid-2 { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="af-wrap">
        {/* Header + type filters */}
        <div className="af-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: C.ink, margin: 0 }}>Établissements</h1>
              <div style={{ fontSize: 13, color: C.inkMuted }}>{facilities.length} établissement{facilities.length > 1 ? 's' : ''} sur la carte</div>
            </div>
            <button className="af-primary" onClick={openCreate}>
              <Plus size={17} /> Nouvel établissement
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, overflowX: 'auto' }}>
            {(['all', 'hospital', 'police', 'fire'] as const).map(t => {
              const on = filterType === t;
              const Icon = t === 'all' ? Building2 : typeConfig[t].Icon;
              return (
                <button key={t} className="af-chip" onClick={() => setFilterType(t)}
                  style={{ background: on ? C.primary : C.bg, color: on ? '#fff' : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                  <Icon size={14} />
                  {t === 'all' ? 'Tous' : typeConfig[t].label}
                  <span className="af-count" style={{ background: on ? 'rgba(255,255,255,0.2)' : '#fff', color: on ? '#fff' : C.inkMuted }}>{countFor(t)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="af-body">
          {/* Table */}
          <div className="af-card" style={{ minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
            <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 48, color: C.inkFaint }}>
                  <Loader2 size={28} style={{ animation: 'afSpin 1s linear infinite', marginBottom: 8 }} />
                  <p style={{ fontSize: 14, margin: 0 }}>Chargement…</p>
                </div>
              ) : (
                <table className="af-table m-cards">
                  <thead>
                    <tr>{['Établissement', 'Type', 'Téléphone', 'Statut', ''].map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {filtered.map(f => {
                      const cfg = typeConfig[f.type];
                      return (
                        <tr key={f.id} onClick={() => setMapCenter({ lat: f.lat, lng: f.lng })} title="Centrer la carte sur cet établissement">
                          <td style={{ maxWidth: 260 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{ width: 34, height: 34, borderRadius: 10, background: cfg.light, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <cfg.Icon size={16} />
                              </div>
                              <div style={{ minWidth: 0 }}>
                                <div className="af-ellipsis" style={{ fontWeight: 600 }}>{f.name}</div>
                                <div className="af-ellipsis" style={{ fontSize: 12, color: C.inkFaint }}>{f.address}</div>
                              </div>
                            </div>
                          </td>
                          <td style={{ whiteSpace: 'nowrap', color: cfg.color, fontWeight: 600, fontSize: 12.5 }}>{cfg.label}</td>
                          <td style={{ whiteSpace: 'nowrap', color: C.inkMuted }}>{f.phone || '—'}</td>
                          <td>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: f.isActive ? C.green : C.inkFaint, whiteSpace: 'nowrap' }}>
                              <span style={{ width: 7, height: 7, borderRadius: '50%', background: f.isActive ? C.green : C.border }} />
                              {f.isActive ? 'Actif' : 'Inactif'}
                            </span>
                          </td>
                          <td onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                              <button className="af-icon-btn is-primary" title="Modifier" aria-label="Modifier" onClick={() => openEdit(f)}>
                                <Pencil size={14} />
                              </button>
                              <button className="af-icon-btn is-red" title="Supprimer" aria-label="Supprimer" onClick={() => setDeleting(f)}>
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
              {!loading && filtered.length === 0 && (
                <div style={{ textAlign: 'center', padding: '48px 20px', color: C.inkFaint }}>
                  <SearchX size={34} style={{ marginBottom: 10 }} />
                  <p style={{ fontSize: 14, margin: 0 }}>Aucun établissement trouvé</p>
                </div>
              )}
            </div>
          </div>

          {/* Map */}
          <div className="af-card af-map" style={{ overflow: 'hidden', minHeight: 0 }}>
            <GoogleMap center={mapCenter} zoom={12} markers={overviewMarkers} style={{ borderRadius: 0, height: '100%' }} />
          </div>
        </div>
      </div>

      {/* Create/Edit modal */}
      <Modal
        isOpen={showForm}
        onClose={closeForm}
        title={form.id ? `Modifier — ${form.name || 'Établissement'}` : 'Nouvel établissement'}
        size="xl"
        footer={(
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button className="af-primary" onClick={handleSubmit} disabled={submitting} style={{ flex: 1, minWidth: 180 }}>
              {submitting ? 'Enregistrement…' : form.id ? 'Enregistrer' : "Créer l'établissement"}
            </button>
            <button className="af-ghost" onClick={closeForm}>Annuler</button>
          </div>
        )}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="af-label">Type d'établissement *</label>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {(['hospital', 'police', 'fire'] as FacType[]).map(t => {
                const cfg = typeConfig[t];
                const active = form.type === t;
                return (
                  <button key={t} type="button" onClick={() => setForm(p => ({ ...p, type: t }))}
                    style={{ flex: 1, minWidth: 120, padding: '11px 12px', border: `1.5px solid ${active ? cfg.color : C.border}`, borderRadius: 999, background: active ? cfg.light : '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: active ? cfg.color : C.inkMuted, display: 'flex', alignItems: 'center', gap: 8, justifyContent: 'center' }}>
                    <cfg.Icon size={16} /> {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="af-grid-2">
            <div>
              <label className="af-label">Nom *</label>
              <input className="af-input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Hôpital National Donka" />
            </div>
            <div>
              <label className="af-label">Téléphone</label>
              <input className="af-input" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+224 6xx xx xx xx" />
            </div>
          </div>

          <div className="af-grid-2">
            <div>
              <label className="af-label">Adresse *</label>
              <input className="af-input" value={form.address} onChange={e => setForm(p => ({ ...p, address: e.target.value }))} placeholder="Commune de Dixinn, Conakry" />
            </div>
            <div>
              <label className="af-label">Ville</label>
              <input className="af-input" value={form.city} onChange={e => setForm(p => ({ ...p, city: e.target.value }))} />
            </div>
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6, flexWrap: 'wrap', gap: 8 }}>
              <label className="af-label" style={{ margin: 0 }}>
                Coordonnées GPS * <span style={{ fontWeight: 400, color: C.inkFaint }}>— cliquez sur la carte</span>
              </label>
              <button type="button" onClick={useMyPosition}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: C.primary, background: C.primarySoft, border: 'none', borderRadius: 999, padding: '6px 12px', cursor: 'pointer' }}>
                <LocateFixed size={14} /> Utiliser ma position
              </button>
            </div>
            <div style={{ height: 'clamp(180px, 32vh, 320px)', borderRadius: 14, overflow: 'hidden', border: `1.5px solid ${C.border}` }}>
              <GoogleMap
                center={mapCenter}
                zoom={14}
                markers={previewMarkers}
                onMapClick={(lat, lng) => setForm(p => ({ ...p, lat, lng }))}
                style={{ borderRadius: 0, height: '100%' }}
              />
            </div>
            <div className="af-grid-2" style={{ marginTop: 10 }}>
              <div>
                <label className="af-label">Latitude</label>
                <input className="af-input" type="number" step="0.00001" value={form.lat} style={{ fontFamily: 'monospace' }}
                  onChange={e => setForm(p => ({ ...p, lat: parseFloat(e.target.value) }))} />
              </div>
              <div>
                <label className="af-label">Longitude</label>
                <input className="af-input" type="number" step="0.00001" value={form.lng} style={{ fontFamily: 'monospace' }}
                  onChange={e => setForm(p => ({ ...p, lng: parseFloat(e.target.value) }))} />
              </div>
            </div>
          </div>

          <label htmlFor="isActive" style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 14px', background: C.bg, borderRadius: 12, cursor: 'pointer' }}>
            <input type="checkbox" id="isActive" checked={form.isActive}
              onChange={e => setForm(p => ({ ...p, isActive: e.target.checked }))}
              style={{ width: 16, height: 16, accentColor: C.primary, cursor: 'pointer' }} />
            <span style={{ fontSize: 13.5, color: C.ink, fontWeight: 500 }}>Établissement actif (visible sur la carte citoyen)</span>
          </label>
        </div>
      </Modal>

      {/* Delete confirmation */}
      <Modal isOpen={!!deleting} onClose={() => setDeleting(null)} title="Supprimer l'établissement" size="sm">
        {deleting && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <p style={{ fontSize: 14, color: C.ink, lineHeight: 1.6, margin: 0 }}>
              Voulez-vous vraiment supprimer <strong>{deleting.name}</strong> ?
              Cet établissement ne sera plus visible sur la carte des citoyens.
            </p>
            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={handleDelete}
                style={{ flex: 1, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 11, background: C.red, border: 'none', borderRadius: 999, color: '#fff', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }}>
                <Trash2 size={15} /> Supprimer
              </button>
              <button className="af-ghost" onClick={() => setDeleting(null)}>Annuler</button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
