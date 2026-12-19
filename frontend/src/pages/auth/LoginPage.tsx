import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Smartphone, Lock, Eye, EyeOff, ArrowLeft, Phone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import Logo from '../../components/common/Logo';
import EmergencyIllustration from '../../components/common/EmergencyIllustration';

const C = {
  primary: '#0369A1',
  primaryHover: '#075985',
  field: '#e0f2fe',
  fieldFocus: '#bae6fd',
  ink: '#0f172a',
  inkMuted: '#64748b',
  paper: '#f1f5f9',
  red: '#dc2626',
};

const GRID = 'linear-gradient(rgba(14,165,233,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.22) 1px, transparent 1px)';

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [form, setForm] = useState({ email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [showPwd, setShowPwd] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const identifier = loginMethod === 'phone' ? form.phone : form.email;
    if (!identifier) return setError(loginMethod === 'phone' ? 'Entrez votre numéro de téléphone' : 'Entrez votre email');
    setSubmitting(true);
    try {
      await login(identifier, form.password);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const IdIcon = loginMethod === 'email' ? Mail : Smartphone;

  return (
    <div className="lg-page">
      <style>{`
        @keyframes lgIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        @keyframes lgSpin { to { transform:rotate(360deg); } }

        .lg-page { min-height:100vh; display:flex; align-items:center; justify-content:flex-end; gap:clamp(24px, 4vw, 64px); padding:32px clamp(16px, 3vw, 48px); background:${C.paper}; font-family:Inter, sans-serif; position:relative; box-sizing:border-box; }
        .lg-page::before { content:''; position:absolute; inset:0; background-image:${GRID}; background-size:50px 50px; pointer-events:none; }

        /* Illustration filling the left side of the page */
        .lg-illu { position:relative; flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; animation: lgIn .5s ease both; }

        /* Login card, pushed to the right */
        .lg-card { position:relative; width:100%; max-width:820px; min-height:540px; display:flex; background:#fff; border-radius:28px; overflow:hidden; box-shadow:0 24px 60px rgba(15,23,42,0.10); animation: lgIn .5s .1s ease both; }

        /* Card left blue panel with curved right edge */
        .lg-side { position:relative; width:44%; flex-shrink:0; color:#fff; display:flex; align-items:center; justify-content:center; padding:48px 56px 48px 36px; }
        .lg-side::before { content:''; position:absolute; inset:0; background:${C.primary}; border-radius:0 50% 50% 0 / 0 50% 50% 0; }
        .lg-side > * { position:relative; }
        .lg-accent { position:absolute; top:-120px; right:-120px; width:220px; height:220px; border-radius:50%; background:${C.primary}; }

        .lg-form { flex:1; display:flex; align-items:center; justify-content:center; padding:48px 40px; position:relative; }

        .lg-outline { padding:12px 40px; border-radius:999px; border:1.5px solid rgba(255,255,255,0.8); background:transparent; color:#fff; font-size:13px; font-weight:600; letter-spacing:1px; text-transform:uppercase; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
        .lg-outline:hover { background:#fff; color:${C.primary}; }

        .lg-field { position:relative; }
        .lg-field svg.lg-ico { position:absolute; left:20px; top:50%; transform:translateY(-50%); color:${C.primary}; pointer-events:none; }
        .lg-input { width:100%; box-sizing:border-box; padding:15px 48px 15px 50px; border-radius:999px; border:1.5px solid transparent; background:${C.field}; font-size:14px; color:${C.ink}; outline:none; transition: border-color .15s ease, background-color .15s ease; }
        .lg-input::placeholder { color:#5b8db0; }
        .lg-input:focus { border-color:${C.primary}; background:#fff; }

        .lg-submit { padding:14px 56px; border-radius:999px; border:none; background:${C.primary}; color:#fff; font-size:14px; font-weight:700; letter-spacing:1px; text-transform:uppercase; cursor:pointer; display:inline-flex; align-items:center; gap:8px; transition: background-color .15s ease; }
        .lg-submit:hover:not(:disabled) { background:${C.primaryHover}; }
        .lg-submit:disabled { opacity:.7; cursor:not-allowed; }

        .lg-tab { flex:1; padding:9px; border-radius:999px; border:none; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; transition: background-color .15s ease, color .15s ease; }

        .lg-home { margin-top:16px; display:inline-flex; align-items:center; gap:6px; padding:0; border:none; background:none; color:${C.primary}; font-size:14px; font-weight:600; cursor:pointer; }
        .lg-link { background:none; border:none; padding:0; cursor:pointer; font:inherit; }
        .lg-mobile-only { display:none; }

        @media (max-width: 1100px) {
          .lg-page { justify-content:center; }
          .lg-illu { display:none; }
        }
        @media (max-width: 800px) {
          .lg-card { flex-direction:column; max-width:420px; min-height:0; }
          .lg-side { width:100%; padding:40px 24px 56px; }
          .lg-accent { display:none; }
          .lg-form { padding:32px 24px 40px; }
          .lg-side::before { border-radius:0 0 50% 50% / 0 0 40px 40px; }
          .lg-side-desktop { display:none !important; }
          .lg-mobile-only { display:block; }
        }
      `}</style>

      {/* ── Illustration (page left) ── */}
      <div className="lg-illu">
        <EmergencyIllustration />
        <h1 style={{ fontSize: 'clamp(26px, 2.4vw, 36px)', fontWeight: 800, letterSpacing: -1, color: C.ink, margin: '32px 0 10px' }}>
          Une alerte, une position,<br /><span style={{ color: C.primary }}>des secours en route.</span>
        </h1>
        <p style={{ fontSize: 15, color: C.inkMuted, lineHeight: 1.6, margin: 0, maxWidth: 420 }}>
          Plateforme nationale de gestion des urgences en Guinée.
        </p>
      </div>

      <div className="lg-card">
        {/* ── Card left panel ── */}
        <div className="lg-side">
          <div style={{ textAlign: 'center', maxWidth: 280, width: '100%' }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <Logo size={60} shadow={false} />
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.3 }}>SOS VIE</div>
            <div style={{ fontSize: 10, letterSpacing: 3, opacity: 0.8, marginBottom: 32 }}>GUINÉE</div>

            <div className="lg-side-desktop">
              <h2 style={{ fontSize: 30, fontWeight: 700, letterSpacing: -0.6, margin: '0 0 12px' }}>Bon retour !</h2>
              <p style={{ fontSize: 14, lineHeight: 1.6, opacity: 0.85, margin: '0 0 36px' }}>
                Pas encore de compte ?<br />Inscrivez-vous pour signaler une urgence en quelques secondes.
              </p>
              <button className="lg-outline" onClick={() => navigate('/register')}>Créer un compte</button>

              <div style={{ marginTop: 48, fontSize: 11, opacity: 0.8, display: 'flex', justifyContent: 'center', gap: 10, alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Phone size={11} /> URGENCE <strong>18</strong></span>
              </div>
            </div>
          </div>
        </div>

        <div className="lg-accent" aria-hidden />

        {/* ── Form ── */}
        <div className="lg-form">
          <div style={{ width: '100%', maxWidth: 340, textAlign: 'center' }}>
            <h2 style={{ fontSize: 32, fontWeight: 800, color: C.primary, letterSpacing: -1, margin: '0 0 6px' }}>Bienvenue</h2>
            <p style={{ fontSize: 14, color: C.inkMuted, margin: '0 0 28px' }}>Connectez-vous à votre compte pour continuer</p>

            {error && (
              <p role="alert" style={{ margin: '0 0 16px', color: C.red, fontSize: 13.5, fontWeight: 500, textAlign: 'center' }}>{error}</p>
            )}

            {/* Email / phone toggle */}
            <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: C.paper, marginBottom: 16 }}>
              {([
                { v: 'email', icon: Mail, label: 'Email' },
                { v: 'phone', icon: Smartphone, label: 'Téléphone' },
              ] as const).map(({ v, icon: Icon, label }) => {
                const on = loginMethod === v;
                return (
                  <button key={v} type="button" className="lg-tab" onClick={() => setLoginMethod(v)}
                    style={{ background: on ? '#fff' : 'transparent', color: on ? C.primary : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                    <Icon size={14} /> {label}
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="lg-field">
                <IdIcon size={17} className="lg-ico" />
                {loginMethod === 'email' ? (
                  <input key="email" type="email" className="lg-input" placeholder="Adresse email" aria-label="Adresse email"
                    value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
                ) : (
                  <input key="phone" type="tel" className="lg-input" placeholder="+224 628 00 00 00" aria-label="Numéro de téléphone"
                    value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
                )}
              </div>

              <div className="lg-field">
                <Lock size={17} className="lg-ico" />
                <input type={showPwd ? 'text' : 'password'} required className="lg-input" placeholder="Mot de passe" aria-label="Mot de passe"
                  value={form.password} onChange={e => setForm(p => ({ ...p, password: e.target.value }))} />
                <button type="button" onClick={() => setShowPwd(s => !s)} aria-label={showPwd ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
                  style={{ position: 'absolute', right: 18, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: C.primary, display: 'flex', padding: 0 }}>
                  {showPwd ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              <div style={{ marginTop: 14 }}>
                <button type="submit" className="lg-submit" disabled={submitting}>
                  {submitting
                    ? <><span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'lgSpin .7s linear infinite' }} /> Connexion…</>
                    : 'Se connecter'}
                </button>
              </div>
            </form>

            <p style={{ fontSize: 14, color: C.inkMuted, marginTop: 24 }}>
              Pas encore de compte ?{' '}
              <button className="lg-link" onClick={() => navigate('/register')} style={{ color: C.primary, fontWeight: 700 }}>S'inscrire</button>
            </p>

            <button type="button" className="lg-home" onClick={() => navigate('/')}>
              <ArrowLeft size={16} /> Retour à l'accueil
            </button>

          </div>
        </div>
      </div>
    </div>
  );
}
