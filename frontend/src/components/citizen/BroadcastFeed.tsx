import React from 'react';
import { Info, TriangleAlert, Siren } from 'lucide-react';
import { useBroadcasts } from '../../context/BroadcastContext';
import { Broadcast, BroadcastCategory } from '../../types';
import { timeAgo } from '../../utils/helpers';

const categoryConfig: Record<BroadcastCategory, { label: string; Icon: React.ElementType; color: string }> = {
  info:    { label: 'Info',      Icon: Info,          color: '#0369A1' },
  warning: { label: 'Attention', Icon: TriangleAlert, color: '#d97706' },
  danger:  { label: 'Alerte',    Icon: Siren,         color: '#dc2626' },
};

const serviceLabel: Record<string, string> = {
  police: 'Police Nationale',
  hospital: 'Service Hospitalier',
  fire: 'Sapeurs-Pompiers',
  admin: 'Administration',
};

interface Props {
  /** Limit the number of items displayed (e.g. for dashboard summary). */
  limit?: number;
}

/** Official announcements as a flat list separated by horizontal lines. Renders nothing when empty. */
export default function BroadcastFeed({ limit }: Props) {
  const { broadcasts } = useBroadcasts();
  const items = limit ? broadcasts.slice(0, limit) : broadcasts;

  if (items.length === 0) return null;

  return (
    <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
      {items.map((b: Broadcast, i) => {
        const cfg = categoryConfig[b.category];
        const origin = (b.authorService && serviceLabel[b.authorService]) || 'Administration';
        return (
          <li key={b.id} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', padding: '14px 0', borderTop: i ? '1px solid #e2e8f0' : 'none' }}>
            <span style={{ width: 40, height: 40, borderRadius: '50%', background: `${cfg.color}14`, color: cfg.color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <cfg.Icon size={18} />
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 10 }}>
                <span style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{b.title}</span>
                <span style={{ fontSize: 11.5, color: '#94a3b8', whiteSpace: 'nowrap' }}>{timeAgo(b.createdAt)}</span>
              </div>
              <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, marginTop: 3, whiteSpace: 'pre-wrap' }}>{b.message}</div>
              <div style={{ fontSize: 12, color: '#94a3b8', marginTop: 4 }}>
                <span style={{ color: cfg.color, fontWeight: 600 }}>{cfg.label}</span> · {origin}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
