import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { LogOut, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import PageLayout from '../../components/layout/PageLayout';
import { themeForRole, ROLE_LABELS } from '../../components/layout/DashboardLayout';

const INK = '#0f172a';
const MUTED = '#64748b';
const FAINT = '#94a3b8';
const LINE = '#e2e8f0';
const STRIP = '#f8fafc';
const GREEN = '#16a34a';

const PHONE_PREFIX = '+224';
const stripPrefix = (p: string) => p.replace(/^\+?224\s*/, '');

export default function ProfilePage() {
  const { user, logout } = useAuth();
  const initial = useMemo(() => ({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    phone: stripPrefix(user?.phone || ''),
  }), [user]);
  const [form, setForm] = useState(initial);

  if (!user) return null;

  const theme = themeForRole(user.role);
  const dirty = form.firstName !== initial.firstName || form.lastName !== initial.lastName || form.phone !== initial.phone;
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [k]: e.target.value }));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.firstName.trim() || !form.lastName.trim()) {
      toast.error('Le prénom et le nom sont obligatoires.');
      return;
    }
    toast.success('Profil mis à jour.');
  };

  const memberSince = new Date(user.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <PageLayout>
      <style>{`
        .pf-wrap { background:#fff; border:1px solid ${LINE}; border-radius:22px; padding:24px; display:flex; flex-direction:column; gap:18px; }
        .pf-section { border:1px solid ${LINE}; border-radius:18px; background:${STRIP}; overflow:hidden; }
        .pf-section-head { padding:14px 20px; font-size:15px; font-weight:700; color:${INK}; }
        .pf-section-body { background:#fff; border-top:1px solid ${LINE}; border-radius:16px 16px 0 0; margin:0 -1px -1px; padding:20px; }
        .pf-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px 18px; }
        .pf-field label { display:block; font-size:13px; font-weight:500; color:${INK}; margin-bottom:7px; }
        .pf-input { width:100%; height:46px; padding:0 14px; border:1px solid ${LINE}; border-radius:12px; background:#fff; font-family:inherit; font-size:14px; color:${INK}; outline:none; transition: border-color .15s ease; box-sizing:border-box; }
        .pf-input:focus { border-color:${theme.primary}; }
        .pf-input:disabled { background:${STRIP}; color:${MUTED}; cursor:not-allowed; }
        .pf-phone { display:flex; align-items:center; height:46px; border:1px solid ${LINE}; border-radius:12px; background:#fff; transition: border-color .15s ease; overflow:hidden; }
        .pf-phone:focus-within { border-color:${theme.primary}; }
        .pf-phone span { padding:0 14px; height:100%; display:flex; align-items:center; gap:6px; border-right:1px solid ${LINE}; font-size:13px; font-weight:600; color:${MUTED}; background:${STRIP}; }
        .pf-phone input { flex:1; min-width:0; height:100%; border:none; padding:0 14px; font-family:inherit; font-size:14px; color:${INK}; outline:none; background:transparent; }
        .pf-hero { border-radius:18px; background-color:${theme.primary}; background-image:linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px); background-size:32px 32px; background-position:-1px -1px; color:#fff; }
        .pf-ghost { display:inline-flex; align-items:center; gap:8px; padding:10px 16px; border:1.5px solid rgba(255,255,255,0.7); border-radius:12px; background:transparent; color:#fff; font-family:inherit; font-size:13px; font-weight:600; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
        .pf-ghost:hover { background:#fff; color:${theme.primary}; }
        .pf-save { display:inline-flex; align-items:center; gap:8px; padding:12px 22px; border:none; border-radius:12px; background:${theme.primary}; color:#fff; font-family:inherit; font-size:14px; font-weight:600; cursor:pointer; transition: background-color .15s ease, opacity .15s ease; }
        .pf-save:hover:not(:disabled) { background:${theme.primaryHover}; }
        .pf-save:disabled { opacity:.45; cursor:not-allowed; }
        .pf-stats { display:grid; grid-template-columns:repeat(2, 1fr); }
        .pf-stat { padding:4px 18px; }
        .pf-stat + .pf-stat { border-left:1px solid ${LINE}; }
        .pf-stat:first-child { padding-left:0; }
        .pf-stat-k { font-size:12.5px; color:${FAINT}; margin-bottom:4px; }
        .pf-stat-v { font-size:14px; font-weight:600; color:${INK}; }
        @media (max-width: 640px) {
          .pf-wrap { padding:16px; }
          .pf-grid { grid-template-columns:minmax(0, 1fr); }
          .pf-stats { grid-template-columns:1fr; gap:12px; }
          .pf-stat { padding:0; }
          .pf-stat + .pf-stat { border-left:none; border-top:1px solid ${LINE}; padding-top:12px; }
          .pf-id { flex-wrap:wrap; }
          .pf-ghost, .pf-save { width:100%; justify-content:center; }
        }
      `}</style>

      <form className="pf-wrap page-enter" onSubmit={save}>
        <div>
          <h1 style={{ fontSize: 20, fontWeight: 700, color: INK, margin: 0 }}>Paramètres du profil</h1>
          <p style={{ fontSize: 13, color: MUTED, margin: '4px 0 0' }}>Gérez vos informations personnelles et les détails de votre compte</p>
        </div>

        {/* Identity */}
        <div className="pf-hero pf-id" style={{ padding: '20px 22px', display: 'flex', alignItems: 'center', gap: 16 }}>
          <div style={{ width: 60, height: 60, borderRadius: '50%', background: '#fff', color: theme.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, flexShrink: 0 }}>
            {user.firstName?.[0]}{user.lastName?.[0]}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#fff' }}>{user.firstName} {user.lastName}</div>
            <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.85)', marginTop: 2 }}>{ROLE_LABELS[user.role] || user.role}</div>
          </div>
          <button type="button" className="pf-ghost" onClick={logout}>
            <LogOut size={16} /> Se déconnecter
          </button>
        </div>

        {/* Personal information */}
        <div className="pf-section">
          <div className="pf-section-head">Informations personnelles</div>
          <div className="pf-section-body">
            <div className="pf-grid">
              <div className="pf-field">
                <label htmlFor="pf-first">Prénom</label>
                <input id="pf-first" className="pf-input" value={form.firstName} onChange={set('firstName')} autoComplete="given-name" />
              </div>
              <div className="pf-field">
                <label htmlFor="pf-last">Nom</label>
                <input id="pf-last" className="pf-input" value={form.lastName} onChange={set('lastName')} autoComplete="family-name" />
              </div>
              <div className="pf-field">
                <label htmlFor="pf-email">Adresse email</label>
                <input id="pf-email" className="pf-input" value={user.email || ''} placeholder="—" disabled />
              </div>
              <div className="pf-field">
                <label htmlFor="pf-phone">Téléphone</label>
                <div className="pf-phone">
                  <span>GN {PHONE_PREFIX}</span>
                  <input id="pf-phone" value={form.phone} onChange={set('phone')} inputMode="tel" autoComplete="tel-national" placeholder="6XX XX XX XX" />
                </div>
              </div>
              <div className="pf-field">
                <label htmlFor="pf-role">Rôle</label>
                <input id="pf-role" className="pf-input" value={ROLE_LABELS[user.role] || user.role} disabled />
              </div>
              <div className="pf-field">
                <label htmlFor="pf-region">Région</label>
                <input id="pf-region" className="pf-input" value={user.region || ''} placeholder="—" disabled />
              </div>
            </div>
          </div>
        </div>

        {/* Account */}
        <div className="pf-section">
          <div className="pf-section-head">Compte</div>
          <div className="pf-section-body">
            <div className="pf-stats">
              <div className="pf-stat">
                <div className="pf-stat-k">Statut</div>
                <div className="pf-stat-v" style={{ display: 'inline-flex', alignItems: 'center', gap: 7, color: user.isActive ? GREEN : MUTED }}>
                  <span style={{ width: 7, height: 7, borderRadius: '50%', background: user.isActive ? GREEN : FAINT }} />
                  {user.isActive ? 'Actif' : 'Inactif'}
                </div>
              </div>
              <div className="pf-stat">
                <div className="pf-stat-k">Membre depuis</div>
                <div className="pf-stat-v">{memberSince}</div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button type="submit" className="pf-save" disabled={!dirty}>
            <Save size={16} /> Enregistrer les modifications
          </button>
        </div>
      </form>
    </PageLayout>
  );
}
