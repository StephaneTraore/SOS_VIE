import React, { useState, useEffect, useCallback } from 'react';
import toast from 'react-hot-toast';
import {
  Shield, Hospital, Flame, Siren, Users, Megaphone, UserPlus, Eye, EyeOff, Power, MapPin, User as UserIcon,
  Clock, Inbox, Loader2, Check, UserCheck, Mail, Phone, CalendarDays, ShieldCheck, Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import { DashboardTopbar, DASH, useDashTheme } from '../../components/layout/DashboardLayout';
import Modal from '../../components/common/Modal';
import { StatusBadge, PriorityBadge } from '../../components/common/StatusBadge';
import BroadcastCenter from '../../components/admin/BroadcastCenter';
import { User, Alert } from '../../types';
import { userService } from '../../services/userService';
import { timeAgo, priorityColors, priorityLabels, statusColors, statusLabels, alertTypeLabels, alertTypeColors } from '../../utils/helpers';

const BASE = { ...DASH, green: '#16a34a', greenSoft: '#dcfce7', red: '#dc2626', redSoft: '#fee2e2', amber: '#d97706' };

const CONFIG: Record<string, { color: string; light: string; Icon: React.ElementType; label: string; roleLabel: string; role: string }> = {
  admin_police:   { color: '#1e40af', light: '#dbeafe', Icon: Shield,   label: 'Administration Police',   roleLabel: 'Agent de Police',   role: 'police' },
  admin_hospital: { color: '#047857', light: '#d1fae5', Icon: Hospital, label: 'Administration Hôpital',  roleLabel: 'Personnel Médical', role: 'hospital' },
  admin_fire:     { color: '#b91c1c', light: '#fee2e2', Icon: Flame,    label: 'Administration Pompiers', roleLabel: 'Sapeur-Pompier',    role: 'fire' },
};

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', password: '', confirmPassword: '' };

type Tab = 'alerts' | 'agents' | 'broadcasts';

export default function ServiceAdminPage() {
  const { user } = useAuth();
  const { alerts, assignAlert } = useAlerts();
  const cfg = CONFIG[user?.role || ''] || CONFIG.admin_police;
  const C = { ...BASE, ...useDashTheme() };

  const [tab, setTab] = useState<Tab>('alerts');
  const [agents, setAgents] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [selected, setSelected] = useState<User | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [showPwd, setShowPwd] = useState(false);
  const [saving, setSaving] = useState(false);

  // Alert assignment
  const [assignTarget, setAssignTarget] = useState<Alert | null>(null);
  const [selectedAgentId, setSelectedAgentId] = useState('');

  const q = search.trim().toLowerCase();
  const serviceAlerts = alerts.filter(a => a.service === cfg.role);
  const pendingAlerts = serviceAlerts.filter(a => a.status === 'pending');
  const activeAlerts = serviceAlerts.filter(a => a.status !== 'resolved' && a.status !== 'cancelled');

  const filteredAlerts = (filterStatus === 'all' ? serviceAlerts
    : filterStatus === 'active' ? activeAlerts
    : serviceAlerts.filter(a => a.status === filterStatus))
    .filter(a => !q || a.title.toLowerCase().includes(q) || a.location.address.toLowerCase().includes(q));

  const loadAgents = useCallback(async () => {
    setLoading(true);
    try {
      setAgents(await userService.getAll());
    } catch (err: any) {
      toast.error(err?.message || 'Erreur de chargement');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAgents(); }, [loadAgents]);

  const activeAgents = agents.filter(u => u.isActive);
  const filteredAgents = agents.filter(u => !q || `${u.firstName} ${u.lastName} ${u.email} ${u.phone}`.toLowerCase().includes(q));

  const handleToggle = async (u: User) => {
    try {
      const updated = await userService.toggleActive(u.id, !u.isActive);
      setAgents(prev => prev.map(x => x.id === updated.id ? updated : x));
      toast.success(`Compte ${updated.isActive ? 'activé' : 'désactivé'}`);
      if (selected?.id === updated.id) setSelected(updated);
    } catch (err: any) {
      toast.error(err?.message || 'Erreur de mise à jour');
    }
  };

  const closeCreate = () => { setShowCreate(false); setForm(emptyForm); setShowPwd(false); };

  const handleCreate = async () => {
    if (!form.firstName || !form.lastName) return toast.error('Prénom et nom requis');
    if (!form.email && !form.phone) return toast.error('Email ou téléphone requis');
    if (form.password.length < 8) return toast.error('Mot de passe : 8 caractères minimum');
    if (form.password !== form.confirmPassword) return toast.error('Les mots de passe ne correspondent pas');
    setSaving(true);
    try {
      const created = await userService.create({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email || undefined,
        phone: form.phone || undefined,
        password: form.password,
        role: cfg.role,
      });
      setAgents(prev => [created, ...prev]);
      toast.success(`Compte ${cfg.roleLabel} créé`);
      closeCreate();
    } catch (err: any) {
      toast.error(err?.message || 'Erreur lors de la création');
    } finally {
      setSaving(false);
    }
  };

  const closeAssign = () => { setAssignTarget(null); setSelectedAgentId(''); };

  const handleAssign = () => {
    if (!assignTarget || !selectedAgentId) return toast.error('Sélectionnez un agent');
    const agent = agents.find(u => u.id === selectedAgentId);
    assignAlert(assignTarget.id, selectedAgentId, agent);
    toast.success(`Alerte assignée à ${agent?.firstName} ${agent?.lastName}`);
    closeAssign();
  };

  const alertTabs = [
    { value: 'all', label: 'Toutes', count: serviceAlerts.length },
    { value: 'active', label: 'Actives', count: activeAlerts.length },
    { value: 'pending', label: 'En attente', count: pendingAlerts.length },
    { value: 'assigned', label: 'Assignées', count: serviceAlerts.filter(a => a.status === 'assigned').length },
    { value: 'resolved', label: 'Clôturées', count: serviceAlerts.filter(a => a.status === 'resolved').length },
  ];

  const tabs: { v: Tab; l: string; Icon: React.ElementType; badge?: number }[] = [
    { v: 'alerts', l: 'Alertes', Icon: Siren, badge: pendingAlerts.length },
    { v: 'agents', l: 'Agents', Icon: Users, badge: agents.length },
    { v: 'broadcasts', l: 'Annonces', Icon: Megaphone },
  ];

  const card: React.CSSProperties = { background: '#fff', borderRadius: 20 };
  const avatar = (u: User, size = 34) => (
    <div style={{ width: size, height: size, borderRadius: '50%', background: cfg.light, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.36, fontWeight: 700, flexShrink: 0 }}>
      {u.firstName?.[0]}{u.lastName?.[0]}
    </div>
  );

  return (
    <>
      <DashboardTopbar
        search={search}
        onSearch={tab === 'broadcasts' ? undefined : setSearch}
        placeholder={tab === 'agents' ? 'Rechercher un agent…' : 'Rechercher une alerte…'}
        actions={
          <button onClick={() => setShowCreate(true)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 999, border: '1.5px dashed rgba(255,255,255,0.7)', background: 'transparent', color: '#fff', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
            <UserPlus size={15} /> Nouvel agent
          </button>
        }
      />
      <style>{`
        .sa-wrap { height:100%; display:flex; flex-direction:column; gap:14px; min-height:0; }
        .sa-tab { display:inline-flex; align-items:center; gap:7px; padding:8px 16px; border-radius:999px; border:none; font-size:13px; cursor:pointer; white-space:nowrap; transition: background-color .15s ease, color .15s ease; }
        .sa-chip { display:inline-flex; align-items:center; gap:6px; padding:7px 12px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; white-space:nowrap; flex-shrink:0; transition: background-color .15s ease, color .15s ease; }
        .sa-count { font-size:11px; padding:1px 7px; border-radius:999px; }
        .sa-item { display:flex; align-items:center; gap:14px; padding:14px 18px; border-bottom:1px solid ${C.border}; }
        .sa-tag { display:inline-flex; align-items:center; gap:7px; font-size:12.5px; font-weight:600; white-space:nowrap; }
        .sa-tag i { width:7px; height:7px; border-radius:50%; flex-shrink:0; }
        .sa-meta { display:flex; gap:14px; flex-wrap:wrap; font-size:12px; color:${C.inkFaint}; }
        .sa-meta span { display:inline-flex; align-items:center; gap:4px; }
        .sa-ellipsis { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .sa-primary { display:inline-flex; align-items:center; justify-content:center; gap:8px; padding:10px 18px; border-radius:999px; border:none; background:${C.primary}; color:#fff; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; transition: background-color .15s ease; }
        .sa-primary:hover:not(:disabled) { background:${C.primaryHover}; }
        .sa-primary:disabled { opacity:.6; cursor:not-allowed; }
        .sa-ghost { padding:10px 18px; border-radius:999px; border:1px solid ${C.border}; background:#fff; color:${C.ink}; font-size:13px; font-weight:600; cursor:pointer; white-space:nowrap; }
        .sa-table { width:100%; border-collapse:separate; border-spacing:0; }
        .sa-table th { position:sticky; top:0; z-index:1; background:#fff; padding:14px 16px; text-align:left; font-size:11.5px; font-weight:600; color:${C.inkFaint}; white-space:nowrap; border-bottom:1px solid ${C.border}; }
        .sa-table td { padding:12px 16px; font-size:13px; color:${C.ink}; border-bottom:1px solid ${C.border}; vertical-align:middle; }
        .sa-table tbody tr { cursor:pointer; transition: background-color .12s ease; }
        .sa-table tbody tr:hover { background:${C.bg}; }
        .sa-icon-btn { width:32px; height:32px; border-radius:10px; border:none; background:transparent; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition: background-color .15s ease; }
        .sa-icon-btn.is-primary { color:${C.primary}; }
        .sa-icon-btn.is-primary:hover { background:${C.primarySoft}; }
        .sa-icon-btn.is-red { color:${C.red}; }
        .sa-icon-btn.is-red:hover { background:${C.redSoft}; }
        .sa-icon-btn.is-green { color:${C.green}; }
        .sa-icon-btn.is-green:hover { background:${C.greenSoft}; }
        .sa-label { font-size:12px; font-weight:600; color:${C.inkMuted}; display:block; margin-bottom:6px; }
        .sa-input { width:100%; box-sizing:border-box; padding:11px 16px; border-radius:12px; border:1.5px solid ${C.border}; background:#fff; font-size:13.5px; color:${C.ink}; outline:none; transition: border-color .15s ease; }
        .sa-input:focus { border-color:${C.primary}; }
        .sa-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }
        @keyframes saSpin { to { transform:rotate(360deg); } }
        @media (max-width: 1024px) { .sa-wrap { height:auto; } }
        @media (max-width: 640px) {
          .sa-wrap h1.sa-ellipsis { white-space:normal; font-size:19px !important; }
          .sa-tabs { width:100%; box-sizing:border-box; }
          .sa-tab { flex:1; justify-content:center; gap:5px; padding:9px 8px; font-size:12.5px; }
          .sa-tab svg { display:none; }
          .sa-item { flex-wrap:wrap; row-gap:10px; }
          .sa-item > div:not(.sa-badges) { flex:1 1 80% !important; }
          .sa-badges { margin-left:18px; }
          .sa-item > button { margin-left:auto; }
          .sa-grid-2 { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="sa-wrap">
        {/* Header — same colour and grid as the sidebar */}
        <div style={{
          borderRadius: 20, padding: '18px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14, flexWrap: 'wrap', color: '#fff',
          backgroundColor: C.primary,
          backgroundImage: 'linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
            <div style={{ width: 50, height: 50, borderRadius: '50%', background: '#fff', color: C.primary, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <cfg.Icon size={23} />
            </div>
            <div style={{ minWidth: 0 }}>
              <h1 className="sa-ellipsis" style={{ fontSize: 22, fontWeight: 700, margin: '0 0 8px' }}>{user?.facilityName || cfg.label}</h1>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 15, fontWeight: 600 }}>
                  <UserIcon size={16} /> {user?.firstName} {user?.lastName}
                </span>
                <span style={{ padding: '4px 12px', borderRadius: 999, background: '#fff', color: C.primary, fontSize: 12.5, fontWeight: 700 }}>
                  {cfg.label}
                </span>
              </div>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 10 }}>
            {[
              { v: pendingAlerts.length, l: 'En attente' },
              { v: activeAgents.length, l: 'Agents actifs' },
            ].map(s => (
              <div key={s.l} style={{ padding: '8px 16px', borderRadius: 14, background: 'rgba(255,255,255,0.14)', textAlign: 'center', minWidth: 92 }}>
                <div style={{ fontSize: 20, fontWeight: 700, lineHeight: 1.2 }}>{s.v}</div>
                <div style={{ fontSize: 12, opacity: 0.8 }}>{s.l}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Main card with tabs */}
        <div style={{ ...card, flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap', padding: '12px 14px', borderBottom: `1px solid ${C.border}` }}>
            <div className="sa-tabs" style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 999, background: C.bg }}>
              {tabs.map(({ v, l, Icon, badge }) => {
                const on = tab === v;
                return (
                  <button key={v} className="sa-tab" onClick={() => setTab(v)}
                    style={{ background: on ? C.primary : 'transparent', color: on ? '#fff' : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                    <Icon size={15} /> {l}
                    {badge !== undefined && badge > 0 && (
                      <span className="sa-count" style={{ background: on ? 'rgba(255,255,255,0.2)' : '#fff', color: on ? '#fff' : C.inkMuted }}>{badge}</span>
                    )}
                  </button>
                );
              })}
            </div>
            {tab === 'agents' && (
              <button className="sa-primary" onClick={() => setShowCreate(true)}>
                <UserPlus size={16} /> Créer un compte {cfg.roleLabel}
              </button>
            )}
          </div>

          {/* ── Alerts ── */}
          {tab === 'alerts' && (
            <>
              <div style={{ display: 'flex', gap: 6, overflowX: 'auto', padding: '12px 18px', borderBottom: `1px solid ${C.border}` }}>
                {alertTabs.map(t => {
                  const on = filterStatus === t.value;
                  return (
                    <button key={t.value} className="sa-chip" onClick={() => setFilterStatus(t.value)}
                      style={{ background: on ? C.ink : C.bg, color: on ? '#fff' : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                      {t.label}
                      <span className="sa-count" style={{ background: on ? 'rgba(255,255,255,0.2)' : '#fff', color: on ? '#fff' : C.inkMuted }}>{t.count}</span>
                    </button>
                  );
                })}
              </div>
              <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
                {filteredAlerts.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '56px 20px', color: C.inkFaint }}>
                    <Inbox size={38} style={{ marginBottom: 12 }} />
                    <p style={{ fontSize: 15, fontWeight: 600, color: C.inkMuted, margin: 0 }}>Aucune alerte dans cette catégorie</p>
                  </div>
                ) : filteredAlerts.map(alert => (
                  <div key={alert.id} className="sa-item">
                    <span style={{ width: 4, alignSelf: 'stretch', borderRadius: 2, background: priorityColors[alert.priority], flexShrink: 0 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                        <span className="sa-ellipsis" style={{ fontSize: 14, fontWeight: 600, color: C.ink }}>{alert.title}</span>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, color: C.inkMuted, flexShrink: 0 }}>
                          <span style={{ width: 7, height: 7, borderRadius: '50%', background: alertTypeColors[alert.type] }} />
                          {alertTypeLabels[alert.type]}
                        </span>
                      </div>
                      <div className="sa-meta">
                        <span><MapPin size={12} /> {alert.location.address}</span>
                        <span><UserIcon size={12} /> {alert.citizen.firstName} {alert.citizen.lastName}</span>
                        <span><Clock size={12} /> {timeAgo(alert.createdAt)}</span>
                        {alert.responder && (
                          <span style={{ color: cfg.color, fontWeight: 600 }}>
                            <UserCheck size={12} /> {alert.responder.firstName} {alert.responder.lastName}
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="sa-badges" style={{ display: 'flex', gap: 14, alignItems: 'center', flexShrink: 0 }}>
                      <span className="sa-tag" style={{ color: priorityColors[alert.priority] }}><i style={{ background: priorityColors[alert.priority] }} />{priorityLabels[alert.priority]}</span>
                      <span className="sa-tag" style={{ color: statusColors[alert.status] }}><i style={{ background: statusColors[alert.status] }} />{statusLabels[alert.status]}</span>
                    </div>
                    {alert.status === 'pending' && (
                      <button className="sa-primary" onClick={() => { setAssignTarget(alert); setSelectedAgentId(''); }}>Assigner</button>
                    )}
                    {alert.status === 'assigned' && (
                      <button className="sa-ghost" onClick={() => { setAssignTarget(alert); setSelectedAgentId(alert.responder?.id || ''); }}>Réassigner</button>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ── Agents ── */}
          {tab === 'agents' && (
            <div style={{ flex: 1, minHeight: 0, overflow: 'auto' }}>
              {loading ? (
                <div style={{ textAlign: 'center', padding: 48, color: C.inkFaint }}>
                  <Loader2 size={28} style={{ animation: 'saSpin 1s linear infinite', marginBottom: 8 }} />
                  <p style={{ fontSize: 14, margin: 0 }}>Chargement…</p>
                </div>
              ) : filteredAgents.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '56px 20px', color: C.inkFaint }}>
                  <Users size={38} style={{ marginBottom: 12 }} />
                  <p style={{ fontSize: 15, fontWeight: 600, color: C.inkMuted, margin: 0 }}>Aucun agent trouvé</p>
                  <p style={{ fontSize: 13, margin: '4px 0 0' }}>Créez le premier compte {cfg.roleLabel}</p>
                </div>
              ) : (
                <table className="sa-table m-cards">
                  <thead>
                    <tr>{['Agent', 'Contact', 'Statut', 'Créé', ''].map(h => <th key={h}>{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {filteredAgents.map(u => (
                      <tr key={u.id} onClick={() => setSelected(u)}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            {avatar(u)}
                            <div>
                              <div style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>{u.firstName} {u.lastName}</div>
                              <div style={{ fontSize: 12, color: C.inkFaint }}>{cfg.roleLabel}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ color: C.inkMuted }}>
                          <div>{u.email || '—'}</div>
                          <div style={{ fontSize: 12, color: C.inkFaint }}>{u.phone || '—'}</div>
                        </td>
                        <td>
                          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5, fontWeight: 600, color: u.isActive ? C.green : C.inkFaint, whiteSpace: 'nowrap' }}>
                            <span style={{ width: 7, height: 7, borderRadius: '50%', background: u.isActive ? C.green : C.border }} />
                            {u.isActive ? 'Actif' : 'Inactif'}
                          </span>
                        </td>
                        <td style={{ fontSize: 12, color: C.inkFaint, whiteSpace: 'nowrap' }}>{timeAgo(u.createdAt)}</td>
                        <td onClick={e => e.stopPropagation()}>
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            <button className="sa-icon-btn is-primary" title="Voir" aria-label="Voir" onClick={() => setSelected(u)}>
                              <Eye size={15} />
                            </button>
                            <button className={`sa-icon-btn ${u.isActive ? 'is-red' : 'is-green'}`} title={u.isActive ? 'Désactiver' : 'Activer'} aria-label={u.isActive ? 'Désactiver' : 'Activer'} onClick={() => handleToggle(u)}>
                              <Power size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}

          {/* ── Broadcasts ── */}
          {tab === 'broadcasts' && (
            <div style={{ flex: 1, minHeight: 0, overflow: 'auto', padding: 16, background: C.bg }}>
              <BroadcastCenter />
            </div>
          )}
        </div>
      </div>

      {/* Assign alert modal */}
      <Modal isOpen={!!assignTarget} onClose={closeAssign} title="Assigner l'alerte à un agent">
        {assignTarget && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ padding: 14, background: C.bg, borderRadius: 14 }}>
              <div style={{ fontSize: 14.5, fontWeight: 700, color: C.ink, marginBottom: 4 }}>{assignTarget.title}</div>
              <div style={{ fontSize: 13, color: C.inkMuted, marginBottom: 10 }}>{assignTarget.description}</div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
                <StatusBadge status={assignTarget.status} />
                <PriorityBadge priority={assignTarget.priority} />
              </div>
              <div className="sa-meta">
                <span><MapPin size={12} /> {assignTarget.location.address}</span>
                <span><UserIcon size={12} /> {assignTarget.citizen.firstName} {assignTarget.citizen.lastName}</span>
              </div>
            </div>

            <div>
              <label className="sa-label">Choisir un agent *</label>
              {activeAgents.length === 0 ? (
                <div style={{ padding: 20, textAlign: 'center', color: C.inkFaint, fontSize: 13, background: C.bg, borderRadius: 12 }}>
                  Aucun agent actif disponible
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
                  {activeAgents.map(agent => {
                    const on = selectedAgentId === agent.id;
                    return (
                      <button key={agent.id} type="button" aria-pressed={on} onClick={() => setSelectedAgentId(agent.id)}
                        style={{ padding: '7px 2px', border: 'none', background: 'transparent', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left' }}>
                        <span style={{ width: 22, height: 22, boxSizing: 'border-box', borderRadius: '50%', border: `1.5px solid ${on ? C.ink : C.inkFaint}`, background: on ? C.ink : 'transparent', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {on && <Check size={13} strokeWidth={3} />}
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div style={{ fontSize: 15, fontWeight: on ? 600 : 500, color: on ? C.ink : C.inkMuted }}>{agent.firstName} {agent.lastName}</div>
                          <div style={{ fontSize: 12, color: C.inkFaint }}>{agent.email || agent.phone || '—'}</div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button className="sa-primary" onClick={handleAssign} disabled={!selectedAgentId} style={{ flex: 1, padding: 12 }}>
                <Check size={16} strokeWidth={2.5} /> Confirmer l'assignation
              </button>
              <button className="sa-ghost" onClick={closeAssign} style={{ padding: '12px 18px' }}>Annuler</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Agent detail modal */}
      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Détails du compte">
        {selected && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 10 }}>{avatar(selected, 64)}</div>
              <h3 style={{ fontSize: 24, letterSpacing: -0.6, lineHeight: 1.2, fontWeight: 700, color: C.ink, margin: '0 0 4px' }}>{selected.firstName} {selected.lastName}</h3>
              <span style={{ fontSize: 13, fontWeight: 600, color: cfg.color }}>{cfg.roleLabel}</span>
            </div>
            <div style={{ background: C.bg, borderRadius: 14, padding: '4px 16px' }}>
              {([
                [Mail, 'Email', selected.email || '—'],
                [Phone, 'Téléphone', selected.phone || '—'],
                [CalendarDays, 'Créé', timeAgo(selected.createdAt)],
                [ShieldCheck, 'Statut', selected.isActive ? 'Actif' : 'Inactif'],
              ] as [React.ElementType, string, string][]).map(([Icon, k, v], i) => (
                <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 0', borderTop: i ? `1px solid ${C.border}` : 'none', fontSize: 13.5 }}>
                  <Icon size={15} color={C.primary} />
                  <span style={{ color: C.inkMuted }}>{k}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600, color: C.ink, textAlign: 'right' }}>{v}</span>
                </div>
              ))}
            </div>
            <button onClick={() => handleToggle(selected)}
              style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, border: 'none', borderRadius: 999, background: selected.isActive ? C.redSoft : C.greenSoft, color: selected.isActive ? C.red : C.green, fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
              <Power size={16} /> {selected.isActive ? 'Désactiver le compte' : 'Activer le compte'}
            </button>
          </div>
        )}
      </Modal>

      {/* Create agent modal */}
      <Modal isOpen={showCreate} onClose={closeCreate} title={`Créer un compte ${cfg.roleLabel}`}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: C.primarySoft, borderRadius: 12, fontSize: 13, color: C.primary }}>
            <Info size={15} style={{ flexShrink: 0 }} /> Ce compte aura accès aux alertes assignées — {cfg.label}
          </div>
          <div className="sa-grid-2">
            <div>
              <label className="sa-label">Prénom *</label>
              <input className="sa-input" value={form.firstName} onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))} />
            </div>
            <div>
              <label className="sa-label">Nom *</label>
              <input className="sa-input" value={form.lastName} onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))} />
            </div>
          </div>
          <div className="sa-grid-2">
            <div>
              <label className="sa-label">Email</label>
              <input className="sa-input" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
            </div>
            <div>
              <label className="sa-label">Téléphone</label>
              <input className="sa-input" type="tel" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} placeholder="+224 6xx xx xx xx" />
            </div>
          </div>
          <div>
            <label className="sa-label">Mot de passe *</label>
            <div style={{ position: 'relative' }}>
              <input className="sa-input" style={{ paddingRight: 44 }} type={showPwd ? 'text' : 'password'} value={form.password}
                onChange={e => setForm(p => ({ ...p, password: e.target.value }))} placeholder="Minimum 8 caractères" />
              <button type="button" onClick={() => setShowPwd(v => !v)} aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                style={{ position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.primary, display: 'flex', padding: 0 }}>
                {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>
          <div>
            <label className="sa-label">Confirmer le mot de passe *</label>
            <input className="sa-input" type="password" value={form.confirmPassword} onChange={e => setForm(p => ({ ...p, confirmPassword: e.target.value }))}
              style={{ borderColor: form.confirmPassword && form.confirmPassword !== form.password ? C.red : undefined }} />
            {form.confirmPassword && form.password === form.confirmPassword && (
              <p style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: C.green, fontWeight: 600, margin: '6px 0 0' }}>
                <Check size={13} strokeWidth={3} /> Mots de passe identiques
              </p>
            )}
          </div>
          <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
            <button className="sa-primary" onClick={handleCreate} disabled={saving} style={{ flex: 1, padding: 12 }}>
              <UserPlus size={16} /> {saving ? 'Création…' : 'Créer le compte'}
            </button>
            <button className="sa-ghost" onClick={closeCreate} style={{ padding: '12px 18px' }}>Annuler</button>
          </div>
        </div>
      </Modal>
    </>
  );
}
