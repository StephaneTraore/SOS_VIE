import React, { useState, useEffect } from 'react';
import { UserPlus, Eye, EyeOff, Power, SearchX, Loader2, Mail, Phone, ShieldCheck } from 'lucide-react';
import { DashboardTopbar, DASH } from '../../components/layout/DashboardLayout';
import Modal from '../../components/common/Modal';
import toast from 'react-hot-toast';
import { User, Role, Facility } from '../../types';
import { userService } from '../../services/userService';
import { facilityService } from '../../services/facilityService';

const C = { ...DASH, green: '#16a34a', greenSoft: '#dcfce7', red: '#dc2626', redSoft: '#fee2e2' };

const roleColors: Record<string, string> = {
  citizen: '#0369A1', responder: '#16a34a', admin: '#0f172a',
  admin_police: '#1e40af', admin_hospital: '#047857', admin_fire: '#b91c1c',
  police: '#1e40af', hospital: '#047857', fire: '#b91c1c',
};
const roleLabels: Record<string, string> = {
  citizen: 'Citoyen', responder: 'Secouriste', admin: 'Super Admin',
  admin_police: 'Admin Police', admin_hospital: 'Admin Hôpital', admin_fire: 'Admin Pompiers',
  police: 'Police', hospital: 'Hôpital', fire: 'Pompiers',
};

const ALL_FILTER_ROLES = ['all', 'citizen', 'responder', 'admin', 'admin_police', 'admin_hospital', 'admin_fire', 'police', 'hospital', 'fire'];

const CREATABLE_ROLES: { value: Role; label: string }[] = [
  { value: 'admin_police',   label: 'Admin Police' },
  { value: 'admin_hospital', label: 'Admin Hôpital' },
  { value: 'admin_fire',     label: 'Admin Pompiers' },
  { value: 'responder',      label: 'Secouriste' },
  { value: 'citizen',        label: 'Citoyen' },
  { value: 'police',         label: 'Agent Police' },
  { value: 'hospital',       label: 'Personnel Médical' },
  { value: 'fire',           label: 'Sapeur-Pompier' },
];

const ROLE_TO_FACILITY_TYPE: Record<string, string> = {
  admin_police: 'police', admin_hospital: 'hospital', admin_fire: 'fire',
};

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', password: '', role: 'admin_police' as Role, region: '', facilityId: '' };

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [selected, setSelected] = useState<User | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [newUser, setNewUser] = useState(emptyForm);
  const [showPwd, setShowPwd] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [loadingFac, setLoadingFac] = useState(false);

  useEffect(() => { loadUsers(); }, []);

  // Load facilities when role changes to a service admin type
  useEffect(() => {
    const facType = ROLE_TO_FACILITY_TYPE[newUser.role];
    if (!facType) { setFacilities([]); return; }
    setLoadingFac(true);
    setNewUser(p => ({ ...p, facilityId: '' }));
    facilityService.getAll(facType)
      .then(setFacilities)
      .catch(() => setFacilities([]))
      .finally(() => setLoadingFac(false));
  }, [newUser.role]);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await userService.getAll();
      setUsers(data);
    } catch (err: any) {
      toast.error(err?.message || 'Impossible de charger les utilisateurs');
    } finally {
      setIsLoading(false);
    }
  };

  const filtered = users
    .filter(u => filterRole === 'all' || u.role === filterRole)
    .filter(u => !search || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase()));

  const toggleActive = async (id: string, current: boolean) => {
    try {
      const updated = await userService.toggleActive(id, !current);
      setUsers(prev => prev.map(u => u.id === id ? updated : u));
      toast.success(`Compte ${!current ? 'activé' : 'désactivé'}.`);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la mise à jour du statut');
    }
  };

  const handleAddUser = async () => {
    if (!newUser.firstName || !newUser.email || !newUser.password) {
      return toast.error('Prénom, email et mot de passe sont requis');
    }
    if (newUser.password.length < 8) return toast.error('Mot de passe : 8 caractères minimum');
    if (ROLE_TO_FACILITY_TYPE[newUser.role] && !newUser.facilityId) {
      return toast.error('Sélectionnez un établissement pour ce compte');
    }
    setSubmitting(true);
    try {
      const created = await userService.create(newUser);
      setUsers(p => [created, ...p]);
      toast.success('Compte créé avec succès !');
      setShowAdd(false);
      setNewUser(emptyForm);
      setShowPwd(false);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la création');
    } finally {
      setSubmitting(false);
    }
  };

  const activeCount = users.filter(u => u.isActive).length;
  const countFor = (r: string) => users
    .filter(u => r === 'all' || u.role === r)
    .filter(u => !search || `${u.firstName} ${u.lastName} ${u.email}`.toLowerCase().includes(search.toLowerCase())).length;
  const closeAdd = () => { setShowAdd(false); setNewUser(emptyForm); setShowPwd(false); };

  return (
    <>
      <DashboardTopbar
      search={search}
      onSearch={setSearch}
      actions={
        <button onClick={() => setShowAdd(true)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 999, border: '1.5px dashed rgba(255,255,255,0.7)', background: 'transparent', color: '#fff', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
          <UserPlus size={15} /> Nouveau compte
        </button>
      }
      placeholder="Rechercher un utilisateur…"
      />
      <style>{`
        .au-wrap { height:100%; display:flex; flex-direction:column; gap:14px; min-height:0; }
        .au-card { background:#fff; border-radius:20px; }
        .au-chip { display:inline-flex; align-items:center; gap:6px; padding:7px 12px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; white-space:nowrap; flex-shrink:0; transition: background-color .15s ease, color .15s ease; }
        .au-count { font-size:11px; padding:1px 7px; border-radius:999px; }
        .au-primary { display:inline-flex; align-items:center; gap:8px; padding:11px 20px; border-radius:999px; border:none; background:${C.primary}; color:#fff; font-size:13.5px; font-weight:600; cursor:pointer; white-space:nowrap; transition: background-color .15s ease; }
        .au-primary:hover:not(:disabled) { background:${C.primaryHover}; }
        .au-primary:disabled { opacity:.7; cursor:not-allowed; }
        .au-ghost { padding:11px 20px; border-radius:999px; border:1px solid ${C.border}; background:#fff; color:${C.ink}; font-size:13.5px; font-weight:600; cursor:pointer; }

        .au-table { width:100%; border-collapse:separate; border-spacing:0; }
        .au-table th { position:sticky; top:0; z-index:1; background:#fff; padding:14px 16px; text-align:left; font-size:11.5px; font-weight:600; color:${C.inkFaint}; white-space:nowrap; border-bottom:1px solid ${C.border}; }
        .au-table td { padding:12px 16px; font-size:13px; color:${C.ink}; border-bottom:1px solid ${C.border}; vertical-align:middle; }
        .au-table tbody tr { cursor:pointer; transition: background-color .12s ease; }
        .au-table tbody tr:hover { background:${C.bg}; }
        .au-icon-btn { width:32px; height:32px; border-radius:10px; border:none; background:transparent; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition: background-color .15s ease; }
        .au-icon-btn.is-primary { color:${C.primary}; }
        .au-icon-btn.is-primary:hover { background:${C.primarySoft}; }
        .au-icon-btn.is-red { color:${C.red}; }
        .au-icon-btn.is-red:hover { background:${C.redSoft}; }
        .au-icon-btn.is-green { color:${C.green}; }
        .au-icon-btn.is-green:hover { background:${C.greenSoft}; }

        .au-label { font-size:12px; font-weight:600; color:${C.inkMuted}; display:block; margin-bottom:6px; }
        .au-input { width:100%; box-sizing:border-box; padding:11px 16px; border-radius:12px; border:1.5px solid ${C.border}; background:#fff; font-size:13.5px; color:${C.ink}; outline:none; transition: border-color .15s ease; }
        .au-input:focus { border-color:${C.primary}; }
        .au-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        @keyframes auSpin { to { transform:rotate(360deg); } }

        @media (max-width: 1024px) {
          .au-wrap { height:auto; }
        }
        @media (max-width: 520px) {
          .au-grid-2 { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="au-wrap">
        {/* Header + role filters */}
        <div className="au-card" style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 700, color: C.ink, margin: 0 }}>Utilisateurs</h1>
              <div style={{ fontSize: 13, color: C.inkMuted }}>
                {users.length} comptes · <span style={{ color: C.green, fontWeight: 600 }}>{activeCount} actifs</span>
              </div>
            </div>
            <button className="au-primary" onClick={() => setShowAdd(true)}>
              <UserPlus size={17} /> Nouveau compte
            </button>
          </div>

          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 2 }}>
            {ALL_FILTER_ROLES.map(r => {
              const on = filterRole === r;
              return (
                <button key={r} className="au-chip" onClick={() => setFilterRole(r)}
                  style={{ background: on ? C.primary : C.bg, color: on ? '#fff' : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                  {r === 'all' ? 'Tous' : roleLabels[r]}
                  <span className="au-count" style={{ background: on ? 'rgba(255,255,255,0.2)' : '#fff', color: on ? '#fff' : C.inkMuted }}>{countFor(r)}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Table */}
        <div className="au-card" style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
            {isLoading ? (
              <div style={{ textAlign: 'center', padding: 48, color: C.inkFaint }}>
                <Loader2 size={28} style={{ animation: 'auSpin 1s linear infinite', marginBottom: 8 }} />
                <p style={{ fontSize: 14, margin: 0 }}>Chargement…</p>
              </div>
            ) : (
              <table className="au-table m-cards">
                <thead>
                  <tr>{['Utilisateur', 'Email', 'Téléphone', 'Rôle', 'Statut', ''].map(h => <th key={h}>{h}</th>)}</tr>
                </thead>
                <tbody>
                  {filtered.map(user => {
                    const color = roleColors[user.role] || C.inkMuted;
                    return (
                      <tr key={user.id} onClick={() => setSelected(user)}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 34, height: 34, borderRadius: '50%', background: `${color}14`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, flexShrink: 0 }}>
                              {user.firstName?.[0]}{user.lastName?.[0]}
                            </div>
                            <span style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{user.firstName} {user.lastName}</span>
                          </div>
                        </td>
                        <td style={{ color: C.inkMuted }}>{user.email}</td>
                        <td style={{ color: C.inkMuted, whiteSpace: 'nowrap' }}>{user.phone || '—'}</td>
                        <td style={{ whiteSpace: 'nowrap', color, fontWeight: 600, fontSize: 12.5 }}>{roleLabels[user.role]}</td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: user.isActive ? C.green : C.inkFaint, whiteSpace: 'nowrap' }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: user.isActive ? C.green : C.border }} />
                            {user.isActive ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            <button className="au-icon-btn is-primary" title="Voir le profil" aria-label="Voir le profil" onClick={() => setSelected(user)}>
                              <Eye size={15} />
                            </button>
                            <button className={`au-icon-btn ${user.isActive ? 'is-red' : 'is-green'}`} title={user.isActive ? 'Désactiver' : 'Activer'} aria-label={user.isActive ? 'Désactiver' : 'Activer'}
                              onClick={() => toggleActive(user.id, user.isActive)}>
                              <Power size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
            {!isLoading && filtered.length === 0 && (
              <div style={{ textAlign: 'center', padding: '48px 20px', color: C.inkFaint }}>
                <SearchX size={34} style={{ marginBottom: 10 }} />
                <p style={{ fontSize: 14, margin: 0 }}>Aucun utilisateur trouvé</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User detail modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Profil utilisateur">
        {selected && (() => {
          const color = roleColors[selected.role] || C.inkMuted;
          return (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ width: 64, height: 64, borderRadius: '50%', background: `${color}14`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, fontWeight: 700, margin: '0 auto 10px' }}>
                  {selected.firstName?.[0]}{selected.lastName?.[0]}
                </div>
                <h3 style={{ fontSize: 24, letterSpacing: -0.6, lineHeight: 1.2, fontWeight: 700, color: C.ink, margin: '0 0 4px' }}>{selected.firstName} {selected.lastName}</h3>
                <span style={{ fontSize: 13, fontWeight: 600, color }}>{roleLabels[selected.role]}</span>
              </div>
              <div style={{ background: C.bg, borderRadius: 14, padding: '4px 16px' }}>
                {([
                  [Mail, 'Email', selected.email],
                  [Phone, 'Téléphone', selected.phone || '—'],
                  [ShieldCheck, 'Statut', selected.isActive ? 'Actif' : 'Inactif'],
                ] as [React.ElementType, string, string][]).map(([Icon, k, v], i) => (
                  <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', borderTop: i ? `1px solid ${C.border}` : 'none', fontSize: 13.5 }}>
                    <Icon size={15} color={C.primary} />
                    <span style={{ color: C.inkMuted }}>{k}</span>
                    <span style={{ marginLeft: 'auto', fontWeight: 600, color: C.ink, textAlign: 'right' }}>{v}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => { toggleActive(selected.id, selected.isActive); setSelected(null); }}
                style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, border: 'none', borderRadius: 999, background: selected.isActive ? C.redSoft : C.greenSoft, color: selected.isActive ? C.red : C.green, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                <Power size={16} /> {selected.isActive ? 'Désactiver le compte' : 'Activer le compte'}
              </button>
            </div>
          );
        })()}
      </Modal>

      {/* Add user modal */}
      <Modal isOpen={showAdd} onClose={closeAdd} title="Créer un compte">
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div>
            <label className="au-label">Rôle *</label>
            <select className="au-input" value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value as Role }))}>
              {CREATABLE_ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
          </div>

          <div className="au-grid-2">
            <div>
              <label className="au-label">Prénom *</label>
              <input className="au-input" value={newUser.firstName} onChange={e => setNewUser(p => ({ ...p, firstName: e.target.value }))} />
            </div>
            <div>
              <label className="au-label">Nom</label>
              <input className="au-input" value={newUser.lastName} onChange={e => setNewUser(p => ({ ...p, lastName: e.target.value }))} />
            </div>
          </div>

          <div>
            <label className="au-label">Email *</label>
            <input className="au-input" type="email" value={newUser.email} onChange={e => setNewUser(p => ({ ...p, email: e.target.value }))} />
          </div>

          <div>
            <label className="au-label">Téléphone</label>
            <input className="au-input" value={newUser.phone} onChange={e => setNewUser(p => ({ ...p, phone: e.target.value }))} placeholder="+224 6xx xx xx xx" />
          </div>

          <div>
            <label className="au-label">Mot de passe *</label>
            <div style={{ position: 'relative' }}>
              <input className="au-input" style={{ paddingRight: 44 }} type={showPwd ? 'text' : 'password'} value={newUser.password} onChange={e => setNewUser(p => ({ ...p, password: e.target.value }))} />
              <button type="button" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.primary, display: 'flex', padding: 0 }}>
                {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {ROLE_TO_FACILITY_TYPE[newUser.role] && (
            <div>
              <label className="au-label">Établissement *</label>
              {loadingFac ? (
                <div style={{ padding: 10, fontSize: 13, color: C.inkFaint }}>Chargement…</div>
              ) : (
                <select className="au-input" value={newUser.facilityId} onChange={e => setNewUser(p => ({ ...p, facilityId: e.target.value }))}
                  style={{ borderColor: !newUser.facilityId ? C.primary : undefined }}>
                  <option value="">Sélectionner un établissement</option>
                  {facilities.map(f => <option key={f.id} value={f.id}>{f.name} ({f.address})</option>)}
                </select>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button className="au-primary" onClick={handleAddUser} disabled={submitting} style={{ flex: 1, justifyContent: 'center' }}>
              <UserPlus size={16} /> {submitting ? 'Création…' : 'Créer le compte'}
            </button>
            <button className="au-ghost" onClick={closeAdd}>Annuler</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
