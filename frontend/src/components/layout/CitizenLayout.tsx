import React, { createContext, useContext, useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { House, MapPin, History, UserRound, Siren, Search, Menu, X, Phone, LogOut, ArrowUpRight, LayoutDashboard, Map as MapIcon } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../common/Logo';
import NotificationBell from './NotificationBell';
import AlertLoadError from '../common/AlertLoadError';
import { InShellContext, themeForRole } from './DashboardLayout';

const INK = '#0f172a';
const MUTED = '#64748b';
const FAINT = '#94a3b8';
const FIELD = '#f1f5f9';

type Item = { path: string; label: string; icon: React.ElementType };

/** The main button is the role's key action; its page is not repeated in the menu. */
const MENUS: Record<'citizen' | 'responder', { main: Item; nav: Item[] }> = {
  citizen: {
    main: { path: '/citizen/alert', label: 'Lancer une alerte', icon: Siren },
    nav: [
      { path: '/citizen/dashboard', label: 'Accueil', icon: House },
      { path: '/citizen/nearby', label: 'Secours à proximité', icon: MapPin },
      { path: '/citizen/history', label: 'Historique', icon: History },
      { path: '/citizen/profile', label: 'Profil', icon: UserRound },
    ],
  },
  responder: {
    main: { path: '/responder/map', label: 'Ouvrir la carte', icon: MapIcon },
    nav: [
      { path: '/responder/dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
      { path: '/responder/alerts', label: 'Alertes actives', icon: Siren },
      { path: '/responder/profile', label: 'Profil', icon: UserRound },
    ],
  },
};

/** Top-bar search, only shown on pages that read it. */
const SEARCH_PATHS = ['/citizen/dashboard', '/citizen/history', '/responder/dashboard', '/responder/alerts', '/responder/map'];
const CitizenSearchContext = createContext<string>('');
export const useCitizenSearch = () => useContext(CitizenSearchContext);

/**
 * App shell for citizens and responders: white top bar (logo, search, notifications, user) over a blue
 * sidebar with a rounded top-right corner. Used as a layout route so it stays
 * mounted while the pages change.
 */
export default function CitizenLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [query, setQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setQuery(''); setMobileOpen(false); }, [pathname]);

  if (!user) return null;
  const theme = themeForRole(user.role);
  const role = user.role === 'responder' ? 'responder' : 'citizen';
  const { main, nav } = MENUS[role];
  const showSearch = SEARCH_PATHS.includes(pathname);
  const go = (path: string) => navigate(path);
  // In the top bar on desktop, above the page on phones: only one of the two is displayed
  const searchField = (className: string) => (
    <label className={className}>
      <Search size={16} />
      <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Rechercher une alerte…" aria-label="Rechercher une alerte" />
    </label>
  );

  return (
    <div className="cl-root">
      <style>{`
        .cl-root { height:100vh; height:100dvh; display:grid; grid-template-columns:250px 1fr; grid-template-rows:76px 1fr; background:#fff; font-family:Inter, sans-serif; overflow:hidden; }
        .cl-brand { display:flex; align-items:center; gap:10px; padding:0 26px; }
        .cl-brand-name { font-size:19px; font-weight:700; color:${theme.primary}; letter-spacing:-0.3px; white-space:nowrap; }
        .cl-top { display:flex; align-items:center; gap:16px; padding:0 32px 0 8px; min-width:0; }
        .cl-search { flex:0 1 420px; display:flex; align-items:center; gap:10px; height:42px; padding:0 16px; border-radius:999px; background:${FIELD}; color:${FAINT}; }
        .cl-search input { flex:1; min-width:0; border:none; background:transparent; outline:none; font-family:inherit; font-size:13.5px; color:${INK}; }
        .cl-search input::placeholder { color:${FAINT}; }
        .cl-right { margin-left:auto; display:flex; align-items:center; gap:14px; }
        .cl-user { display:flex; align-items:center; gap:10px; border:none; background:transparent; cursor:pointer; font-family:inherit; padding:0; }
        .cl-user-name { font-size:13.5px; color:${MUTED}; white-space:nowrap; }
        .cl-avatar { width:36px; height:36px; border-radius:50%; background:${theme.primary}; color:#fff; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; }
        .cl-burger { display:none; width:40px; height:40px; border:none; border-radius:12px; background:${FIELD}; color:${INK}; align-items:center; justify-content:center; cursor:pointer; }

        .cl-side { display:flex; flex-direction:column; padding:26px 22px 22px; color:#fff; border-radius:0 40px 0 0; background-color:${theme.primary}; background-image:linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px); background-size:40px 40px; min-height:0; overflow-y:auto; }
        .cl-cta { display:flex; align-items:center; justify-content:center; gap:8px; height:44px; border:none; border-radius:999px; background:#fff; color:${theme.primary}; font-family:inherit; font-size:13.5px; font-weight:700; cursor:pointer; transition: background-color .15s ease; }
        .cl-cta:hover { background:#eef2f7; }
        .cl-nav { display:flex; flex-direction:column; gap:4px; margin-top:34px; }
        .cl-item { display:flex; align-items:center; gap:14px; height:42px; padding:0 14px; border:none; border-radius:12px; background:transparent; color:rgba(255,255,255,0.78); font-family:inherit; font-size:14px; font-weight:500; cursor:pointer; text-align:left; transition: background-color .15s ease, color .15s ease; }
        .cl-item:hover { color:#fff; background:rgba(255,255,255,0.08); }
        .cl-item.is-active { color:#fff; font-weight:700; background:rgba(255,255,255,0.16); }
        .cl-foot { margin-top:auto; padding-top:24px; }
        .cl-foot-label { display:flex; align-items:center; gap:10px; font-size:11px; font-weight:700; letter-spacing:1.2px; color:rgba(255,255,255,0.75); margin-bottom:14px; }
        .cl-foot-label::after { content:''; flex:1; height:1px; background:rgba(255,255,255,0.3); }
        .cl-foot-row { display:flex; align-items:center; gap:10px; font-size:14px; font-weight:600; }
        .cl-foot-sub { font-size:11.5px; color:rgba(255,255,255,0.75); margin:4px 0 0 28px; }
        .cl-logout { display:inline-flex; align-items:center; gap:6px; margin-top:22px; border:none; background:transparent; color:#fff; font-family:inherit; font-size:13.5px; font-weight:600; cursor:pointer; padding:0; }
        .cl-logout:hover { text-decoration:underline; }

        .cl-main { min-width:0; min-height:0; overflow-y:auto; padding:10px 34px 34px; }
        .cl-page { height:100%; }
        .cl-main .ale-box { margin-bottom:10px; }
        .cl-search.is-mobile { display:none; }
        .cl-close { display:none; }
        .cl-scrim { display:none; }

        @media (max-width: 900px) {
          .cl-root { grid-template-columns:1fr; grid-template-rows:64px 1fr; }
          .cl-brand { padding:0 0 0 16px; }
          .cl-top { grid-column:1; grid-row:1; justify-self:end; padding:0 16px; }
          .cl-brand { grid-column:1; grid-row:1; }
          .cl-search, .cl-user-name { display:none; }
          .cl-search.is-mobile { display:flex; margin:2px 0 6px; }
          .cl-burger { display:inline-flex; }
          .cl-side { position:fixed; inset:0 auto 0 0; width:270px; z-index:300; border-radius:0 28px 28px 0; transform:translateX(-100%); transition: transform .25s ease; }
          .cl-side.is-open { transform:none; }
          .cl-close { display:inline-flex; align-self:flex-end; margin-bottom:12px; border:none; background:transparent; color:#fff; cursor:pointer; }
          .cl-scrim { display:block; position:fixed; inset:0; z-index:250; background:rgba(15,23,42,0.4); }
          .cl-page { height:auto; }
          .cl-main { grid-column:1; grid-row:2; padding:8px 16px 24px; }
        }
      `}</style>

      <div className="cl-brand">
        <Logo size={34} shadow={false} />
        <span className="cl-brand-name">SOS Vie</span>
      </div>

      <header className="cl-top">
        {showSearch && searchField('cl-search')}
        <div className="cl-right">
          <NotificationBell />
          <button type="button" className="cl-user" onClick={() => go(`/${role}/profile`)} aria-label="Mon profil">
            <span className="cl-user-name">{user.firstName} {user.lastName}</span>
            <span className="cl-avatar">{user.firstName?.[0]}{user.lastName?.[0]}</span>
          </button>
          <button type="button" className="cl-burger" onClick={() => setMobileOpen(true)} aria-label="Ouvrir le menu">
            <Menu size={20} />
          </button>
        </div>
      </header>

      {mobileOpen && <div className="cl-scrim" onClick={() => setMobileOpen(false)} />}
      <aside className={`cl-side${mobileOpen ? ' is-open' : ''}`}>
        <button type="button" className="cl-close" onClick={() => setMobileOpen(false)} aria-label="Fermer le menu">
          <X size={20} />
        </button>
        <button type="button" className="cl-cta" onClick={() => go(main.path)}>
          <main.icon size={17} /> {main.label}
        </button>

        <nav className="cl-nav">
          {nav.map(({ path, label, icon: Icon }) => {
            const active = pathname === path;
            return (
              <button key={path} type="button" className={`cl-item${active ? ' is-active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => go(path)}>
                <Icon size={18} /> {label}
              </button>
            );
          })}
        </nav>

        <div className="cl-foot">
          <div className="cl-foot-label">URGENCES</div>
          <div className="cl-foot-row"><Phone size={17} /> Numéro 18</div>
          <div className="cl-foot-sub">Appel gratuit, 24 h/24</div>
          <button type="button" className="cl-logout" onClick={() => { logout(); navigate('/login'); }}>
            <LogOut size={15} /> Déconnexion <ArrowUpRight size={14} />
          </button>
        </div>
      </aside>

      <main className="cl-main">
        <AlertLoadError />
        {showSearch && searchField('cl-search is-mobile')}
        <InShellContext.Provider value>
          <CitizenSearchContext.Provider value={query}>
            <div key={pathname} className="cl-page page-enter">
              <Outlet />
            </div>
          </CitizenSearchContext.Provider>
        </InShellContext.Provider>
      </main>
    </div>
  );
}
