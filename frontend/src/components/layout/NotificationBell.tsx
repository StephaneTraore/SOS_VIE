import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Bell, BellOff, Siren, Ambulance, Activity, CheckCircle2, Send, Info, TriangleAlert, CheckCheck,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import { useBroadcasts } from '../../context/BroadcastContext';
import { Alert, AlertStatus, BroadcastCategory, Role } from '../../types';
import { themeForRole } from './DashboardLayout';

type NotifKind = 'new_alert' | 'status_update' | 'assigned';
type NotifGroup = 'alert' | 'broadcast';
type Tab = 'all' | NotifGroup;

const TABS: { key: Tab; label: string }[] = [
  { key: 'all', label: 'Toutes' },
  { key: 'alert', label: 'Alertes' },
  { key: 'broadcast', label: 'Annonces' },
];

interface NotifItem {
  id: string;
  kind: NotifKind;
  group: NotifGroup;
  title: string;
  subtitle: string;
  eventTime: number;
  alertId: string;
  href: string;
  icon: React.ElementType;
  accent: string;
}

const serviceForRole = (role: Role): Alert['service'] | null => {
  if (role === 'police' || role === 'admin_police') return 'police';
  if (role === 'hospital' || role === 'admin_hospital') return 'hospital';
  if (role === 'fire' || role === 'admin_fire') return 'fire';
  return null;
};

const alertHrefForRole = (role: Role): string => {
  switch (role) {
    case 'citizen': return '/citizen/history';
    case 'responder': return '/responder/alerts';
    case 'admin': return '/admin/alerts';
    case 'admin_police': return '/admin-police/dashboard';
    case 'admin_hospital': return '/admin-hospital/dashboard';
    case 'admin_fire': return '/admin-fire/dashboard';
    case 'police': return '/police/incidents';
    case 'hospital': return '/hospital/urgences';
    case 'fire': return '/fire/interventions';
    default: return '/';
  }
};

const statusLabel: Record<AlertStatus, string> = {
  pending: 'En attente',
  assigned: 'Assignée',
  in_progress: 'En cours',
  resolved: 'Résolue',
  cancelled: 'Annulée',
};

const INK = '#0f172a';
const MUTED = '#64748b';
const FAINT = '#94a3b8';
const LINE = '#e2e8f0';
const STRIP = '#f1f5f9';
const RED = '#dc2626';

const statusIcon: Record<AlertStatus, React.ElementType> = {
  pending: Send,
  assigned: Ambulance,
  in_progress: Activity,
  resolved: CheckCircle2,
  cancelled: BellOff,
};

function formatRelative(isoLike: string | number): string {
  const t = typeof isoLike === 'number' ? isoLike : new Date(isoLike).getTime();
  const diffMs = Date.now() - t;
  const s = Math.round(diffMs / 1000);
  if (s < 45) return 'à l’instant';
  const m = Math.round(s / 60);
  if (m < 60) return `il y a ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `il y a ${h} h`;
  const d = Math.round(h / 24);
  if (d < 7) return `il y a ${d} j`;
  return new Date(t).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' });
}

const broadcastIcon: Record<BroadcastCategory, React.ElementType> = {
  info: Info,
  warning: TriangleAlert,
  danger: Siren,
};

export default function NotificationBell() {
  const { user } = useAuth();
  const { alerts, refreshAlerts } = useAlerts();
  const { broadcasts, refresh: refreshBroadcasts } = useBroadcasts();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<Tab>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  const storageKey = user ? `sosvie:notifs:${user.id}:lastSeen` : null;
  const [lastSeen, setLastSeen] = useState<number>(() => {
    if (!storageKey) return 0;
    const raw = localStorage.getItem(storageKey);
    return raw ? parseInt(raw, 10) || 0 : 0;
  });

  useEffect(() => {
    if (!storageKey) return;
    const raw = localStorage.getItem(storageKey);
    setLastSeen(raw ? parseInt(raw, 10) || 0 : 0);
  }, [storageKey]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onEsc = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onEsc);
    };
  }, [open]);

  // Refresh when opening the panel
  useEffect(() => {
    if (open) {
      refreshAlerts().catch(() => {});
      refreshBroadcasts().catch(() => {});
    }
  }, [open, refreshAlerts, refreshBroadcasts]);

  // Background poll (every 60s) while user is signed in
  useEffect(() => {
    if (!user) return;
    const id = window.setInterval(() => {
      refreshAlerts().catch(() => {});
      refreshBroadcasts().catch(() => {});
    }, 60000);
    return () => window.clearInterval(id);
  }, [user, refreshAlerts, refreshBroadcasts]);

  const notifications: NotifItem[] = useMemo(() => {
    if (!user) return [];
    const role = user.role;
    const svc = serviceForRole(role);
    const href = alertHrefForRole(role);
    const theme = themeForRole(role);
    const statusAccent: Record<AlertStatus, string> = {
      pending: '#d97706',
      assigned: theme.primary,
      in_progress: theme.primary,
      resolved: '#16a34a',
      cancelled: MUTED,
    };
    const broadcastAccent: Record<BroadcastCategory, string> = {
      info: theme.primary,
      warning: '#d97706',
      danger: RED,
    };
    const items: NotifItem[] = [];

    for (const a of alerts) {
      const tUpdated = new Date(a.updatedAt || a.createdAt).getTime();

      if (role === 'citizen') {
        if (a.citizen.id !== user.id) continue;
        if (a.status === 'pending') continue; // no update yet
        items.push({
          id: `${a.id}:${a.status}`,
          kind: a.status === 'assigned' ? 'assigned' : 'status_update',
          group: 'alert',
          title: `Alerte « ${a.title} »`,
          subtitle: `Statut: ${statusLabel[a.status]}`,
          eventTime: tUpdated,
          alertId: a.id,
          href,
          icon: statusIcon[a.status],
          accent: statusAccent[a.status],
        });
        continue;
      }

      // Services / service admins: only their service
      if (svc && a.service !== svc) continue;

      // Focus on items that require attention
      if (a.status === 'pending') {
        items.push({
          id: `${a.id}:new`,
          kind: 'new_alert',
          group: 'alert',
          title: `Nouvelle alerte: ${a.title}`,
          subtitle: `${a.location.city || a.location.address || 'Localisation inconnue'}`,
          eventTime: new Date(a.createdAt).getTime(),
          alertId: a.id,
          href,
          icon: Siren,
          accent: RED,
        });
      } else if (a.status === 'assigned' || a.status === 'in_progress') {
        items.push({
          id: `${a.id}:${a.status}`,
          kind: 'status_update',
          group: 'alert',
          title: `${a.title}`,
          subtitle: `Statut: ${statusLabel[a.status]}`,
          eventTime: tUpdated,
          alertId: a.id,
          href,
          icon: statusIcon[a.status],
          accent: statusAccent[a.status],
        });
      }
    }

    // Broadcasts visible to everyone (including citizens)
    for (const b of broadcasts) {
      items.push({
        id: `broadcast:${b.id}`,
        kind: 'status_update',
        group: 'broadcast',
        title: b.title,
        subtitle: b.message.length > 80 ? `${b.message.slice(0, 80)}…` : b.message,
        eventTime: new Date(b.createdAt).getTime(),
        alertId: b.id,
        href: user.role === 'citizen' ? '/citizen/dashboard' : href,
        icon: broadcastIcon[b.category],
        accent: broadcastAccent[b.category],
      });
    }

    items.sort((x, y) => y.eventTime - x.eventTime);
    return items.slice(0, 30);
  }, [alerts, broadcasts, user]);

  const unreadCount = useMemo(
    () => notifications.filter(n => n.eventTime > lastSeen).length,
    [notifications, lastSeen]
  );

  const markAllRead = () => {
    const now = Date.now();
    if (storageKey) localStorage.setItem(storageKey, String(now));
    setLastSeen(now);
  };

  const onItemClick = (n: NotifItem) => {
    markAllRead();
    setOpen(false);
    navigate(n.href);
  };

  if (!user) return null;

  const theme = themeForRole(user.role);
  const countFor = (t: Tab) => notifications.filter(n => (t === 'all' || n.group === t) && n.eventTime > lastSeen).length;
  const visible = tab === 'all' ? notifications : notifications.filter(n => n.group === tab);

  return (
    <div ref={containerRef} style={{ position: 'relative' }}>
      <style>{`
        .nb-bell { position:relative; width:38px; height:38px; border-radius:50%; border:none; background:#fff; color:${theme.primary}; display:flex; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; transition: background-color .15s ease; }
        .nb-bell:hover, .nb-bell.is-open { background:${theme.primarySoft}; }
        .nb-badge { position:absolute; top:-4px; right:-4px; min-width:18px; height:18px; padding:0 5px; border-radius:999px; background:${RED}; color:#fff; font-size:10px; font-weight:700; line-height:1; display:flex; align-items:center; justify-content:center; border:2px solid #fff; }

        .nb-panel { position:absolute; top:calc(100% + 12px); right:0; width:390px; max-width:calc(100vw - 24px); max-height:min(72vh, 540px); display:flex; flex-direction:column; z-index:200; transform-origin:top right; border-radius:20px; filter: drop-shadow(0 18px 40px rgba(15,23,42,0.16)); }
        .nb-tabs { display:flex; align-items:stretch; background:${STRIP}; border-radius:20px 20px 0 0; padding:0; }
        .nb-tab { position:relative; flex:1; display:inline-flex; align-items:center; justify-content:center; gap:7px; height:50px; border:none; background:transparent; color:${MUTED}; font-family:inherit; font-size:14px; font-weight:600; cursor:pointer; border-radius:20px 20px 0 0; transition: color .15s ease; }
        .nb-tab:hover { color:${INK}; }
        .nb-tab.is-active { background:#fff; color:${INK}; font-weight:700; }
        .nb-tab.is-active::after { content:''; position:absolute; left:50%; bottom:8px; width:44px; height:3px; margin-left:-22px; border-radius:3px; background:${theme.primary}; }
        .nb-tab.is-active .nb-corner { position:absolute; bottom:0; width:20px; height:20px; background:transparent; pointer-events:none; }
        .nb-tab.is-active .nb-corner.l { left:-20px; border-bottom-right-radius:20px; box-shadow:8px 8px 0 8px #fff; }
        .nb-tab.is-active .nb-corner.r { right:-20px; border-bottom-left-radius:20px; box-shadow:-8px 8px 0 8px #fff; }
        .nb-tab:first-child .nb-corner.l { display:none; }
        .nb-count { min-width:18px; height:18px; padding:0 5px; border-radius:999px; font-size:10.5px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; background:${theme.primary}; color:#fff; }
        .nb-read { width:44px; flex-shrink:0; border:none; background:transparent; color:${MUTED}; display:flex; align-items:center; justify-content:center; cursor:pointer; border-radius:0 20px 0 0; transition: color .15s ease; }
        .nb-read:hover:not(:disabled) { color:${theme.primary}; }
        .nb-read:disabled { opacity:.4; cursor:default; }

        .nb-body { flex:1; min-height:0; overflow-y:auto; background:#fff; border-radius:0 0 20px 20px; padding:6px 0; }
        .nb-item { display:flex; gap:14px; align-items:center; width:100%; padding:14px 20px; border:none; background:transparent; font-family:inherit; text-align:left; cursor:pointer; transition: background-color .12s ease; }
        .nb-item:hover { background:#f8fafc; }
        .nb-li { position:relative; }
        .nb-li + .nb-li::before { content:''; position:absolute; top:0; left:20px; right:20px; height:1px; background:${LINE}; }
        .nb-ico { width:42px; height:42px; border-radius:50%; display:flex; align-items:center; justify-content:center; flex-shrink:0; }
        .nb-title { font-size:14px; color:${INK}; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .nb-sub { font-size:12.5px; color:${FAINT}; margin-top:3px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .nb-time { display:flex; flex-direction:column; align-items:flex-end; gap:6px; flex-shrink:0; font-size:11.5px; color:${FAINT}; white-space:nowrap; align-self:flex-start; padding-top:3px; }
        .nb-dot { width:8px; height:8px; border-radius:50%; background:${theme.primary}; }
        .nb-empty { padding:44px 20px; text-align:center; color:${MUTED}; font-size:13px; }
        @media (max-width: 640px) {
          .nb-panel { position:fixed; top:72px; left:12px; right:12px; width:auto; max-width:none; }
          .nb-tab { gap:5px; font-size:13px; }
          .nb-read { width:38px; }
        }
      `}</style>

      <button
        type="button"
        className={`nb-bell${open ? ' is-open' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-label="Notifications"
        aria-expanded={open}
      >
        <Bell size={18} strokeWidth={2} />
        <AnimatePresence>
          {unreadCount > 0 && (
            <motion.span
              key="badge"
              className="nb-badge"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 500, damping: 20 }}
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </motion.span>
          )}
        </AnimatePresence>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-label="Notifications"
            className="nb-panel"
            initial={{ opacity: 0, y: -8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -6, scale: 0.98 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="nb-tabs" role="tablist">
              {TABS.map(t => {
                const n = countFor(t.key);
                return (
                  <button key={t.key} type="button" role="tab" aria-selected={tab === t.key}
                    className={`nb-tab${tab === t.key ? ' is-active' : ''}`} onClick={() => setTab(t.key)}>
                    <span className="nb-corner l" />
                    {t.label}
                    {n > 0 && <span className="nb-count">{n > 9 ? '9+' : n}</span>}
                    <span className="nb-corner r" />
                  </button>
                );
              })}
              <button type="button" className="nb-read" onClick={markAllRead} disabled={unreadCount === 0}
                title="Tout marquer comme lu" aria-label="Tout marquer comme lu">
                <CheckCheck size={18} />
              </button>
            </div>

            <div className="nb-body">
              {visible.length === 0 ? (
                <div className="nb-empty">
                  <BellOff size={30} color={FAINT} style={{ marginBottom: 10 }} />
                  <div style={{ fontWeight: 700, color: INK, marginBottom: 4 }}>Aucune notification</div>
                  <div style={{ fontSize: 12 }}>Vous serez averti ici dès qu'il y aura du nouveau.</div>
                </div>
              ) : (
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                  {visible.map(n => {
                    const unread = n.eventTime > lastSeen;
                    const Icon = n.icon;
                    return (
                      <li key={n.id} className="nb-li">
                        <button type="button" className="nb-item" onClick={() => onItemClick(n)}>
                          <span className="nb-ico" style={{ background: `${n.accent}14`, color: n.accent }}>
                            <Icon size={19} />
                          </span>
                          <span style={{ flex: 1, minWidth: 0 }}>
                            <span className="nb-title" style={{ display: 'block', fontWeight: unread ? 700 : 600 }}>{n.title}</span>
                            <span className="nb-sub" style={{ display: 'block' }}>{n.subtitle}</span>
                          </span>
                          <span className="nb-time">
                            {formatRelative(n.eventTime)}
                            {unread && <span className="nb-dot" />}
                          </span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
