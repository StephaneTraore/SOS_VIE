import React, { useMemo, useState } from 'react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { BarChart3, CheckCircle2, Siren, CalendarDays } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';
import { DASH } from '../../components/layout/DashboardLayout';
import {
  alertTypeLabels, alertTypeColors, priorityColors, priorityLabels, statusColors, statusLabels,
} from '../../utils/helpers';
import { Alert, AlertType, AlertPriority, AlertStatus } from '../../types';

const C = { ...DASH, green: '#16a34a', red: '#dc2626' };
const DAY = 86_400_000;

type Period = 'week' | 'month' | 'year';
const PERIODS: { v: Period; l: string }[] = [
  { v: 'week', l: 'Semaine' },
  { v: 'month', l: 'Mois' },
  { v: 'year', l: 'Année' },
];

/** Buckets alerts into days (week/month) or months (year), oldest first. */
function buildSeries(alerts: Alert[], period: Period) {
  const now = new Date();
  if (period === 'year') {
    const buckets = Array.from({ length: 12 }, (_, i) => {
      const d = new Date(now.getFullYear(), now.getMonth() - 11 + i, 1);
      return { label: d.toLocaleDateString('fr-FR', { month: 'short' }), y: d.getFullYear(), m: d.getMonth(), created: 0, resolved: 0 };
    });
    for (const a of alerts) {
      const d = new Date(a.createdAt);
      const b = buckets.find(x => x.y === d.getFullYear() && x.m === d.getMonth());
      if (!b) continue;
      b.created++;
      if (a.status === 'resolved') b.resolved++;
    }
    return { series: buckets, from: new Date(buckets[0].y, buckets[0].m, 1).getTime(), days: 365 };
  }

  const days = period === 'week' ? 7 : 30;
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  const first = start.getTime() - (days - 1) * DAY;
  const buckets = Array.from({ length: days }, (_, i) => {
    const d = new Date(first + i * DAY);
    return {
      label: period === 'week'
        ? d.toLocaleDateString('fr-FR', { weekday: 'short' })
        : d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }),
      created: 0,
      resolved: 0,
    };
  });
  for (const a of alerts) {
    const idx = Math.floor((new Date(a.createdAt).getTime() - first) / DAY);
    if (idx < 0 || idx >= days) continue;
    buckets[idx].created++;
    if (a.status === 'resolved') buckets[idx].resolved++;
  }
  return { series: buckets, from: first, days };
}

function pct(part: number, total: number) {
  return total ? Math.round((part / total) * 100) : 0;
}

function BarRow({ label, count, total, color }: { label: string; count: number; total: number; color: string }) {
  const p = pct(count, total);
  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12.5, marginBottom: 5 }}>
        <span style={{ color: C.ink, fontWeight: 500 }}>{label}</span>
        <span style={{ color: C.inkMuted }}><strong style={{ color: C.ink }}>{count}</strong> · {p}%</span>
      </div>
      <div style={{ height: 7, background: C.bg, borderRadius: 4, overflow: 'hidden' }}>
        <div style={{ height: '100%', width: `${p}%`, background: color, borderRadius: 4, transition: 'width .5s ease' }} />
      </div>
    </div>
  );
}

export default function AdminStatsPage() {
  const { alerts } = useAlerts();
  const [period, setPeriod] = useState<Period>('week');

  const { series, from, days } = useMemo(() => buildSeries(alerts, period), [alerts, period]);
  const inPeriod = useMemo(() => alerts.filter(a => new Date(a.createdAt).getTime() >= from), [alerts, from]);

  const total = inPeriod.length;
  const resolved = inPeriod.filter(a => a.status === 'resolved').length;
  const critical = inPeriod.filter(a => a.priority === 'critical').length;
  const perDay = (total / days).toFixed(1).replace('.', ',');

  const countBy = <K extends string>(key: (a: Alert) => K) =>
    inPeriod.reduce((acc, a) => { const k = key(a); acc[k] = (acc[k] || 0) + 1; return acc; }, {} as Record<string, number>);
  const byType = Object.entries(countBy(a => a.type)).sort((a, b) => b[1] - a[1]);
  const byPriority = countBy(a => a.priority);
  const byStatus = countBy(a => a.status);

  const kpis = [
    { icon: BarChart3, label: 'Alertes', value: total, sub: 'sur la période', color: C.primary },
    { icon: CheckCircle2, label: 'Taux de résolution', value: `${pct(resolved, total)}%`, sub: `${resolved} résolues`, color: C.green },
    { icon: Siren, label: 'Critiques', value: critical, sub: `${pct(critical, total)}% du total`, color: C.red },
    { icon: CalendarDays, label: 'Alertes / jour', value: perDay, sub: 'en moyenne', color: '#d97706' },
  ];

  const card: React.CSSProperties = { background: '#fff', borderRadius: 20, padding: 18, minHeight: 0, display: 'flex', flexDirection: 'column' };
  const title: React.CSSProperties = { fontSize: 14, fontWeight: 700, color: C.ink, margin: 0 };

  return (
    <>
      <style>{`
        .as-wrap { height:100%; display:flex; flex-direction:column; gap:14px; min-height:0; }
        .as-kpis { display:grid; grid-template-columns:repeat(4, 1fr); gap:14px; }
        .as-body { flex:1; min-height:0; display:grid; grid-template-columns:minmax(0, 1.6fr) minmax(0, 1fr); gap:14px; }
        .as-side { display:flex; flex-direction:column; gap:14px; min-height:0; }
        .as-tab { padding:7px 14px; border-radius:999px; border:none; font-size:12.5px; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
        @media (max-width: 1024px) {
          .as-wrap { height:auto; }
          .as-body { grid-template-columns:minmax(0, 1fr); }
          .as-side > * { flex:none !important; }
          .as-chart { height:280px; flex:none !important; }
        }
        @media (max-width: 640px) {
          .as-kpis { grid-template-columns:repeat(2, minmax(0, 1fr)); gap:10px; }
          .as-kpis > div { padding:14px !important; gap:10px !important; }
        }
        @media (max-width: 380px) {
          .as-kpis > div { flex-direction:column !important; align-items:flex-start !important; }
        }
      `}</style>

      <div className="as-wrap">
        {/* Header */}
        <div style={{ ...card, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', padding: '16px 18px' }}>
          <div>
            <h1 style={{ fontSize: 20, fontWeight: 700, color: C.ink, margin: 0 }}>Statistiques</h1>
            <div style={{ fontSize: 13, color: C.inkMuted }}>Analyse des performances du système</div>
          </div>
          <div style={{ display: 'flex', gap: 2, padding: 3, borderRadius: 999, background: C.bg }}>
            {PERIODS.map(p => (
              <button key={p.v} className="as-tab" onClick={() => setPeriod(p.v)}
                style={{ background: period === p.v ? C.primary : 'transparent', color: period === p.v ? '#fff' : C.inkMuted, fontWeight: period === p.v ? 600 : 500 }}>
                {p.l}
              </button>
            ))}
          </div>
        </div>

        {/* KPIs */}
        <div className="as-kpis">
          {kpis.map(({ icon: Icon, label, value, sub, color }) => (
            <div key={label} style={{ ...card, flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: `${color}14`, color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Icon size={20} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 24, fontWeight: 700, color: C.ink, lineHeight: 1.1 }}>{value}</div>
                <div style={{ fontSize: 12.5, color: C.inkMuted }}>{label} <span style={{ color: C.inkFaint }}>· {sub}</span></div>
              </div>
            </div>
          ))}
        </div>

        <div className="as-body">
          {/* Activity chart */}
          <section style={card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
              <div>
                <h2 style={title}>Activité</h2>
                <div style={{ fontSize: 12, color: C.inkMuted }}>Alertes créées et résolues</div>
              </div>
              <div style={{ display: 'flex', gap: 14 }}>
                {[{ color: C.primary, label: 'Créées' }, { color: C.green, label: 'Résolues' }].map(l => (
                  <span key={l.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, color: C.inkMuted }}>
                    <span style={{ width: 10, height: 10, borderRadius: 3, background: l.color }} />{l.label}
                  </span>
                ))}
              </div>
            </div>
            <div className="as-chart" style={{ flex: 1, minHeight: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={series} margin={{ top: 8, right: 4, left: -20, bottom: 0 }} barGap={3} barCategoryGap={period === 'month' ? '18%' : '28%'}>
                  <CartesianGrid vertical={false} stroke={C.border} strokeDasharray="3 4" />
                  <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: C.inkMuted }} interval={period === 'month' ? 3 : 0} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: C.inkFaint }} />
                  <Tooltip cursor={{ fill: 'rgba(3,105,161,0.06)' }} contentStyle={{ borderRadius: 10, border: `1px solid ${C.border}`, fontSize: 12 }} />
                  <Bar dataKey="created" name="Créées" fill={C.primary} radius={[5, 5, 0, 0]} />
                  <Bar dataKey="resolved" name="Résolues" fill={C.green} radius={[5, 5, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <div className="as-side">
            {/* By type */}
            <section style={{ ...card, flex: 1 }}>
              <h2 style={{ ...title, marginBottom: 14 }}>Par type</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflow: 'auto', minHeight: 0 }}>
                {byType.length === 0 && <div style={{ fontSize: 13, color: C.inkMuted }}>Aucune alerte sur la période.</div>}
                {byType.map(([type, count]) => (
                  <BarRow key={type} label={alertTypeLabels[type as AlertType]} count={count} total={total} color={alertTypeColors[type as AlertType]} />
                ))}
              </div>
            </section>

            {/* By priority + status */}
            <section style={{ ...card, flex: 1 }}>
              <h2 style={{ ...title, marginBottom: 14 }}>Par priorité</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12, overflow: 'auto', minHeight: 0 }}>
                {(['critical', 'high', 'medium', 'low'] as AlertPriority[]).map(p => (
                  <BarRow key={p} label={priorityLabels[p]} count={byPriority[p] || 0} total={total} color={priorityColors[p]} />
                ))}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 14, paddingTop: 12, borderTop: `1px solid ${C.border}` }}>
                {(Object.keys(statusLabels) as AlertStatus[]).map(s => (
                  <span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 10px', borderRadius: 999, background: C.bg, fontSize: 12, color: C.inkMuted }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: statusColors[s] }} />
                    {statusLabels[s]} <strong style={{ color: C.ink }}>{byStatus[s] || 0}</strong>
                  </span>
                ))}
              </div>
            </section>
          </div>
        </div>
      </div>
    </>
  );
}
