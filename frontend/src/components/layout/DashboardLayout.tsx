import React, { createContext, useContext, useState } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard, Siren, Users, Building2, BarChart3, LogOut, Search, Menu, X, UserRound,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';
import NotificationBell from './NotificationBell';
import AlertLoadError from '../common/AlertLoadError';

export const DASH = {
  primary: '#0369A1',
  primaryHover: '#075985',
  primarySoft: '#e0f2fe',
  bg: '#eef2f6',
  card: '#ffffff',
  ink: '#0f172a',
  inkMuted: '#64748b',
  inkFaint: '#94a3b8',
  border: '#e2e8f0',
};

export type DashTheme = { primary: string; primaryHover: string; primarySoft: string };

/** Accent colour per service: police blue, hospital green, fire red. */
export const SERVICE_THEMES: Record<'default' | 'police' | 'hospital' | 'fire', DashTheme> = {
  default:  { primary: '#0369A1', primaryHover: '#075985', primarySoft: '#e0f2fe' },
  police:   { primary: '#0369A1', primaryHover: '#075985', primarySoft: '#e0f2fe' },
  hospital: { primary: '#047857', primaryHover: '#065f46', primarySoft: '#d1fae5' },
  fire:     { primary: '#b91c1c', primaryHover: '#991b1b', primarySoft: '#fee2e2' },
};

export function themeForRole(role?: string): DashTheme {
  if (role === 'police' || role === 'admin_police') return SERVICE_THEMES.police;
  if (role === 'hospital' || role === 'admin_hospital') return SERVICE_THEMES.hospital;
  if (role === 'fire' || role === 'admin_fire') return SERVICE_THEMES.fire;
  return SERVICE_THEMES.default;
}

export const ROLE_LABELS: Record<string, string> = {
  admin: 'Super Admin',
  admin_police: 'Admin Police',
  admin_hospital: 'Admin Hôpital',
  admin_fire: 'Admin Pompiers',
  police: 'Agent de Police',
  hospital: 'Personnel Médical',
  fire: 'Sapeur-Pompier',
  responder: 'Secouriste',
  citizen: 'Citoyen',
};

const ThemeContext = createContext<DashTheme>(SERVICE_THEMES.default);
/** Accent colours of the current shell (depends on the signed-in user's service). */
export const useDashTheme = () => useContext(ThemeContext);

type NavItem = { path: string; label: string; icon: React.ElementType };

function serviceAdminNav(base: string): NavItem[] {
  return [
    { path: `/${base}/dashboard`, label: 'Tableau de bord', icon: LayoutDashboard },
    { path: `/${base}/profile`, label: 'Profil', icon: UserRound },
  ];
}

const navByRole: Record<string, NavItem[]> = {
  admin: [
    { path: '/admin/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/admin/alerts', label: 'Alertes', icon: Siren },
    { path: '/admin/users', label: 'Utilisateurs', icon: Users },
    { path: '/admin/facilities', label: 'Établissements', icon: Building2 },
    { path: '/admin/stats', label: 'Statistiques', icon: BarChart3 },
  ],
  admin_police: serviceAdminNav('admin-police'),
  admin_hospital: serviceAdminNav('admin-hospital'),
  admin_fire: serviceAdminNav('admin-fire'),
  police: [
    { path: '/police/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/police/incidents', label: 'Incidents', icon: Siren },
    { path: '/police/profile', label: 'Profil', icon: UserRound },
  ],
  hospital: [
    { path: '/hospital/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/hospital/urgences', label: 'Urgences', icon: Siren },
    { path: '/hospital/profile', label: 'Profil', icon: UserRound },
  ],
  fire: [
    { path: '/fire/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { path: '/fire/interventions', label: 'Interventions', icon: Siren },
    { path: '/fire/profile', label: 'Profil', icon: UserRound },
  ],
};

/** True for anything rendered inside the dashboard shell (lets PageLayout skip its own navbar). */
export const InShellContext = createContext(false);

type Slots = { search: HTMLElement | null; actions: HTMLElement | null };
const SlotsContext = createContext<Slots>({ search: null, actions: null });

interface DashboardTopbarProps {
  /** Extra controls rendered in the top bar, before the notification bell. */
  actions?: React.ReactNode;
  search?: string;
  onSearch?: (value: string) => void;
  placeholder?: string;
}

/**
 * Lets a page put its own search field and buttons in the persistent top bar.
 * Rendered through portals so the shell itself never re-mounts between pages.
 */
export function DashboardTopbar({ actions, search, onSearch, placeholder = 'Rechercher…' }: DashboardTopbarProps) {
  const slots = useContext(SlotsContext);
  return (
    <>
      {onSearch && slots.search && createPortal(
        <div className="dl-search">
          <input value={search ?? ''} onChange={e => onSearch(e.target.value)} placeholder={placeholder} aria-label="Rechercher" />
          <Search size={16} />
        </div>,
        slots.search,
      )}
      {actions && slots.actions && createPortal(actions, slots.actions)}
    </>
  );
}

/**
 * Full-height app shell: blue sidebar on the left, top bar and content on the right.
 * Used as a layout route: it stays mounted while the pages inside (<Outlet />) change,
 * so navigating between them does not flash. On desktop the content is sized to the
 * viewport so each page fits on one screen.
 */
export default function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchSlot, setSearchSlot] = useState<HTMLElement | null>(null);
  const [actionsSlot, setActionsSlot] = useState<HTMLElement | null>(null);

  if (!user) return null;
  const items = navByRole[user.role] || [];
  const theme = themeForRole(user.role);

  const go = (path: string) => { navigate(path); setMobileOpen(false); };
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="dl-shell">
      <style>{`
        .dl-shell { height:100vh; height:100dvh; display:flex; background-color:${theme.primary}; background-image:linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px); background-size:40px 40px; font-family:Inter, sans-serif; overflow:hidden; }

        /* ── Sidebar: rounded icon rail + label column; the active label is a tab joined to the content ── */
        .dl-side { position:relative; width:244px; flex-shrink:0; display:flex; flex-direction:column; padding:12px 0 12px 12px; color:#fff; }
        .dl-side::before { content:''; position:absolute; left:12px; top:12px; bottom:12px; width:56px; border-radius:28px; background:rgba(255,255,255,0.14); pointer-events:none; }
        .dl-brand { position:relative; display:flex; align-items:center; gap:10px; padding:16px 16px 0 70px; }
        .dl-nav { display:flex; flex-direction:column; gap:6px; margin-top:40px; flex:1; }
        .dl-item { position:relative; display:grid; grid-template-columns:56px 1fr; align-items:center; height:46px; padding:0; border:none; background:transparent; color:#fff; font-family:inherit; cursor:pointer; text-align:left; }
        .dl-item-ico { display:flex; justify-content:center; opacity:.9; }
        .dl-item-label { position:relative; height:100%; display:flex; align-items:center; margin-left:12px; padding:0 18px; border-radius:23px 0 0 23px; font-size:14px; font-weight:600; transition: background-color .15s ease, color .15s ease; }
        .dl-item:hover .dl-item-label { background:rgba(255,255,255,0.08); }
        .dl-item.is-active::before { content:''; position:absolute; left:-12px; top:10px; bottom:10px; width:4px; border-radius:0 3px 3px 0; background:#fff; }
        .dl-item.is-active .dl-item-ico { opacity:1; }
        .dl-item.is-active .dl-item-label { background:${DASH.bg}; color:${theme.primary}; font-weight:700; }
        .dl-item.is-active .dl-item-label::before, .dl-item.is-active .dl-item-label::after { content:''; position:absolute; right:0; width:20px; height:20px; background:transparent; pointer-events:none; }
        .dl-item.is-active .dl-item-label::before { top:-20px; border-bottom-right-radius:20px; box-shadow:8px 8px 0 8px ${DASH.bg}; }
        .dl-item.is-active .dl-item-label::after { bottom:-20px; border-top-right-radius:20px; box-shadow:8px -8px 0 8px ${DASH.bg}; }
        .dl-logout { margin-bottom:6px; }

        .dl-main { flex:1; min-width:0; display:flex; flex-direction:column; background:${DASH.bg}; border-radius:28px 0 0 28px; overflow:hidden; position:relative; z-index:0; }
        .dl-top { flex-shrink:0; display:flex; align-items:center; gap:12px; padding:16px 20px; }
        .dl-search-slot { flex:1; min-width:0; display:flex; }
        .dl-search { position:relative; flex:1; max-width:380px; }
        .dl-search input { width:100%; box-sizing:border-box; padding:11px 44px 11px 18px; border-radius:999px; border:1px solid transparent; background:#fff; font-size:13px; color:${DASH.ink}; outline:none; }
        .dl-search input:focus { border-color:${theme.primary}; }
        .dl-search svg { position:absolute; right:16px; top:50%; transform:translateY(-50%); color:${DASH.inkMuted}; pointer-events:none; }
        .dl-pill { margin-left:auto; display:flex; align-items:center; gap:10px; padding:6px 6px 6px 10px; border-radius:999px; background:${theme.primary}; }
        .dl-avatar { width:36px; height:36px; border-radius:50%; background:${theme.primary}; color:#fff; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:700; flex-shrink:0; }
        .dl-user { display:flex; align-items:center; gap:10px; padding:4px 14px 4px 4px; border-radius:999px; background:#fff; }
        .dl-user-text { line-height:1.2; }
        .dl-user-name { font-size:13.5px; font-weight:700; color:${DASH.ink}; white-space:nowrap; }
        .dl-user-role { font-size:11.5px; font-weight:600; color:${theme.primary}; white-space:nowrap; }
        @media (max-width: 640px) { .dl-user-text { display:none; } .dl-user { padding:0; background:transparent; } .dl-avatar { background:#fff; color:${theme.primary}; } }
        .dl-burger { display:none; width:40px; height:40px; border-radius:12px; border:none; background:#fff; color:${theme.primary}; align-items:center; justify-content:center; cursor:pointer; flex-shrink:0; }

        .dl-notice { flex-shrink:0; padding:0 20px 14px; }
        .dl-notice:empty { display:none; }
        .dl-content { flex:1; min-height:0; padding:0 20px 20px; overflow:auto; }
        .dl-page { height:100%; animation: dlFade .22s ease both; }
        @keyframes dlFade { from { opacity:0; } to { opacity:1; } }

        @media (max-width: 1024px) {
          .dl-shell { height:auto; min-height:100vh; overflow:visible; background:${DASH.bg}; background-image:none; }
          .dl-side { position:fixed; inset:0 auto 0 0; z-index:300; background-color:${theme.primary}; background-image:linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px); background-size:40px 40px; transform:translateX(-100%); transition: transform .25s ease; }
          .dl-side.is-open { transform:none; }
          .dl-item.is-active .dl-item-label { border-radius:23px; margin-right:12px; }
          .dl-item.is-active .dl-item-label::before, .dl-item.is-active .dl-item-label::after { display:none; }
          .dl-backdrop { position:fixed; inset:0; background:rgba(15,23,42,0.45); z-index:250; }
          .dl-main { border-radius:0; overflow:visible; }
          .dl-burger { display:flex; }
          .dl-content { padding:0 12px 16px; }
          .dl-notice { padding:0 12px 12px; }
          .dl-top { padding:12px; }
          .dl-brand { gap:8px; padding:16px 4px 0 66px; white-space:nowrap; }
        }
        @media (max-width: 640px) {
          .dl-top { flex-wrap:wrap; }
          .dl-search-slot { order:3; flex:1 0 100%; }
          .dl-search-slot:empty { display:none; }
          .dl-search { max-width:none; }
        }
      `}</style>

      {mobileOpen && <div className="dl-backdrop" onClick={() => setMobileOpen(false)} />}

      {/* ── Sidebar ── */}
      <aside className={`dl-side ${mobileOpen ? 'is-open' : ''}`}>
        <div className="dl-brand">
          <div style={{ width: 38, height: 38, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <Logo size={28} shadow={false} />
          </div>
          <div style={{ lineHeight: 1.15 }}>
            <div style={{ fontSize: 16, fontWeight: 700 }}>SOS VIE</div>
            <div style={{ fontSize: 9, letterSpacing: 2.5, opacity: 0.75 }}>GUINÉE</div>
          </div>
          <button className="dl-burger" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu" style={{ marginLeft: 'auto', background: 'transparent', color: '#fff' }}>
            <X size={20} />
          </button>
        </div>

        <nav className="dl-nav">
          {items.map(({ path, label, icon: Icon }) => {
            const active = location.pathname === path;
            return (
              <button key={path} className={`dl-item ${active ? 'is-active' : ''}`} onClick={() => go(path)} aria-current={active ? 'page' : undefined}>
                <span className="dl-item-ico"><Icon size={19} strokeWidth={1.9} /></span>
                <span className="dl-item-label">{label}</span>
              </button>
            );
          })}
        </nav>

        <button className="dl-item dl-logout" onClick={handleLogout}>
          <span className="dl-item-ico"><LogOut size={18} /></span>
          <span className="dl-item-label">Déconnexion</span>
        </button>
      </aside>

      {/* ── Main ── */}
      <div className="dl-main">
        <header className="dl-top">
          <button className="dl-burger" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu">
            <Menu size={20} />
          </button>
          <div ref={setSearchSlot} className="dl-search-slot" />
          <div className="dl-pill">
            <div ref={setActionsSlot} style={{ display: 'contents' }} />
            <NotificationBell />
            <div className="dl-user">
              <div className="dl-avatar">{user.firstName?.[0]}{user.lastName?.[0]}</div>
              <div className="dl-user-text">
                <div className="dl-user-name">{user.firstName} {user.lastName}</div>
                <div className="dl-user-role">{ROLE_LABELS[user.role] || user.role}</div>
              </div>
            </div>
          </div>
        </header>

        <ThemeContext.Provider value={theme}>
        <InShellContext.Provider value>
        <SlotsContext.Provider value={{ search: searchSlot, actions: actionsSlot }}>
          <div className="dl-notice"><AlertLoadError /></div>
          <div className="dl-content">
            {/* Re-keyed per page so only the content fades in, never the shell */}
            <div key={location.pathname} className="dl-page">
              <Outlet />
            </div>
          </div>
        </SlotsContext.Provider>
        </InShellContext.Provider>
        </ThemeContext.Provider>
      </div>
    </div>
  );
}
