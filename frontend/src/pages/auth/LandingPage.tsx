import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Siren, MapPin, Zap, Activity, ShieldCheck, HeartPulse, Flame, Ambulance,
  Smartphone, Send, ArrowRight, Check, Radio, Clock, Navigation, Phone,
} from 'lucide-react';
import Logo from '../../components/common/Logo';

const C = {
  white: '#ffffff',
  paper: '#f8fafc',
  ink: '#0f172a',
  inkMuted: '#64748b',
  inkFaint: '#94a3b8',
  border: '#e2e8f0',
  primary: '#0369A1',
  primaryHover: '#075985',
  primarySoft: '#e0f2fe',
  red: '#dc2626',
  redSoft: '#fef2f2',
  green: '#16a34a',
};

const GUTTER = 'clamp(16px, 3vw, 32px)';
const GRID_LIGHT = `linear-gradient(rgba(255,255,255,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.08) 1px, transparent 1px)`;
const GRID = `linear-gradient(rgba(14,165,233,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.22) 1px, transparent 1px)`;

export default function LandingPage() {
  const navigate = useNavigate();
  const [scrolled, setScrolled] = useState(false);
  const [step, setStep] = useState(0);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Cycles the live-dispatch demo through its statuses
  useEffect(() => {
    const id = setInterval(() => setStep(s => (s + 1) % 4), 2200);
    return () => clearInterval(id);
  }, []);

  // Highlights each "how it works" step in turn
  useEffect(() => {
    const id = setInterval(() => setActive(a => (a + 1) % 3), 2800);
    return () => clearInterval(id);
  }, []);

  const features = [
    { icon: Siren, title: 'Alerte instantanée', desc: 'Signalez une urgence en quelques secondes, 24h/24, 7j/7. Un seul geste suffit.', wide: true },
    { icon: MapPin, title: 'Géolocalisation précise', desc: 'Votre position est automatiquement transmise aux secours.' },
    { icon: Zap, title: 'Réponse rapide', desc: 'Les équipes de secours sont alertées immédiatement.' },
    { icon: Activity, title: 'Suivi en temps réel', desc: "Suivez l'avancement de votre demande, de l'alerte jusqu'à l'arrivée des secours.", wide: true },
  ];

  const stats = [
    { value: '< 8 min', label: 'Temps de réponse moyen' },
    { value: '15 000+', label: 'Vies sauvées' },
    { value: '98%', label: 'Taux de satisfaction' },
    { value: '24/7', label: 'Disponibilité' },
  ];

  const services = [
    { icon: ShieldCheck, label: 'Police' },
    { icon: HeartPulse, label: 'Hôpital' },
    { icon: Flame, label: 'Pompiers' },
    { icon: Ambulance, label: 'SAMU' },
  ];

  const partners = ['Police nationale', 'Hôpitaux', 'Sapeurs-pompiers', 'SAMU', 'Protection civile', 'Croix-Rouge', 'Gendarmerie', 'Centres de santé'];

  const steps = [
    { icon: Smartphone, title: 'Signalez', desc: "Décrivez l'urgence depuis votre téléphone en quelques secondes.", meta: '≈ 10 secondes', points: ['Type d\'urgence', 'Photo ou description', 'Un seul bouton'] },
    { icon: Send, title: 'Transmis', desc: 'Votre alerte est envoyée au service compétent avec votre localisation.', meta: 'Instantané', points: ['Position GPS jointe', 'Service le plus proche', 'Accusé de réception'] },
    { icon: Navigation, title: 'Intervention', desc: 'Les secours sont dépêchés immédiatement sur les lieux.', meta: '< 8 minutes', points: ['Équipe dépêchée', 'Suivi en direct', 'Notification à l\'arrivée'] },
  ];

  const timeline = ['Alerte reçue', 'Service SAMU notifié', 'Équipe en route', 'Arrivée sur place'];

  const eyebrow: React.CSSProperties = { display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12, fontWeight: 600, letterSpacing: 1.5, color: C.primary, marginBottom: 14, textTransform: 'uppercase' };
  const h2: React.CSSProperties = { fontSize: 'clamp(28px, 4vw, 46px)', fontWeight: 800, letterSpacing: -1.5, lineHeight: 1.1, margin: 0, color: C.ink };
  const iconBox: React.CSSProperties = { width: 48, height: 48, borderRadius: 12, background: C.primarySoft, display: 'flex', alignItems: 'center', justifyContent: 'center' };

  return (
    <div style={{ minHeight: '100vh', background: C.white, color: C.ink, fontFamily: 'Inter, sans-serif', overflowX: 'hidden' }}>
      <style>{`
        @keyframes lpFadeUp { from { opacity:0; transform:translateY(20px); } to { opacity:1; transform:none; } }
        @keyframes lpPing { 0% { transform:scale(0.6); opacity:0.9; } 100% { transform:scale(2.6); opacity:0; } }
        @keyframes lpSpin { to { transform:rotate(360deg); } }
        @keyframes lpMarquee { to { transform:translateX(-50%); } }
        @keyframes lpBlink { 0%,100% { opacity:1; } 50% { opacity:0.35; } }

        .lp-f1 { animation: lpFadeUp 0.6s ease both; }
        .lp-f2 { animation: lpFadeUp 0.6s 0.1s ease both; }
        .lp-f3 { animation: lpFadeUp 0.6s 0.2s ease both; }
        .lp-f4 { animation: lpFadeUp 0.7s 0.3s ease both; }

        .lp-btn { display:inline-flex; align-items:center; gap:8px; cursor:pointer; transition: background-color .15s ease, border-color .15s ease, color .15s ease; }
        .lp-btn-primary { background:${C.primary}; color:#fff; border:none; }
        .lp-btn-primary:hover { background:${C.primaryHover}; }
        .lp-btn-primary:hover .lp-arrow { transform: translateX(3px); }
        .lp-arrow { transition: transform .15s ease; }
        .lp-btn-outline { background:#fff; color:${C.ink}; border:1px solid ${C.border}; }
        .lp-btn-outline:hover { border-color:${C.inkFaint}; background:${C.paper}; }
        .lp-btn-outline-dark { background:transparent; color:#fff; border:1px solid rgba(255,255,255,0.4); }
        .lp-btn-outline-dark:hover { border-color:#fff; background:rgba(255,255,255,0.08); }
        .lp-btn-white { background:#fff; color:${C.primaryHover}; border:none; }
        .lp-btn-white:hover { background:${C.primarySoft}; }

        .lp-hero { display:grid; grid-template-columns: 1.1fr 0.9fr; gap: clamp(32px,5vw,72px); align-items:center; }
        .lp-bento { display:grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
        .lp-bento .wide { grid-column: span 2; }
        .lp-steps { display:grid; grid-template-columns: repeat(3, 1fr); gap: 20px; position:relative; }
        .lp-track { position:absolute; top:28px; left:calc(100% / 6); right:calc(100% / 6); height:2px; background:${C.border}; }
        .lp-track-fill { height:100%; background:${C.primary}; transition: width .6s ease; }
        .lp-step { display:flex; flex-direction:column; align-items:center; text-align:center; cursor:pointer; }
        .lp-step-dot { position:relative; z-index:1; width:56px; height:56px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:18px; transition: all .3s ease; }
        .lp-step-card { margin-top:24px; width:100%; padding:28px; border-radius:16px; background:#fff; border:1px solid ${C.border}; text-align:left; transition: border-color .3s ease, transform .3s ease, box-shadow .3s ease; }
        .lp-step.is-active .lp-step-card { border-color:${C.primary}; transform: translateY(-4px); box-shadow: 0 12px 32px rgba(3,105,161,0.10); }
        .lp-stats { display:grid; grid-template-columns: repeat(4, 1fr); }
        .lp-stats > div + div { border-left: 1px solid ${C.border}; }

        .lp-card { background:#fff; border:1px solid ${C.border}; border-radius:16px; transition: border-color .2s ease, transform .2s ease; }
        .lp-card:hover { border-color:${C.primary}; transform: translateY(-3px); }

        .lp-marquee { display:flex; width:max-content; animation: lpMarquee 30s linear infinite; }

        @media (max-width: 960px) {
          .lp-hero { grid-template-columns: 1fr; }
          .lp-bento { grid-template-columns: 1fr 1fr; }
          .lp-steps { grid-template-columns: 1fr; }
          .lp-track { display:none; }
          .lp-step { flex-direction:row; align-items:flex-start; gap:16px; }
          .lp-step-card { margin-top:0; }
          .lp-step-dot { flex-shrink:0; }
          .lp-stats { grid-template-columns: 1fr 1fr; }
          .lp-stats > div:nth-child(3) { border-left: none; }
          .lp-stats > div:nth-child(n+3) { border-top: 1px solid ${C.border}; }
        }
        @media (max-width: 600px) {
          .lp-bento { grid-template-columns: 1fr; }
          .lp-bento .wide { grid-column: span 1; }
          .lp-nav-phone { display:none !important; }
          .lp-stat { padding:32px 14px !important; }
        }
      `}</style>

      {/* ── Navbar ── */}
      <nav style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 200,
        height: 68, padding: `0 ${GUTTER}`,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        background: scrolled ? C.white : 'transparent',
        borderBottom: `1px solid ${scrolled ? C.border : 'transparent'}`,
        transition: 'background-color .25s ease, border-color .25s ease',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Logo size={34} shadow={false} />
          <div style={{ lineHeight: 1.1 }}>
            <div style={{ fontSize: 16, fontWeight: 800, letterSpacing: -0.4 }}>SOS VIE</div>
            <div style={{ fontSize: 9, color: C.primary, letterSpacing: 3, fontWeight: 600 }}>GUINÉE</div>
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <a href="tel:18" className="lp-nav-phone" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, color: C.inkMuted, textDecoration: 'none', marginRight: 10 }}>
            <Phone size={14} /> Urgence : <strong style={{ color: C.ink }}>18</strong>
          </a>
          <button onClick={() => navigate('/login')} className="lp-btn"
            style={{ padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 500, background: C.white, color: C.ink, border: `1px solid ${C.border}` }}>
            Connexion
          </button>
          <button onClick={() => navigate('/register')} className="lp-btn lp-btn-primary"
            style={{ padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 600 }}>
            S'inscrire
          </button>
        </div>
      </nav>

      {/* ── Hero (white + grid) ── */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', padding: `120px ${GUTTER} 80px`, background: C.white, color: C.ink }}>
        <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: GRID, backgroundSize: '50px 50px', pointerEvents: 'none' }} />

        <div className="lp-hero" style={{ width: '100%', position: 'relative' }}>
          <div>
            <div className="lp-f1" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '6px 14px 6px 10px', borderRadius: 999, border: `1px solid ${C.border}`, background: C.white, fontSize: 12, color: C.inkMuted, marginBottom: 28 }}>
              <span style={{ position: 'relative', width: 8, height: 8 }}>
                <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: C.green, animation: 'lpPing 1.6s ease-out infinite' }} />
                <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: C.green }} />
              </span>
              {/* Système d'urgence national — actif 24/7 */}
            </div>

            <h1 className="lp-f2" style={{ fontSize: 'clamp(42px, 7vw, 92px)', fontWeight: 800, lineHeight: 1, letterSpacing: -3, margin: '0 0 28px' }}>
              En cas d'urgence,<br />
              <span style={{ color: C.primary }}>chaque seconde compte.</span>
            </h1>

            <p className="lp-f3" style={{ fontSize: 'clamp(15px, 1.5vw, 19px)', color: C.inkMuted, lineHeight: 1.7, maxWidth: 560, margin: '0 0 40px' }}>
              Plateforme nationale de gestion des urgences en Guinée. Signalez, suivez et coordonnez les interventions de secours en temps réel.
            </p>

            <div className="lp-f3" style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 44 }}>
              <button onClick={() => navigate('/register')} className="lp-btn lp-btn-primary"
                style={{ padding: '15px 26px', borderRadius: 10, fontSize: 15, fontWeight: 600 }}>
                Créer un compte citoyen <ArrowRight size={18} className="lp-arrow" />
              </button>
              <button onClick={() => navigate('/login')} className="lp-btn lp-btn-outline"
                style={{ padding: '15px 26px', borderRadius: 10, fontSize: 15, fontWeight: 500 }}>
                Se connecter
              </button>
            </div>

            <div className="lp-f4" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              {services.map(({ icon: Icon, label }) => (
                <div key={label} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 14px', borderRadius: 999, border: `1px solid ${C.border}`, background: C.white, fontSize: 13, color: C.ink }}>
                  <Icon size={15} color={C.primary} strokeWidth={1.8} /> {label}
                </div>
              ))}
            </div>
          </div>

          {/* Live dispatch mock */}
          <div className="lp-f4">
            <div style={{ background: C.white, color: C.ink, borderRadius: 18, padding: 20, border: `1px solid ${C.border}`, boxShadow: '0 1px 2px rgba(15,23,42,0.04), 0 12px 32px rgba(15,23,42,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 36, height: 36, borderRadius: 10, background: C.redSoft, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Siren size={18} color={C.red} />
                  </div>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>Urgence médicale</div>
                    <div style={{ fontSize: 12, color: C.inkMuted, display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={11} /> Kaloum, Conakry</div>
                  </div>
                </div>
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 600, color: C.red, padding: '4px 10px', borderRadius: 999, background: C.redSoft }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: C.red, animation: 'lpBlink 1s infinite' }} /> EN DIRECT
                </div>
              </div>

              {/* radar map */}
              <div style={{ position: 'relative', height: 220, borderRadius: 12, overflow: 'hidden', background: C.paper, border: `1px solid ${C.border}` }}>
                <div style={{ position: 'absolute', inset: 0, backgroundImage: GRID, backgroundSize: '22px 22px' }} />
                {[60, 120, 180].map(d => (
                  <div key={d} style={{ position: 'absolute', left: '50%', top: '50%', width: d, height: d, marginLeft: -d / 2, marginTop: -d / 2, borderRadius: '50%', border: '1px solid rgba(3,105,161,0.22)' }} />
                ))}
                {/* sweep line */}
                <div style={{ position: 'absolute', left: '50%', top: '50%', width: 0, height: 0, animation: 'lpSpin 4s linear infinite' }}>
                  <div style={{ position: 'absolute', left: 0, top: -1, width: 90, height: 2, background: C.primary, opacity: 0.35 }} />
                </div>
                <div style={{ position: 'absolute', left: '50%', top: '50%', width: 14, height: 14, marginLeft: -7, marginTop: -7 }}>
                  <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: C.red, animation: 'lpPing 1.8s ease-out infinite' }} />
                  <span style={{ position: 'absolute', inset: 0, borderRadius: '50%', background: C.red, border: '2px solid #fff' }} />
                </div>
                <div style={{
                  position: 'absolute', width: 28, height: 28, borderRadius: 8, background: C.primary, border: '2px solid #fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'left 2s ease, top 2s ease',
                  left: `${[82, 74, 63, 55][step]}%`, top: `${[78, 68, 58, 52][step]}%`, transform: 'translate(-50%,-50%)',
                }}>
                  <Ambulance size={14} color="#fff" />
                </div>
                <div style={{ position: 'absolute', left: 12, bottom: 10, fontSize: 11, color: C.inkMuted, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Radio size={12} color={C.primary} /> 9.5092° N, 13.7122° W
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, margin: '14px 0' }}>
                {[
                  { icon: Clock, label: 'Arrivée estimée', value: `${['7', '5', '3', '0'][step]} min` },
                  { icon: Navigation, label: 'Distance', value: `${['2,4', '1,6', '0,8', '0'][step]} km` },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} style={{ padding: '12px 14px', borderRadius: 10, background: C.white, border: `1px solid ${C.border}` }}>
                    <div style={{ fontSize: 11, color: C.inkMuted, display: 'flex', alignItems: 'center', gap: 5 }}><Icon size={11} /> {label}</div>
                    <div style={{ fontSize: 22, fontWeight: 700, marginTop: 4 }}>{value}</div>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {timeline.map((t, i) => {
                  const done = i <= step;
                  return (
                    <div key={t} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: done ? C.ink : C.inkFaint, transition: 'color .3s ease' }}>
                      <span style={{ width: 20, height: 20, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: done ? C.green : 'transparent', border: `1px solid ${done ? C.green : C.border}`, transition: 'all .3s ease' }}>
                        {done && <Check size={12} color="#fff" strokeWidth={3} />}
                      </span>
                      {t}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Partners marquee ── */}
      <div style={{ borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}`, background: C.paper, overflow: 'hidden', padding: '20px 0' }}>
        <div className="lp-marquee">
          {[0, 1].map(k => (
            <div key={k} style={{ display: 'flex', gap: 48, paddingRight: 48 }}>
              {partners.map(n => (
                <span key={n} style={{ display: 'inline-flex', alignItems: 'center', gap: 48, fontSize: 14, fontWeight: 500, color: C.inkMuted, whiteSpace: 'nowrap' }}>
                  {n}<span style={{ width: 4, height: 4, borderRadius: '50%', background: C.primary }} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* ── Stats ── */}
      <section style={{ padding: `0 ${GUTTER}`, background: C.white, borderBottom: `1px solid ${C.border}` }}>
        <div className="lp-stats">
          {stats.map(s => (
            <div key={s.label} className="lp-stat" style={{ padding: '44px 24px' }}>
              <div style={{ fontSize: 'clamp(32px, 4.5vw, 52px)', fontWeight: 800, letterSpacing: -2, marginBottom: 6, color: C.ink, whiteSpace: 'nowrap' }}>{s.value}</div>
              <div style={{ fontSize: 14, color: C.inkMuted }}>{s.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Features ── */}
      <section style={{ padding: `104px ${GUTTER}`, background: C.paper }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, marginBottom: 48 }}>
          <div>
            <div style={eyebrow}>Fonctionnalités</div>
            <h2 style={h2}>Technologie au service<br />de la vie</h2>
          </div>
          <p style={{ color: C.inkMuted, fontSize: 16, lineHeight: 1.7, maxWidth: 420, margin: 0 }}>
            Une plateforme complète pour une meilleure coordination des services d'urgence.
          </p>
        </div>
        <div className="lp-bento">
          {features.map(({ icon: Icon, title, desc, wide }) => (
            <div key={title} className={`lp-card ${wide ? 'wide' : ''}`} style={{ padding: 28, minHeight: 220, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={iconBox}><Icon size={22} color={C.primary} strokeWidth={1.8} /></div>
              <div style={{ marginTop: 32 }}>
                <h3 style={{ fontSize: 19, fontWeight: 700, letterSpacing: -0.3, margin: '0 0 8px' }}>{title}</h3>
                <p style={{ fontSize: 14, color: C.inkMuted, lineHeight: 1.65, margin: 0, maxWidth: 440 }}>{desc}</p>
              </div>
            </div>
          ))}
          <div style={{ padding: 28, minHeight: 220, borderRadius: 16, background: C.primary, color: '#fff', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
            <div style={{ fontSize: 13, fontWeight: 500, opacity: 0.9 }}>Numéro d'urgence</div>
            <div>
              <div style={{ fontSize: 72, fontWeight: 800, letterSpacing: -3, lineHeight: 1 }}>18</div>
              <div style={{ fontSize: 13, opacity: 0.9, marginTop: 8 }}>Disponible partout en Guinée</div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it works ── */}
      <section style={{ position: 'relative', padding: `104px ${GUTTER}`, background: C.paper, borderTop: `1px solid ${C.border}`, borderBottom: `1px solid ${C.border}` }}>
        <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: GRID, backgroundSize: '50px 50px', pointerEvents: 'none' }} />
        <div style={{ position: 'relative' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 24, marginBottom: 56 }}>
            <div>
              <div style={eyebrow}>Comment ça marche</div>
              <h2 style={h2}>3 étapes pour obtenir de l'aide</h2>
            </div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 16px', borderRadius: 12, background: C.white, border: `1px solid ${C.border}`, fontSize: 14, color: C.inkMuted }}>
              <Clock size={16} color={C.primary} />
              De l'alerte à l'arrivée : <strong style={{ color: C.ink }}>moins de 8 minutes</strong>
            </div>
          </div>

          <div className="lp-steps">
            <div className="lp-track" aria-hidden>
              <div className="lp-track-fill" style={{ width: `${(active / 2) * 100}%` }} />
            </div>
            {steps.map(({ icon: Icon, title, desc, meta, points }, i) => {
              const reached = i <= active;
              const isActive = i === active;
              return (
                <div key={title} className={`lp-step ${isActive ? 'is-active' : ''}`} onMouseEnter={() => setActive(i)}>
                  <div className="lp-step-dot" style={{
                    background: reached ? C.primary : C.white,
                    color: reached ? '#fff' : C.inkFaint,
                    border: `2px solid ${reached ? C.primary : C.border}`,
                    boxShadow: isActive ? `0 0 0 6px ${C.primarySoft}` : 'none',
                  }}>
                    {i + 1}
                  </div>
                  <div className="lp-step-card">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                      <div style={{ ...iconBox, background: isActive ? C.primary : C.primarySoft, transition: 'background .3s ease' }}>
                        <Icon size={22} color={isActive ? '#fff' : C.primary} strokeWidth={1.8} />
                      </div>
                      <span style={{ fontSize: 12, fontWeight: 600, color: C.primary, background: C.primarySoft, padding: '5px 10px', borderRadius: 999 }}>{meta}</span>
                    </div>
                    <h3 style={{ fontSize: 20, fontWeight: 700, letterSpacing: -0.3, margin: '0 0 8px' }}>{title}</h3>
                    <p style={{ fontSize: 14, color: C.inkMuted, lineHeight: 1.65, margin: '0 0 20px' }}>{desc}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, paddingTop: 16, borderTop: `1px solid ${C.border}` }}>
                      {points.map(p => (
                        <div key={p} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, color: C.ink }}>
                          <Check size={14} color={C.primary} strokeWidth={2.5} /> {p}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section style={{ padding: `104px ${GUTTER}`, background: C.white }}>
        <div style={{ borderRadius: 24, padding: 'clamp(40px, 6vw, 72px)', background: C.primary, color: '#fff', display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'flex-end', gap: 32, position: 'relative', overflow: 'hidden' }}>
          <div aria-hidden style={{ position: 'absolute', inset: 0, backgroundImage: GRID_LIGHT, backgroundSize: '50px 50px', pointerEvents: 'none' }} />
          <div style={{ maxWidth: 620, position: 'relative' }}>
            <h2 style={{ ...h2, fontSize: 'clamp(30px, 4.5vw, 52px)', color: '#fff' }}>Prêt à rejoindre SOS VIE ?</h2>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 17, lineHeight: 1.6, margin: '16px 0 0' }}>
              Inscrivez-vous gratuitement et contribuez à sauver des vies en Guinée.
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', position: 'relative' }}>
            <button onClick={() => navigate('/register')} className="lp-btn lp-btn-white"
              style={{ padding: '15px 26px', borderRadius: 10, fontSize: 15, fontWeight: 700 }}>
              Créer mon compte gratuit <ArrowRight size={18} />
            </button>
            <button onClick={() => navigate('/login')} className="lp-btn lp-btn-outline-dark"
              style={{ padding: '15px 26px', borderRadius: 10, fontSize: 15, fontWeight: 500 }}>
              J'ai déjà un compte
            </button>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer style={{ borderTop: `1px solid ${C.border}`, padding: `24px ${GUTTER}`, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between', alignItems: 'center', color: C.inkMuted, fontSize: 13, background: C.white }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Logo size={20} shadow={false} />
          <span style={{ color: C.ink, fontWeight: 600 }}>SOS VIE Guinée</span>
        </div>
        <div>
          © 2025 — Tous droits réservés · Numéro d'urgence : <strong style={{ color: C.primary }}>18</strong>
        </div>
      </footer>
    </div>
  );
}
