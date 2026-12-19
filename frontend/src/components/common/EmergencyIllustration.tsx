import React from 'react';

/** Flat illustration: phone sending an SOS, location pin and ambulance on the way. */
export default function EmergencyIllustration() {
  const white = '#ffffff';
  const soft = '#e0f2fe';
  const softer = '#f0f9ff';
  const light = '#7dd3fc';
  const blue = '#0369A1';
  const red = '#ef4444';
  const navy = '#0c4a6e';

  return (
    <svg viewBox="0 0 340 260" width="100%" style={{ maxWidth: 520, display: 'block', margin: '0 auto' }} role="img" aria-label="Téléphone envoyant une alerte SOS à une ambulance">
      <style>{`
        @keyframes ilWave { 0% { opacity:0; transform:scale(.6); } 40% { opacity:1; } 100% { opacity:0; transform:scale(1.25); } }
        @keyframes ilDrive { 0%,100% { transform:translateX(0); } 50% { transform:translateX(-8px); } }
        @keyframes ilBob { 0%,100% { transform:translateY(0); } 50% { transform:translateY(-5px); } }
        .il-wave { transform-box:fill-box; transform-origin:left center; animation: ilWave 2s ease-out infinite; }
        .il-wave.w2 { animation-delay:.4s; } .il-wave.w3 { animation-delay:.8s; }
        .il-amb { animation: ilDrive 3s ease-in-out infinite; }
        .il-pin { animation: ilBob 2.4s ease-in-out infinite; }
      `}</style>

      {/* ground + backdrop */}
      <circle cx="170" cy="120" r="112" fill={soft} />
      <circle cx="170" cy="120" r="78" fill={softer} />
      <rect x="20" y="226" width="300" height="3" rx="1.5" fill="#cbd5e1" />

      {/* pulse line */}
      <polyline points="28,150 70,150 82,128 96,176 110,138 120,150 150,150"
        fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" opacity="0.5" />

      {/* phone */}
      <g>
        <rect x="60" y="40" width="98" height="186" rx="18" fill={navy} />
        <rect x="67" y="54" width="84" height="158" rx="10" fill={white} />
        <rect x="96" y="46" width="26" height="4" rx="2" fill={light} />
        {/* SOS button */}
        <circle cx="109" cy="112" r="30" fill="#fee2e2" />
        <circle cx="109" cy="112" r="22" fill={red} />
        <text x="109" y="117" textAnchor="middle" fontFamily="Inter, sans-serif" fontWeight="800" fontSize="14" fill={white}>SOS</text>
        {/* screen lines */}
        <rect x="80" y="160" width="58" height="7" rx="3.5" fill="#e0f2fe" />
        <rect x="88" y="174" width="42" height="7" rx="3.5" fill="#e0f2fe" />
        <rect x="80" y="192" width="58" height="12" rx="6" fill="#0369A1" />
      </g>

      {/* signal waves */}
      <g fill="none" stroke={blue} strokeWidth="3" strokeLinecap="round">
        <path className="il-wave" d="M168 96 q10 16 0 32" />
        <path className="il-wave w2" d="M180 86 q18 26 0 52" />
        <path className="il-wave w3" d="M192 76 q26 36 0 72" />
      </g>

      {/* location pin */}
      <g className="il-pin">
        <path d="M262 30 c-17 0 -30 13 -30 29 c0 22 30 50 30 50 s30 -28 30 -50 c0 -16 -13 -29 -30 -29z" fill={red} />
        <circle cx="262" cy="59" r="11" fill={white} />
        <ellipse cx="262" cy="118" rx="14" ry="4" fill="#cbd5e1" />
      </g>

      {/* ambulance */}
      <g className="il-amb">
        <rect x="196" y="168" width="78" height="46" rx="6" fill={white} stroke={navy} strokeWidth="2" />
        <path d="M274 180 h20 l16 18 v16 h-36z" fill={white} stroke={navy} strokeWidth="2" strokeLinejoin="round" />
        <path d="M278 184 h14 l11 12 h-25z" fill={light} />
        <rect x="197" y="194" width="112" height="5" fill={blue} />
        <rect x="226" y="160" width="18" height="8" rx="2" fill={red} />
        {/* red cross */}
        <rect x="226" y="176" width="18" height="6" rx="1" fill={red} />
        <rect x="232" y="170" width="6" height="18" rx="1" fill={red} />
        <circle cx="218" cy="216" r="10" fill={navy} />
        <circle cx="218" cy="216" r="4" fill={light} />
        <circle cx="288" cy="216" r="10" fill={navy} />
        <circle cx="288" cy="216" r="4" fill={light} />
      </g>
    </svg>
  );
}
