import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer, BarChart, Bar, Cell, XAxis, Tooltip, ReferenceLine, LineChart, Line,
} from 'recharts';
import { Calendar, Megaphone, ArrowUpRight, ArrowDownRight, ChevronRight } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';
import { DashboardTopbar, DASH } from '../../components/layout/DashboardLayout';
import Modal from '../../components/common/Modal';
import BroadcastCenter from '../../components/admin/BroadcastCenter';
import { alertTypeLabels, alertTypeColors, statusColors, statusLabels } from '../../utils/helpers';
import { Alert, AlertType } from '../../types';

const MOCK_RESPONDERS = [
  { id: '2', name: 'Ibrahima Baldé', region: 'Conakry', active: 3, resolved: 24, status: 'active' },
  { id: '6', name: 'Fatou Coulibaly', region: 'Kindia', active: 1, resolved: 18, status: 'active' },
  { id: '7', name: 'Boubacar Soumah', region: "N'Zérékoré", active: 0, resolved: 11, status: 'idle' },
];

const C = {
  ...DASH,
  red: '#dc2626',
  amber: '#d97706',
  green: '#16a34a',
  barMuted: '#e2e8f0',
};

const DAY = 86_400_000;

/** Counts alerts per day over the last `days` days (oldest first). */
function perDay(alerts: Alert[], days: number, filter: (a: Alert) => boolean = () => true) {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const first = start.getTime() - (days - 1) * DAY;
  const buckets = Array.from({ length: days }, (_, i) => {
    const d = new Date(first + i * DAY);
    return { key: i, label: d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short' }), count: 0 };
  });
  for (const a of alerts) {
    if (!filter(a)) continue;
    const idx = Math.floor((new Date(a.createdAt).getTime() - first) / DAY);
    if (idx >= 0 && idx < days) buckets[idx].count++;
  }
  return buckets;
}

function pct(part: number, total: number) {
  return total ? Math.round((part / total) * 100) : 0;
}

function Ring({ value, color, label, sub }: { value: number; color: string; label: string; sub: string }) {
  const r = 30;
  const circ = 2 * Math.PI * r;
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
      <svg width="76" height="76" viewBox="0 0 76 76" style={{ flexShrink: 0 }}>
        <circle cx="38" cy="38" r={r} fill="none" stroke={C.barMuted} strokeWidth="9" />
        <circle cx="38" cy="38" r={r} fill="none" stroke={color} strokeWidth="9" strokeLinecap="round"
          strokeDasharray={`${(value / 100) * circ} ${circ}`} transform="rotate(-90 38 38)"
          style={{ transition: 'stroke-dasharray .6s ease' }} />
        <text x="38" y="43" textAnchor="middle" fontSize="15" fontWeight="700" fill={color}>{value}%</text>
      </svg>
      <div style={{ minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: C.ink }}>{label}</div>
        <div style={{ fontSize: 12, color: C.inkMuted }}>{sub}</div>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { alerts } = useAlerts();
  const [search, setSearch] = useState('');
  const [rightTab, setRightTab] = useState<'trend' | 'types'>('trend');
  const [broadcastOpen, setBroadcastOpen] = useState(false);
  const [listTab, setListTab] = useState<'alerts' | 'responders'>('alerts');

  const active = alerts.filter(a => a.status !== 'resolved' && a.status !== 'cancelled');
  const resolved = alerts.filter(a => a.status === 'resolved');
  const critical = alerts.filter(a => a.priority === 'critical' && a.status !== 'resolved');
  const pending = alerts.filter(a => a.status === 'pending');
  const handled = active.filter(a => a.status === 'assigned' || a.status === 'in_progress');

  const daily = useMemo(() => perDay(alerts, 14), [alerts]);
  const avg = daily.reduce((s, d) => s + d.count, 0) / daily.length;
  const maxDay = Math.max(...daily.map(d => d.count));
  const week = useMemo(() => perDay(alerts, 7), [alerts]);
  const today = week[week.length - 1].count;

  const kpis = [
    { label: 'Alertes actives', value: active.length, color: C.primary, series: perDay(alerts, 7, a => a.status !== 'resolved' && a.status !== 'cancelled') },
    { label: 'Critiques', value: critical.length, color: C.red, series: perDay(alerts, 7, a => a.priority === 'critical') },
    { label: 'En attente', value: pending.length, color: C.amber, series: perDay(alerts, 7, a => a.status === 'pending') },
    { label: 'Résolues', value: resolved.length, color: C.green, series: perDay(alerts, 7, a => a.status === 'resolved') },
  ];

  const byType = Object.entries(
    alerts.reduce((acc, a) => { acc[a.type] = (acc[a.type] || 0) + 1; return acc; }, {} as Record<string, number>),
  ).sort((a, b) => b[1] - a[1]);
  const maxType = Math.max(1, ...byType.map(([, n]) => n));

  const q = search.trim().toLowerCase();
  const recent = alerts
    .filter(a => !q || a.title.toLowerCase().includes(q) || alertTypeLabels[a.type].toLowerCase().includes(q))
    .slice(0, 5);

  const card: React.CSSProperties = { background: C.card, borderRadius: 20, padding: 18, minHeight: 0, display: 'flex', flexDirection: 'column' };
  const title: React.CSSProperties = { fontSize: 14, fontWeight: 700, color: C.ink, margin: 0 };
  const linkBtn: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 2, fontSize: 12, fontWeight: 600, color: C.primary, background: 'none', border: 'none', cursor: 'pointer', padding: 0 };

  return (
    <>
      <DashboardTopbar
      search={search}
      onSearch={setSearch}
      actions={
        <button onClick={() => setBroadcastOpen(true)}
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, padding: '9px 14px', borderRadius: 999, border: '1.5px dashed rgba(255,255,255,0.7)', background: 'transparent', color: '#fff', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }}>
          <Megaphone size={15} /> Annonce
        </button>
      }
      placeholder="Rechercher une alerte…"
      />
      <style>{`
        .ad-grid { height:100%; display:grid; grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); gap:16px; }
        .ad-col { display:flex; flex-direction:column; gap:16px; min-height:0; }
        .ad-kpis { display:grid; grid-template-columns: repeat(2, 1fr); gap:14px 28px; }
        .ad-rings { display:grid; grid-template-columns: repeat(3, 1fr); gap:16px; }
        .ad-tab { flex:1; padding:8px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
        .ad-item { display:flex; align-items:center; gap:12px; padding:9px 10px; margin:0 -10px; border-radius:10px; }
        .ad-item:hover { background:${C.bg}; }
        .ad-ellipsis { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        @media (max-width: 1024px) {
          .ad-grid { height:auto; grid-template-columns: minmax(0, 1fr); }
          .ad-col > section { flex:none !important; }
          .ad-chart { height:240px; flex:none !important; }
        }
        @media (max-width: 640px) {
          .ad-kpis { grid-template-columns: minmax(0, 1fr); }
          .ad-rings { grid-template-columns: minmax(0, 1fr); }
        }
      `}</style>

      <div className="ad-grid">
        {/* ── Left column ── */}
        <div className="ad-col">
          {/* Analytics */}
          <section style={{ ...card, flex: 1.4 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <h2 style={title}>Alertes reçues</h2>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 999, background: C.primary, color: '#fff', fontSize: 12, fontWeight: 600 }}>
                <Calendar size={13} /> 14 derniers jours
              </span>
            </div>
            <div className="ad-chart" style={{ flex: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={daily} margin={{ top: 12, right: 10, left: 10, bottom: 0 }} barCategoryGap="22%">
                  <XAxis dataKey="label" axisLine={false} tickLine={false} interval={1} tick={{ fontSize: 11, fill: C.inkMuted }} />
                  <Tooltip cursor={{ fill: 'rgba(3,105,161,0.06)' }} formatter={(v) => [v, 'Alertes']}
                    contentStyle={{ borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 12 }} />
                  <ReferenceLine y={avg} stroke={C.amber} strokeDasharray="6 5" strokeWidth={1.5} />
                  <Bar dataKey="count" radius={[6, 6, 0, 0]} minPointSize={4}>
                    {daily.map(d => (
                      <Cell key={d.key} fill={d.count > 0 && d.count === maxDay ? C.primary : d.count >= avg && d.count > 0 ? '#7cb8d8' : C.barMuted} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          {/* KPIs */}
          <section style={card}>
            <h2 style={{ ...title, marginBottom: 12 }}>Indicateurs</h2>
            <div className="ad-kpis">
              {kpis.map(k => {
                const s = k.series;
                const delta = s[s.length - 1].count - s[s.length - 2].count;
                const up = delta >= 0;
                return (
                  <div key={k.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ minWidth: 86 }}>
                      <div style={{ fontSize: 22, fontWeight: 700, color: C.ink, lineHeight: 1.1 }}>{k.value}</div>
                      <div style={{ fontSize: 12, color: C.inkMuted }}>{k.label}</div>
                    </div>
                    <div style={{ flex: 1, height: 36, minWidth: 0 }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={s}>
                          <Line type="monotone" dataKey="count" stroke={k.color} strokeWidth={2} dot={false} isAnimationActive={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2, padding: '3px 8px', borderRadius: 999, fontSize: 11, fontWeight: 600, background: C.primarySoft, color: C.primary, flexShrink: 0 }}>
                      {up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}{Math.abs(delta)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Rings */}
          <section style={card}>
            <h2 style={{ ...title, marginBottom: 12 }}>Performance</h2>
            <div className="ad-rings">
              <Ring value={pct(resolved.length, alerts.length)} color={C.green} label="Taux de résolution" sub={`${resolved.length} / ${alerts.length} alertes`} />
              <Ring value={pct(handled.length, active.length)} color={C.primary} label="Prises en charge" sub={`${handled.length} / ${active.length} actives`} />
              <Ring value={pct(critical.length, active.length)} color={C.red} label="Part critique" sub={`${critical.length} critiques`} />
            </div>
          </section>
        </div>

        {/* ── Right column ── */}
        <div className="ad-col">
          {/* Overview with toggle */}
          <section style={{ ...card, flex: 1.15 }}>
            <h2 style={{ ...title, marginBottom: 12 }}>Vue d'ensemble</h2>
            <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: C.bg, marginBottom: 12 }}>
              {([['trend', 'Évolution'], ['types', 'Par type']] as const).map(([v, l]) => (
                <button key={v} className="ad-tab" onClick={() => setRightTab(v)}
                  style={{ background: rightTab === v ? C.primary : 'transparent', color: rightTab === v ? '#fff' : C.inkMuted, fontWeight: rightTab === v ? 600 : 500 }}>
                  {l}
                </button>
              ))}
            </div>

            <div style={{ flex: 1, minHeight: 0, background: C.bg, borderRadius: 16, padding: 14, display: 'flex', flexDirection: 'column' }}>
              {rightTab === 'trend' ? (
                <>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', background: '#fff', borderRadius: 12, padding: '10px 6px', textAlign: 'center', marginBottom: 10 }}>
                    {[[alerts.length, 'Total'], [today, "Aujourd'hui"], [critical.length, 'Critiques']].map(([v, l]) => (
                      <div key={l as string}>
                        <div style={{ fontSize: 19, fontWeight: 700, color: C.ink }}>{v}</div>
                        <div style={{ fontSize: 11, color: C.inkMuted }}>{l}</div>
                      </div>
                    ))}
                  </div>
                  <div className="ad-chart" style={{ flex: 1, minHeight: 90 }}>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={week} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
                        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: C.inkMuted }} />
                        <Tooltip formatter={(v) => [v, 'Alertes']} contentStyle={{ borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 12 }} />
                        <Line type="monotone" dataKey="count" stroke={C.primary} strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, overflow: 'auto' }}>
                  {byType.length === 0 && <div style={{ fontSize: 13, color: C.inkMuted }}>Aucune alerte.</div>}
                  {byType.map(([type, count]) => {
                    const color = alertTypeColors[type as AlertType] || C.inkMuted;
                    return (
                      <div key={type}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 4 }}>
                          <span style={{ color: C.ink, fontWeight: 500 }}>{alertTypeLabels[type as AlertType]}</span>
                          <span style={{ color: C.ink, fontWeight: 700 }}>{count}</span>
                        </div>
                        <div style={{ height: 7, background: '#fff', borderRadius: 4, overflow: 'hidden' }}>
                          <div style={{ height: '100%', width: `${(count / maxType) * 100}%`, background: color, borderRadius: 4, transition: 'width .5s ease' }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Recent alerts / responders */}
          <section style={{ ...card, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginBottom: 10 }}>
              <div style={{ display: 'flex', gap: 18 }}>
                {([['alerts', 'Alertes récentes'], ['responders', 'Secouristes']] as const).map(([v, l]) => (
                  <button key={v} onClick={() => setListTab(v)}
                    style={{ padding: '0 0 6px', border: 'none', background: 'none', cursor: 'pointer', fontSize: 14, fontWeight: listTab === v ? 700 : 500, color: listTab === v ? C.ink : C.inkFaint, borderBottom: `2px solid ${listTab === v ? C.primary : 'transparent'}` }}>
                    {l}
                  </button>
                ))}
              </div>
              <button style={linkBtn} onClick={() => navigate(listTab === 'alerts' ? '/admin/alerts' : '/admin/users')}>
                Voir tout <ChevronRight size={14} />
              </button>
            </div>

            <div style={{ overflowX: 'hidden', overflowY: 'auto', minHeight: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
              {listTab === 'alerts' ? (
                recent.length === 0
                  ? <div style={{ fontSize: 13, color: C.inkMuted, padding: '8px 0' }}>Aucun résultat.</div>
                  : recent.map(a => (
                    <div key={a.id} className="ad-item">
                      <span className="ad-ellipsis" style={{ flex: 1, fontSize: 13, color: C.ink }}>{a.title}</span>
                      <span style={{ fontSize: 12, color: statusColors[a.status], flexShrink: 0 }}>{statusLabels[a.status]}</span>
                    </div>
                  ))
              ) : (
                MOCK_RESPONDERS.map(r => (
                  <div key={r.id} className="ad-item">
                    <span style={{ width: 30, height: 30, borderRadius: '50%', background: C.primarySoft, color: C.primary, fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {r.name[0]}
                    </span>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="ad-ellipsis" style={{ fontSize: 13, color: C.ink }}>{r.name}</div>
                      <div style={{ fontSize: 11.5, color: C.inkMuted }}>{r.region}</div>
                    </div>
                    <span style={{ fontSize: 12, color: r.active ? C.primary : C.inkFaint, flexShrink: 0 }}>
                      {r.active ? `${r.active} en cours` : 'Disponible'}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>

      <Modal isOpen={broadcastOpen} onClose={() => setBroadcastOpen(false)} title="Annonces aux citoyens" size="lg">
        <BroadcastCenter />
      </Modal>
    </>
  );
}
