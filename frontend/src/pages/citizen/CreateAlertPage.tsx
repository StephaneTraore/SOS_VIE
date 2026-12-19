import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Check, Loader2, LocateFixed, MapPin, PenLine, Phone, Send } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import PageLayout from '../../components/layout/PageLayout';
import { AlertType, AlertPriority, Facility } from '../../types';
import { alertTypeLabels, alertTypeColors, priorityColors } from '../../utils/helpers';
import { themeForRole } from '../../components/layout/DashboardLayout';
import { CitizenStyles, priorities, typeIcons, INK, MUTED } from '../../components/citizen/citizenUi';
import { facilityService } from '../../services/facilityService';
import { getAlertLocation } from '../../utils/alertLocation';
import toast from 'react-hot-toast';

const GREEN = '#16a34a';

const alertTypes: { value: AlertType; facilityType: string }[] = [
  { value: 'medical',  facilityType: 'hospital' },
  { value: 'fire',     facilityType: 'fire' },
  { value: 'accident', facilityType: 'police' },
  { value: 'violence', facilityType: 'police' },
  { value: 'flood',    facilityType: 'fire' },
  { value: 'other',    facilityType: '' },
];

const facilityTypeLabel: Record<string, string> = {
  hospital: 'Hôpital / Clinique',
  police:   'Commissariat de Police',
  fire:     'Caserne de Pompiers',
};

export default function CreateAlertPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const { createAlert } = useAlerts();

  const [loading, setLoading]   = useState(false);
  const [success, setSuccess]   = useState(false);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loadingFac, setLoadingFac] = useState(false);

  const [form, setForm] = useState({
    type:       (params.get('type') || '') as AlertType | '',
    facilityId: '',
    title:      '',
    description: '',
    priority:   'high' as AlertPriority,
    address:    '',
    city:       'Conakry',
    useGPS:     true,
  });

  const update = (field: string, val: any) => setForm(p => ({ ...p, [field]: val }));

  const selectedTypeCfg = alertTypes.find(t => t.value === form.type);

  // Fetch facilities whenever type changes
  useEffect(() => {
    // Never keep the facility picked for another type
    setForm(p => ({ ...p, facilityId: '' }));
    if (!form.type) { setFacilities([]); return; }
    const fType = alertTypes.find(t => t.value === form.type)?.facilityType;
    if (!fType) { setFacilities([]); return; }
    let stale = false;
    setLoadingFac(true);
    facilityService.getAll(fType)
      .then(data => {
        if (stale) return;
        setFacilities(data);
        // Only one possible choice: no need to ask
        if (data.length === 1) setForm(p => ({ ...p, facilityId: data[0].id }));
      })
      .catch(() => { if (!stale) setFacilities([]); })
      .finally(() => { if (!stale) setLoadingFac(false); });
    return () => { stale = true; };
  }, [form.type]);

  const handleSubmit = async () => {
    if (!form.type) return toast.error('Sélectionnez un type d\'urgence');
    if (selectedTypeCfg?.facilityType && !form.facilityId) return toast.error('Sélectionnez un établissement');
    if (!form.description) return toast.error('Décrivez la situation');
    if (!form.address.trim() && !form.useGPS) return toast.error('Indiquez l\'adresse');
    if (!user) return;

    setLoading(true);
    try {
      const location = form.useGPS ? await getAlertLocation(form.address) : { address: form.address.trim() };
      if (!location) {
        update('useGPS', false);
        toast.error('Position introuvable. Écrivez votre adresse puis renvoyez.');
        return;
      }
      await createAlert({
        type:        form.type as AlertType,
        title:       form.title || alertTypeLabels[form.type as AlertType],
        description: form.description,
        priority:    form.priority,
        ...location,
        city:        form.city,
        citizenId:   user.id,
        facilityId:  form.facilityId || undefined,
      });
      setSuccess(true);
      toast.success('Alerte envoyée ! Les secours sont prévenus.');
      setTimeout(() => navigate('/citizen/history'), 2500);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de l\'envoi. Réessayez.');
    } finally {
      setLoading(false);
    }
  };

  const theme = themeForRole(user?.role ?? 'citizen');

  if (success) {
    return (
      <PageLayout>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 420, textAlign: 'center', padding: 20 }}>
          <div style={{ width: 76, height: 76, borderRadius: '50%', background: GREEN, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <Check size={36} strokeWidth={2.5} />
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, color: INK, margin: '0 0 8px' }}>Alerte envoyée</h2>
          <p style={{ color: MUTED, fontSize: 14, maxWidth: 360, lineHeight: 1.7, margin: '0 0 20px' }}>
            Votre demande de secours a été transmise. Les équipes arrivent dans les plus brefs délais.
          </p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13.5, color: GREEN, fontWeight: 600 }}>
            <MapPin size={16} /> Restez à votre position et gardez votre téléphone accessible
          </div>
        </div>
      </PageLayout>
    );
  }

  const needsFacility = !!selectedTypeCfg?.facilityType;

  return (
    <PageLayout>
      <CitizenStyles theme={theme} />

      <div className="ca-page">
      <div className="cz-head">
        <div>
          <div className="cz-title">
            <button type="button" className="cz-sq is-line" onClick={() => navigate('/citizen/dashboard')} title="Retour" aria-label="Retour">
              <ArrowLeft size={18} />
            </button>
            <h1>Lancer une alerte</h1>
          </div>
        </div>
        <a href="tel:18" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, color: '#dc2626', textDecoration: 'none' }}>
          <Phone size={18} />
          <span style={{ fontSize: 14, fontWeight: 700 }}>Danger immédiat ? Appelez le 18</span>
        </a>
      </div>

      {/* Type */}
      <h2 className="ca-q" style={{ margin: '22px 0 14px', fontSize: 16 }}>Que se passe-t-il ?</h2>
      <div className="ca-types">
        {alertTypes.map(t => {
          const Icon = typeIcons[t.value];
          const on = form.type === t.value;
          return (
            <button key={t.value} type="button" aria-pressed={on}
              className={`cz-folder${form.type && !on ? ' is-dim' : ''}`} style={{ '--c': alertTypeColors[t.value] } as React.CSSProperties}
              onClick={() => update('type', t.value)}>
              <span className="cz-ico"><Icon size={19} /></span>
              <span className="cz-name">{alertTypeLabels[t.value]}</span>
              {on && <Check size={20} color="#fff" strokeWidth={2.5} style={{ marginLeft: 'auto', flexShrink: 0 }} />}
            </button>
          );
        })}
      </div>

      {/* The rest only shows once the type is chosen */}
      {form.type && (
        <>
          <div className="ca-cols">
            {selectedTypeCfg && needsFacility && (
              <div>
                <label className="ca-q" htmlFor="ca-facility">Qui prévenir ?</label>
                <select id="ca-facility" className="ca-input ca-select" value={form.facilityId}
                  disabled={loadingFac || facilities.length === 0} onChange={e => update('facilityId', e.target.value)}>
                  <option value="">
                    {loadingFac ? 'Chargement…' : facilities.length === 0 ? 'Aucun établissement disponible' : `Choisir : ${facilityTypeLabel[selectedTypeCfg.facilityType]}`}
                  </option>
                  {facilities.map(f => <option key={f.id} value={f.id}>{f.name} — {f.address}</option>)}
                </select>
              </div>
            )}

            <div className={needsFacility ? undefined : 'ca-wide'}>
              <span className="ca-q">Est-ce grave ?</span>
              <div className="ca-opts">
                {priorities.map(p => {
                  const on = form.priority === p.value;
                  return (
                    <button key={p.value} type="button" aria-pressed={on} className={`ca-opt${on ? ' is-on' : ''}`}
                      style={{ '--c': priorityColors[p.value] } as React.CSSProperties} onClick={() => update('priority', p.value)}>
                      {p.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="ca-q">Où êtes-vous ?</span>
              <div className="ca-opts" style={{ marginBottom: 10 }}>
                {[
                  { val: true, Icon: LocateFixed, label: 'Ma position' },
                  { val: false, Icon: PenLine, label: 'Écrire l\'adresse' },
                ].map(({ val, Icon, label }) => {
                  const on = form.useGPS === val;
                  return (
                    <button key={label} type="button" aria-pressed={on} className={`ca-opt${on ? ' is-on' : ''}`}
                      style={{ '--c': theme.primary } as React.CSSProperties} onClick={() => update('useGPS', val)}>
                      <Icon size={16} /> {label}
                    </button>
                  );
                })}
              </div>
              <input className="ca-input" value={form.address} onChange={e => update('address', e.target.value)}
                placeholder={form.useGPS ? 'Précision : ex. devant la pharmacie' : 'Adresse ou description du lieu'} aria-label="Adresse ou précision" />
              {!form.useGPS && (
                <input className="ca-input" style={{ marginTop: 10 }} value={form.city} onChange={e => update('city', e.target.value)} placeholder="Ville" aria-label="Ville" />
              )}
            </div>

            <div>
              <label className="ca-q" htmlFor="ca-desc">Décrivez la situation</label>
              <textarea id="ca-desc" className="ca-input" value={form.description} onChange={e => update('description', e.target.value)} rows={4}
                placeholder="Nombre de victimes, état, détails importants…" style={{ resize: 'vertical', lineHeight: 1.5, display: 'block' }} />
            </div>
          </div>

          <button type="button" className="ca-send" onClick={handleSubmit} disabled={loading}>
            {loading ? <><Loader2 size={18} className="ca-spin" /> Envoi en cours…</> : <><Send size={18} /> Envoyer l'alerte</>}
          </button>
        </>
      )}
      </div>
    </PageLayout>
  );
}
