import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Info, AlertTriangle, Siren, Megaphone, RefreshCw, Trash2, Inbox } from 'lucide-react';
import { broadcastService } from '../../services/broadcastService';
import { Broadcast, BroadcastCategory } from '../../types';
import { DASH, useDashTheme } from '../layout/DashboardLayout';

const categoryConfig: Record<BroadcastCategory, { label: string; hint: string; icon: React.ElementType; color: string; light: string }> = {
  info:    { label: 'Information',   hint: 'Conseil, rappel',          icon: Info,          color: '#0369A1', light: '#e0f2fe' },
  warning: { label: 'Avertissement', hint: 'Route bloquée, zone',      icon: AlertTriangle, color: '#b45309', light: '#fef3c7' },
  danger:  { label: 'Critique',      hint: 'Danger, évacuation',       icon: Siren,         color: '#b91c1c', light: '#fee2e2' },
};

const EXPIRY_PRESETS = [
  { label: 'Aucune', hours: 0 },
  { label: '1 h', hours: 1 },
  { label: '6 h', hours: 6 },
  { label: '24 h', hours: 24 },
  { label: '3 jours', hours: 72 },
];

const EMPTY_FORM = { title: '', message: '', category: 'info' as BroadcastCategory, expiryHours: 24 };

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('fr-FR', {
    day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit',
  });
}

/** Single-sheet announcement composer + the author's announcements. Accent follows the service theme. */
export default function BroadcastCenter() {
  const C = { ...DASH, ...useDashTheme() };

  const [items, setItems] = useState<Broadcast[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setItems(await broadcastService.listMine());
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { refresh(); }, [refresh]);

  const contentValid = !!form.title.trim() && !!form.message.trim();

  const handleSubmit = async () => {
    if (!contentValid) {
      toast.error('Titre et message requis');
      return;
    }
    setSubmitting(true);
    try {
      const expiresAt = form.expiryHours > 0
        ? new Date(Date.now() + form.expiryHours * 3_600_000).toISOString()
        : null;
      await broadcastService.create({
        title: form.title.trim(),
        message: form.message.trim(),
        category: form.category,
        expiresAt,
      });
      toast.success('Annonce publiée');
      setForm(EMPTY_FORM);
      refresh();
    } catch (err: any) {
      toast.error(err?.message || 'Publication impossible');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Supprimer cette annonce ?')) return;
    try {
      await broadcastService.remove(id);
      setItems(prev => prev.filter(b => b.id !== id));
      toast.success('Annonce supprimée');
    } catch (err: any) {
      toast.error(err?.message || 'Suppression impossible');
    }
  };

  const isLive = (b: Broadcast) => b.isActive && (!b.expiresAt || new Date(b.expiresAt).getTime() > Date.now());
  const activeCount = items.filter(isLive).length;

  return (
    <div className="bc-root">
      <style>{`
        .bc-root { container-type:inline-size; display:flex; flex-direction:column; gap:16px; font-family:Inter, sans-serif; color:${C.ink}; }

        .bc-card { background:#fff; border:1px solid ${C.border}; border-radius:20px; padding:22px 24px; }
        .bc-head { display:flex; align-items:center; gap:10px; margin-bottom:20px; }
        .bc-grid { display:grid; grid-template-columns:minmax(180px, 0.9fr) minmax(0, 2fr) minmax(170px, 0.8fr); gap:24px; }
        .bc-col { display:flex; flex-direction:column; gap:8px; min-width:0; }

        .bc-label { display:flex; justify-content:space-between; font-size:12.5px; font-weight:600; color:${C.inkMuted}; margin-bottom:2px; }
        .bc-cat { display:flex; align-items:center; gap:10px; padding:10px 12px; border-radius:12px; background:#fff; cursor:pointer; font-family:inherit; font-size:13.5px; font-weight:600; text-align:left; transition:border-color .15s ease, background-color .15s ease; }
        .bc-input { width:100%; box-sizing:border-box; padding:11px 14px; border-radius:10px; border:1.5px solid transparent; background:#f1f5f9; font-size:14px; color:${C.ink}; outline:none; font-family:inherit; transition:border-color .15s ease, background-color .15s ease; }
        .bc-input::placeholder { color:${C.inkFaint}; }
        .bc-input:focus { border-color:${C.primary}; background:#fff; }
        .bc-chips { display:flex; flex-wrap:wrap; gap:8px; }
        .bc-chip { padding:8px 14px; border-radius:999px; font-family:inherit; font-size:13px; font-weight:600; cursor:pointer; transition:all .15s ease; }

        .bc-foot { display:flex; justify-content:flex-end; margin-top:20px; padding-top:18px; border-top:1px solid #f1f5f9; }
        .bc-btn { display:inline-flex; align-items:center; gap:8px; padding:11px 22px; border-radius:10px; border:none; background:${C.primary}; color:#fff; font-family:inherit; font-size:14px; font-weight:600; cursor:pointer; transition:background-color .15s ease; }
        .bc-btn:hover:not(:disabled) { background:${C.primaryHover}; }
        .bc-btn:disabled { opacity:.45; cursor:not-allowed; }

        .bc-list { background:#fff; border:1px solid ${C.border}; border-radius:20px; overflow:hidden; }
        .bc-item { display:flex; align-items:flex-start; gap:12px; padding:14px 20px; border-top:1px solid #f1f5f9; }
        .bc-ico { width:30px; height:30px; border-radius:8px; border:none; background:none; color:${C.inkFaint}; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; transition:all .15s ease; }
        .bc-ico:hover { background:#fee2e2; color:#b91c1c; }
        .bc-ico.refresh:hover { background:${C.primarySoft}; color:${C.primary}; }
        @keyframes bcSpin { to { transform:rotate(360deg); } }

        @container (max-width: 760px) {
          .bc-grid { grid-template-columns:1fr; gap:18px; }
          .bc-cats { flex-direction:row !important; flex-wrap:wrap; }
          .bc-cat { flex:1; min-width:140px; }
          .bc-card { padding:18px; }
          .bc-btn { width:100%; justify-content:center; }
        }
      `}</style>

      <div className="bc-card">
        <div className="bc-head">
          <span style={{ width: 34, height: 34, borderRadius: 10, background: C.primary, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Megaphone size={17} />
          </span>
          <div>
            <div style={{ fontSize: 16, fontWeight: 700 }}>Nouvelle annonce</div>
            <div style={{ fontSize: 12.5, color: C.inkMuted }}>Diffusée à tous les citoyens de la plateforme</div>
          </div>
        </div>

        <div className="bc-grid">
          {/* Type */}
          <div className="bc-col">
            <span className="bc-label">Type</span>
            <div className="bc-cats" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {(['info', 'warning', 'danger'] as BroadcastCategory[]).map(c => {
                const cfg = categoryConfig[c];
                const on = form.category === c;
                return (
                  <button key={c} type="button" className="bc-cat" onClick={() => setForm(p => ({ ...p, category: c }))}
                    style={{ border: `1.5px solid ${on ? cfg.color : C.border}`, background: on ? cfg.light : '#fff', color: on ? cfg.color : C.ink }}>
                    <cfg.icon size={16} color={cfg.color} /> {cfg.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Message */}
          <div className="bc-col">
            <label className="bc-label" htmlFor="bc-title">Titre</label>
            <input id="bc-title" className="bc-input" value={form.title} maxLength={120}
              onChange={e => setForm(p => ({ ...p, title: e.target.value }))} placeholder="Ex. Route nationale 2 coupée" />
            <label className="bc-label" htmlFor="bc-msg" style={{ marginTop: 6 }}>
              Message <span style={{ fontWeight: 500, color: C.inkFaint }}>{form.message.length}/2000</span>
            </label>
            <textarea id="bc-msg" className="bc-input" value={form.message} rows={3} maxLength={2000}
              onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
              placeholder="Décrivez l'information destinée aux citoyens…" style={{ resize: 'vertical' }} />
          </div>

          {/* Durée */}
          <div className="bc-col">
            <span className="bc-label">Durée d'affichage</span>
            <div className="bc-chips">
              {EXPIRY_PRESETS.map(p => {
                const on = form.expiryHours === p.hours;
                return (
                  <button key={p.hours} type="button" className="bc-chip" onClick={() => setForm(f => ({ ...f, expiryHours: p.hours }))}
                    style={{ border: `1.5px solid ${on ? C.primary : C.border}`, background: on ? C.primarySoft : '#fff', color: on ? C.primary : C.inkMuted }}>
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bc-foot">
          <button type="button" className="bc-btn" onClick={handleSubmit} disabled={submitting || !contentValid}>
            <Megaphone size={15} /> {submitting ? 'Publication…' : 'Publier'}
          </button>
        </div>
      </div>

      {/* ── Published announcements ── */}
      <div className="bc-list">
        <div style={{ padding: '14px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ fontSize: 14.5, fontWeight: 700 }}>
            Mes annonces
            {items.length > 0 && <span style={{ color: C.inkFaint, fontWeight: 500, marginLeft: 8 }}>{activeCount} active{activeCount > 1 ? 's' : ''} sur {items.length}</span>}
          </div>
          <button type="button" className="bc-ico refresh" onClick={refresh} disabled={loading} title="Actualiser" aria-label="Actualiser">
            <RefreshCw size={15} style={loading ? { animation: 'bcSpin 1s linear infinite' } : undefined} />
          </button>
        </div>

        {loading && items.length === 0 ? (
          <div style={{ padding: 24, textAlign: 'center', color: C.inkFaint, fontSize: 13, borderTop: '1px solid #f1f5f9' }}>Chargement…</div>
        ) : items.length === 0 ? (
          <div style={{ padding: '28px 20px', textAlign: 'center', color: C.inkFaint, borderTop: '1px solid #f1f5f9' }}>
            <Inbox size={26} style={{ marginBottom: 6 }} />
            <div style={{ fontSize: 13 }}>Aucune annonce pour l'instant.</div>
          </div>
        ) : (
          items.map(b => {
            const cfg = categoryConfig[b.category];
            const live = isLive(b);
            const expired = !!b.expiresAt && !live;
            return (
              <div key={b.id} className="bc-item" style={{ opacity: live ? 1 : 0.55 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: cfg.color, marginTop: 7, flexShrink: 0 }} />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{b.title}</div>
                  <div style={{ fontSize: 13, color: C.inkMuted, lineHeight: 1.5, marginTop: 2, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{b.message}</div>
                  <div style={{ fontSize: 12, color: C.inkFaint, marginTop: 6 }}>
                    {cfg.label} · {formatDate(b.createdAt)}
                    {b.expiresAt && <span style={{ color: expired ? '#b91c1c' : undefined }}> · {expired ? 'Expirée' : `Expire ${formatDate(b.expiresAt)}`}</span>}
                  </div>
                </div>
                <button className="bc-ico" onClick={() => handleDelete(b.id)} title="Supprimer" aria-label="Supprimer">
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
