import React from 'react';
import { Siren, HeartPulse, Flame, CarFront, ShieldAlert, Waves } from 'lucide-react';
import { DashTheme } from '../layout/DashboardLayout';
import { AlertPriority, AlertType } from '../../types';

/** Shared look of the citizen pages: title row, folder cards, file-style table (cz-), alert form (ca-), list + map (nf-). */
export const INK = '#0f172a';
export const MUTED = '#64748b';
export const FAINT = '#94a3b8';
export const LINE = '#e2e8f0';

export const typeIcons: Record<AlertType, React.ElementType> = {
  medical: HeartPulse,
  fire: Flame,
  accident: CarFront,
  violence: ShieldAlert,
  flood: Waves,
  other: Siren,
};

export const priorities: { value: AlertPriority; label: string }[] = [
  { value: 'medium',   label: 'Modérée' },
  { value: 'high',     label: 'Élevée' },
  { value: 'critical', label: 'Critique' },
];

/** Status or priority: coloured dot and label, no background. */
export const Tag = ({ color, children }: { color: string; children: React.ReactNode }) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12.5, fontWeight: 600, color, whiteSpace: 'nowrap' }}>
    <span style={{ width: 7, height: 7, borderRadius: '50%', background: color, flexShrink: 0 }} />
    {children}
  </span>
);

export function CitizenStyles({ theme }: { theme: DashTheme }) {
  return (
    <style>{`
      .cz-head { display:flex; align-items:center; justify-content:space-between; gap:16px; padding:14px 0 18px; border-bottom:1px solid ${LINE}; flex-wrap:wrap; }
      .cz-title { display:flex; align-items:center; gap:14px; }
      .cz-title h1 { font-size:26px; font-weight:700; color:${theme.primary}; margin:0; letter-spacing:-0.4px; }
      .cz-sq { width:38px; height:38px; border-radius:10px; border:none; display:inline-flex; align-items:center; justify-content:center; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
      .cz-sq.is-fill { background:${theme.primary}; color:#fff; }
      .cz-sq.is-fill:hover { background:${theme.primaryHover}; }
      .cz-sq.is-line { background:#fff; color:${FAINT}; border:1px solid ${LINE}; }
      .cz-sq.is-line:hover { color:${theme.primary}; border-color:${theme.primary}; }
      .cz-sos { display:inline-flex; align-items:center; gap:8px; flex-shrink:0; height:46px; padding:0 22px; border:none; border-radius:999px; background:#dc2626; color:#fff; font-family:inherit; font-size:17px; font-weight:800; letter-spacing:1px; cursor:pointer; transition: background-color .15s ease; }
      .cz-sos:hover { background:#b91c1c; }
      .cz-sos:focus-visible { outline:3px solid #fca5a5; outline-offset:2px; }
      .cz-label { display:flex; align-items:center; justify-content:space-between; margin:26px 0 16px; font-size:12px; font-weight:700; letter-spacing:1.4px; color:${MUTED}; }

      .cz-quick { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:18px; padding-top:13px; max-width:980px; }
      .cz-folder { --c:${theme.primary}; position:relative; display:flex; align-items:center; gap:14px; min-height:92px; padding:16px 18px; border:none; border-radius:0 14px 14px 14px; background:var(--c); font-family:inherit; text-align:left; cursor:pointer; transition: filter .18s ease; }
      .cz-folder::before { content:''; position:absolute; left:0; top:-12px; width:42%; height:13px; border-radius:10px 10px 0 0; background:inherit; }
      .cz-folder::after { content:''; position:absolute; left:42%; top:-12px; width:16px; height:13px; background:inherit; clip-path: polygon(0 0, 0 100%, 100% 100%); }
      .cz-folder:hover { filter:brightness(0.92); }
      .cz-folder.is-dim { opacity:.5; transition: opacity .18s ease, filter .18s ease; }
      .cz-folder.is-dim:hover { opacity:.8; filter:none; }
      .cz-folder.is-static { cursor:default; filter:none; }
      .cz-count { margin-left:auto; font-size:26px; font-weight:700; color:#fff; line-height:1; }
      .cz-ico { width:40px; height:40px; border-radius:50%; background:#fff; color:var(--c); display:flex; align-items:center; justify-content:center; flex-shrink:0; }
      .cz-name { font-size:14px; font-weight:700; color:#fff; }
      .cz-hint { font-size:11.5px; color:rgba(255,255,255,0.85); margin-top:2px; }

      .cz-table { width:100%; border-collapse:collapse; }
      .cz-table th { padding:0 14px 12px; text-align:left; font-size:10.5px; font-weight:600; letter-spacing:1px; color:${FAINT}; text-transform:uppercase; white-space:nowrap; }
      .cz-table td { padding:13px 14px; font-size:13px; color:${MUTED}; border-top:1px solid ${LINE}; white-space:nowrap; }
      .cz-table tbody tr { cursor:pointer; transition: background-color .12s ease; }
      .cz-table tbody tr:hover { background:${theme.primarySoft}; }
      .cz-file { display:flex; align-items:center; gap:12px; color:${INK}; font-weight:600; max-width:320px; }
      .cz-file span:last-child { overflow:hidden; text-overflow:ellipsis; }
      .cz-badge { width:26px; height:26px; border-radius:7px; display:inline-flex; align-items:center; justify-content:center; color:#fff; flex-shrink:0; }
      .cz-ellipsis { display:block; max-width:240px; overflow:hidden; text-overflow:ellipsis; }

      @media (max-width: 1100px) { .cz-quick { grid-template-columns:repeat(2, minmax(0, 1fr)); row-gap:30px; } }
      @media (max-width: 760px) {
        .cz-hide-sm { display:none; }
        .cz-title h1 { font-size:21px; }
        .cz-quick { column-gap:12px; }
        .cz-quick .cz-folder { flex-wrap:wrap; align-content:center; gap:10px; padding:14px; }
        .cz-quick .cz-folder > span:not([class]) { flex:1; }
        .cz-quick .cz-folder > .cz-name { order:3; flex:0 0 100%; }
      }

      .ca-types { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:26px 16px; padding-top:13px; }
      .ca-types .cz-folder { min-height:70px; padding:12px 16px; }
      .ca-page { max-width:860px; margin:0 auto; }
      .ca-cols { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:22px 28px; margin-top:28px; }
      .ca-wide { grid-column:1 / -1; }
      .ca-q { display:block; margin-bottom:10px; font-size:14px; font-weight:600; color:${INK}; }
      .ca-select { appearance:none; cursor:pointer; padding-right:38px; text-overflow:ellipsis;
        background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='7'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%2364748b' stroke-width='1.6' fill='none'/%3E%3C/svg%3E"); background-repeat:no-repeat; background-position:right 14px center; }
      .ca-opts { display:flex; gap:10px; flex-wrap:wrap; }
      .ca-opt { flex:1; min-width:90px; height:46px; display:inline-flex; align-items:center; justify-content:center; gap:8px; border:1px solid ${LINE}; border-radius:12px; background:#fff; color:${MUTED}; font-family:inherit; font-size:13px; font-weight:600; cursor:pointer; transition: background-color .15s ease, border-color .15s ease, color .15s ease; }
      .ca-opt:hover { border-color:var(--c); color:var(--c); }
      .ca-opt.is-on { background:var(--c); border-color:var(--c); color:#fff; }
      .ca-input { width:100%; box-sizing:border-box; padding:12px 14px; border:1px solid ${LINE}; border-radius:12px; background:#fff; font-family:inherit; font-size:14px; color:${INK}; outline:none; transition: border-color .15s ease; }
      .ca-input:focus { border-color:${theme.primary}; }
      .ca-input::placeholder { color:${FAINT}; }
      .ca-send { display:inline-flex; align-items:center; justify-content:center; gap:10px; width:100%; height:54px; margin-top:24px; border:none; border-radius:12px; background:${theme.primary}; color:#fff; font-family:inherit; font-size:15px; font-weight:700; cursor:pointer; transition: background-color .15s ease; }
      .ca-send:hover:not(:disabled) { background:${theme.primaryHover}; }
      .ca-send:disabled { opacity:.6; cursor:not-allowed; }
      .ca-spin { animation: caSpin 1s linear infinite; }
      @keyframes caSpin { to { transform:rotate(360deg); } }
      @media (max-width: 900px) { .ca-cols { grid-template-columns:1fr; } }
      @media (max-width: 760px) {
        .ca-types { grid-template-columns:repeat(2, minmax(0, 1fr)); column-gap:12px; }
        .ca-types .cz-folder { padding:14px 12px; gap:10px; }
      }

      .nf-page { height:100%; min-height:600px; display:flex; flex-direction:column; }
      .nf-types { display:grid; grid-template-columns:repeat(5, minmax(0, 1fr)); gap:14px; padding:13px 0 0; margin:20px 0; flex-shrink:0; }
      .nf-types .cz-folder { min-height:60px; padding:10px 14px; gap:10px; }
      .nf-types .cz-ico { width:34px; height:34px; }
      .nf-types .cz-name { font-size:13px; }
      .nf-split { flex:1; min-height:0; display:grid; grid-template-columns:340px minmax(0, 1fr); gap:24px; }
      .nf-list { min-height:0; overflow-y:auto; }
      .nf-list-head { position:sticky; top:0; z-index:1; display:flex; align-items:center; justify-content:space-between; gap:10px; padding:0 12px 12px; background:#fff; font-size:14px; font-weight:600; color:${INK}; }
      .nf-row { display:flex; align-items:center; gap:12px; width:100%; padding:13px 12px; border:none; border-top:1px solid ${LINE}; background:transparent; font-family:inherit; text-align:left; cursor:pointer; transition: background-color .12s ease; }
      .nf-row:hover, .nf-row.is-on { background:${theme.primarySoft}; }
      .nf-meta { display:flex; flex-wrap:wrap; gap:3px 12px; margin-top:3px; font-size:12px; color:${MUTED}; }
      .nf-meta span { display:inline-flex; align-items:center; gap:4px; }
      .nf-dist { flex-shrink:0; text-align:right; font-size:12.5px; font-weight:600; color:${MUTED}; }
      .nf-empty { padding:32px 12px; border-top:1px solid ${LINE}; text-align:center; font-size:13px; color:${FAINT}; }
      .nf-map { min-height:0; border:1px solid ${LINE}; border-radius:16px; overflow:hidden; }
      .nf-bar { flex-shrink:0; display:flex; align-items:center; justify-content:space-between; gap:16px; margin-top:16px; padding-top:16px; border-top:1px solid ${LINE}; }
      .nf-bar .ca-send { width:auto; margin:0; padding:0 26px; height:48px; flex-shrink:0; }
      @media (max-width: 900px) {
        .nf-page { height:auto; min-height:0; }
        .nf-types { display:flex; overflow-x:auto; }
        .nf-types .cz-folder { flex:0 0 160px; }
        .nf-split { display:flex; flex-direction:column; }
        .nf-map { order:-1; height:260px; flex-shrink:0; }
        .nf-list { overflow:visible; }
        .nf-bar { position:sticky; bottom:-24px; z-index:5; padding:12px 0; background:#fff; }
      }
    `}</style>
  );
}
