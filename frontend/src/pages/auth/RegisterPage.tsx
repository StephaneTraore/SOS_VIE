import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Mail, Smartphone, Lock, Eye, EyeOff, ArrowLeft, ArrowRight, Phone, User, Check, Info,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { Role } from '../../types';
import Logo from '../../components/common/Logo';
import EmergencyIllustration from '../../components/common/EmergencyIllustration';

const C = {
  primary: '#0369A1',
  primaryHover: '#075985',
  primarySoft: '#e0f2fe',
  field: '#e0f2fe',
  ink: '#0f172a',
  inkMuted: '#64748b',
  inkFaint: '#94a3b8',
  border: '#e2e8f0',
  paper: '#f1f5f9',
  red: '#dc2626',
  amber: '#d97706',
  green: '#16a34a',
};

const GRID = 'linear-gradient(rgba(14,165,233,0.22) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.22) 1px, transparent 1px)';

const steps = ['Identité', 'Sécurité', 'Confirmation'];

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  icon: React.ElementType;
  trailing?: React.ReactNode;
  invalid?: boolean;
};

function Field({ icon: Icon, trailing, invalid, ...input }: FieldProps) {
  return (
    <div className="rg-field">
      <Icon size={17} className="rg-ico" />
      <input className={`rg-input ${invalid ? 'is-invalid' : ''}`} {...input} />
      {trailing}
    </div>
  );
}

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [loginMethod, setLoginMethod] = useState<'email' | 'phone'>('email');
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [form, setForm] = useState({
    role: 'citizen' as Role, firstName: '', lastName: '', email: '',
    phone: '', password: '', confirmPassword: '', acceptTerms: false,
  });

  const update = (field: string, value: any) => setForm(p => ({ ...p, [field]: value }));
  const isCitizen = form.role === 'citizen';
  const byPhone = loginMethod === 'phone' && isCitizen;

  const handleSubmit = async () => {
    setError('');
    if (!form.firstName || !form.lastName) return setError('Veuillez renseigner votre nom complet');
    if (byPhone) {
      if (!form.phone) return setError('Numéro de téléphone requis');
    } else {
      if (!form.email) return setError('Email requis');
      if (!form.phone) return setError('Téléphone requis');
    }
    if (form.password.length < 8) return setError('Mot de passe : 8 caractères minimum');
    if (form.password !== form.confirmPassword) return setError('Les mots de passe ne correspondent pas');
    if (!form.acceptTerms) return setError("Acceptez les conditions d'utilisation");
    const emailToUse = form.email || `${form.phone.replace(/\s/g, '')}@sos-phone.gn`;
    setSubmitting(true);
    try {
      await register({ role: form.role, firstName: form.firstName, lastName: form.lastName, email: emailToUse, phone: form.phone, password: form.password, loginMethod: byPhone ? 'phone' : 'email' });
    } catch (err: any) { setError(err.message); } finally { setSubmitting(false); }
  };

  const nextStep = () => {
    setError('');
    if (step === 0) {
      if (!form.firstName || !form.lastName) return setError('Prénom et nom requis');
      if (byPhone) {
        if (!form.phone) return setError('Numéro de téléphone requis');
      } else {
        if (!form.email) return setError('Email requis');
      }
    }
    setStep(s => s + 1);
  };

  const pwdLen = form.password.length;
  const strength = pwdLen < 6
    ? { label: 'Trop court', color: C.red }
    : pwdLen < 10
      ? { label: 'Moyen', color: C.amber }
      : { label: 'Fort', color: C.green };
  const confirmMismatch = !!form.confirmPassword && form.confirmPassword !== form.password;
  const confirmMatch = !!form.confirmPassword && form.confirmPassword === form.password;

  const eyeBtn = (shown: boolean, toggle: () => void) => (
    <button type="button" className="rg-eye" onClick={toggle} aria-label={shown ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
      {shown ? <EyeOff size={17} /> : <Eye size={17} />}
    </button>
  );

  const hint = (text: React.ReactNode, color = C.inkMuted) => (
    <div style={{ fontSize: 12, color, margin: '6px 0 0 20px', textAlign: 'left' }}>{text}</div>
  );

  return (
    <div className="rg-page">
      <style>{`
        @keyframes rgIn { from { opacity:0; transform:translateY(16px); } to { opacity:1; transform:none; } }
        @keyframes rgStep { from { opacity:0; transform:translateX(12px); } to { opacity:1; transform:none; } }
        @keyframes rgSpin { to { transform:rotate(360deg); } }

        .rg-page { min-height:100vh; display:flex; align-items:center; justify-content:flex-start; gap:clamp(24px, 4vw, 64px); padding:32px clamp(16px, 3vw, 48px); background:${C.paper}; font-family:Inter, sans-serif; position:relative; box-sizing:border-box; }
        .rg-page::before { content:''; position:absolute; inset:0; background-image:${GRID}; background-size:50px 50px; pointer-events:none; }

        /* Register card, on the left */
        .rg-card { position:relative; width:100%; max-width:860px; min-height:600px; display:flex; background:#fff; border-radius:28px; overflow:hidden; box-shadow:0 24px 60px rgba(15,23,42,0.10); animation: rgIn .5s ease both; }

        /* Illustration filling the right side of the page */
        .rg-illu { position:relative; flex:1; min-width:0; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; animation: rgIn .5s .1s ease both; }

        .rg-form { flex:1; display:flex; align-items:center; justify-content:center; padding:44px 40px; position:relative; }

        /* Card right blue panel with curved left edge */
        .rg-side { position:relative; width:40%; flex-shrink:0; color:#fff; display:flex; align-items:center; justify-content:center; padding:48px 36px 48px 56px; }
        .rg-side::before { content:''; position:absolute; inset:0; background:${C.primary}; border-radius:50% 0 0 50% / 50% 0 0 50%; }
        .rg-side > * { position:relative; }
        .rg-accent { position:absolute; top:-120px; left:-120px; width:220px; height:220px; border-radius:50%; background:${C.primary}; }

        .rg-outline { padding:12px 40px; border-radius:999px; border:1.5px solid rgba(255,255,255,0.8); background:transparent; color:#fff; font-size:13px; font-weight:600; letter-spacing:1px; text-transform:uppercase; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
        .rg-outline:hover { background:#fff; color:${C.primary}; }

        .rg-field { position:relative; }
        .rg-field svg.rg-ico { position:absolute; left:20px; top:50%; transform:translateY(-50%); color:${C.primary}; pointer-events:none; }
        .rg-input { width:100%; box-sizing:border-box; padding:14px 48px 14px 50px; border-radius:999px; border:1.5px solid transparent; background:${C.field}; font-size:14px; color:${C.ink}; outline:none; transition: border-color .15s ease, background-color .15s ease; }
        .rg-input::placeholder { color:#5b8db0; }
        .rg-input:focus { border-color:${C.primary}; background:#fff; }
        .rg-input.is-invalid { border-color:${C.red}; }
        .rg-eye { position:absolute; right:18px; top:50%; transform:translateY(-50%); background:none; border:none; cursor:pointer; color:${C.primary}; display:flex; padding:0; }

        .rg-btn { flex:1; padding:14px 20px; border-radius:999px; font-size:14px; font-weight:700; letter-spacing:.5px; cursor:pointer; display:inline-flex; align-items:center; justify-content:center; gap:8px; transition: background-color .15s ease, border-color .15s ease; }
        .rg-btn-primary { border:none; background:${C.primary}; color:#fff; }
        .rg-btn-primary:hover:not(:disabled) { background:${C.primaryHover}; }
        .rg-btn-primary:disabled { opacity:.7; cursor:not-allowed; }
        .rg-btn-ghost { border:1.5px solid ${C.border}; background:#fff; color:${C.ink}; }
        .rg-btn-ghost:hover { border-color:${C.inkFaint}; }

        .rg-tab { flex:1; padding:9px; border-radius:999px; border:none; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:6px; transition: background-color .15s ease, color .15s ease; }
        .rg-anim { animation: rgStep .3s ease both; }
        .rg-grid-2 { display:grid; grid-template-columns:1fr 1fr; gap:12px; }

        .rg-home { margin-top:14px; display:inline-flex; align-items:center; gap:6px; padding:0; border:none; background:none; color:${C.primary}; font-size:14px; font-weight:600; cursor:pointer; }
        .rg-link { background:none; border:none; padding:0; cursor:pointer; font:inherit; }

        @media (max-width: 1100px) {
          .rg-page { justify-content:center; }
          .rg-illu { display:none; }
        }
        @media (max-width: 800px) {
          .rg-card { flex-direction:column-reverse; max-width:440px; min-height:0; }
          .rg-side { width:100%; padding:40px 24px 56px; }
          .rg-side::before { border-radius:0 0 50% 50% / 0 0 40px 40px; }
          .rg-side-desktop { display:none !important; }
          .rg-accent { display:none; }
          .rg-form { padding:32px 20px 40px; }
        }
        @media (max-width: 420px) {
          .rg-grid-2 { grid-template-columns:1fr; }
        }
      `}</style>

      <div className="rg-card">
        <div className="rg-accent" aria-hidden />

        {/* ── Form ── */}
        <div className="rg-form">
          <div style={{ width: '100%', maxWidth: 380, textAlign: 'center' }}>
            <h1 style={{ fontSize: 30, fontWeight: 800, color: C.primary, letterSpacing: -1, margin: '0 0 6px' }}>Créer un compte</h1>
            <p style={{ fontSize: 14, color: C.inkMuted, margin: '0 0 24px' }}>Inscription gratuite en 3 étapes</p>

            {/* Stepper */}
            <div style={{ display: 'flex', alignItems: 'flex-start', marginBottom: 24 }}>
              {steps.map((label, i) => {
                const done = i < step;
                const current = i === step;
                return (
                  <React.Fragment key={label}>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, width: 72 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700,
                        background: done || current ? C.primary : '#fff', color: done || current ? '#fff' : C.inkFaint,
                        border: `2px solid ${done || current ? C.primary : C.border}`,
                        boxShadow: current ? `0 0 0 4px ${C.primarySoft}` : 'none', transition: 'all .3s ease',
                      }}>
                        {done ? <Check size={15} strokeWidth={3} /> : i + 1}
                      </div>
                      <span style={{ fontSize: 11, fontWeight: current ? 700 : 500, color: current ? C.primary : C.inkMuted }}>{label}</span>
                    </div>
                    {i < steps.length - 1 && (
                      <div style={{ flex: 1, height: 2, marginTop: 15, background: C.border, borderRadius: 1, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: i < step ? '100%' : '0%', background: C.primary, transition: 'width .4s ease' }} />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {error && (
              <p role="alert" style={{ margin: '0 0 16px', color: C.red, fontSize: 13.5, fontWeight: 500, textAlign: 'center' }}>{error}</p>
            )}

            {/* ── Step 0: Identity ── */}
            {step === 0 && (
              <div key="s0" className="rg-anim" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {isCitizen && (
                  <div style={{ display: 'flex', gap: 4, padding: 4, borderRadius: 999, background: C.paper, marginBottom: 4 }}>
                    {([
                      { v: 'email', icon: Mail, label: 'Par email' },
                      { v: 'phone', icon: Smartphone, label: 'Par téléphone' },
                    ] as const).map(({ v, icon: Icon, label }) => {
                      const on = loginMethod === v;
                      return (
                        <button key={v} type="button" className="rg-tab" onClick={() => setLoginMethod(v)}
                          style={{ background: on ? '#fff' : 'transparent', color: on ? C.primary : C.inkMuted, fontWeight: on ? 600 : 500 }}>
                          <Icon size={14} /> {label}
                        </button>
                      );
                    })}
                  </div>
                )}

                <div className="rg-grid-2">
                  <Field icon={User} placeholder="Prénom" aria-label="Prénom" value={form.firstName} onChange={e => update('firstName', e.target.value)} />
                  <Field icon={User} placeholder="Nom" aria-label="Nom" value={form.lastName} onChange={e => update('lastName', e.target.value)} />
                </div>

                {byPhone ? (
                  <>
                    <div>
                      <Field icon={Smartphone} type="tel" placeholder="+224 628 00 00 00" aria-label="Téléphone" value={form.phone} onChange={e => update('phone', e.target.value)} />
                      {hint('Vous utiliserez ce numéro pour vous connecter')}
                    </div>
                    <Field icon={Mail} type="email" placeholder="Email (optionnel)" aria-label="Email (optionnel)" value={form.email} onChange={e => update('email', e.target.value)} />
                  </>
                ) : (
                  <>
                    <div>
                      <Field icon={Mail} type="email" placeholder="Adresse email" aria-label="Adresse email" value={form.email} onChange={e => update('email', e.target.value)} />
                      {isCitizen && hint('Vous utiliserez cet email pour vous connecter')}
                    </div>
                    <Field icon={Smartphone} type="tel" placeholder="Téléphone : +224 628 00 00 00" aria-label="Téléphone" value={form.phone} onChange={e => update('phone', e.target.value)} />
                  </>
                )}
              </div>
            )}

            {/* ── Step 1: Security ── */}
            {step === 1 && (
              <div key="s1" className="rg-anim" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <Field icon={Lock} type={showPwd ? 'text' : 'password'} placeholder="Mot de passe (8 car. min.)" aria-label="Mot de passe"
                    value={form.password} onChange={e => update('password', e.target.value)}
                    trailing={eyeBtn(showPwd, () => setShowPwd(s => !s))} />
                  {pwdLen > 0 && (
                    <div style={{ margin: '10px 20px 0' }}>
                      <div style={{ height: 4, background: C.border, borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${Math.min(100, (pwdLen / 12) * 100)}%`, background: strength.color, transition: 'all .3s ease' }} />
                      </div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: strength.color, marginTop: 5, textAlign: 'left' }}>{strength.label}</div>
                    </div>
                  )}
                </div>
                <div>
                  <Field icon={Lock} type={showConfirmPwd ? 'text' : 'password'} placeholder="Confirmer le mot de passe" aria-label="Confirmer le mot de passe"
                    value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} invalid={confirmMismatch}
                    trailing={eyeBtn(showConfirmPwd, () => setShowConfirmPwd(s => !s))} />
                  {confirmMatch && hint(<span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 600 }}><Check size={13} strokeWidth={3} /> Mots de passe identiques</span>, C.green)}
                  {confirmMismatch && hint('Les mots de passe ne correspondent pas', C.red)}
                </div>
              </div>
            )}

            {/* ── Step 2: Confirm ── */}
            {step === 2 && (
              <div key="s2" className="rg-anim" style={{ textAlign: 'left' }}>
                <div style={{ background: C.paper, borderRadius: 18, padding: '6px 18px', marginBottom: 14 }}>
                  {([
                    ['Nom', `${form.firstName} ${form.lastName}`],
                    ...(byPhone
                      ? [['Connexion par', form.phone], ...(form.email ? [['Email', form.email]] : [])]
                      : [['Email', form.email], ['Téléphone', form.phone]]),
                  ] as [string, string][]).map(([k, v], i) => (
                    <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', fontSize: 14, padding: '12px 0', borderTop: i ? `1px solid ${C.border}` : 'none' }}>
                      <span style={{ color: C.inkMuted }}>{k}</span>
                      <span style={{ fontWeight: 600, color: C.ink, textAlign: 'right' }}>{v || '—'}</span>
                    </div>
                  ))}
                </div>
                {byPhone && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 12, background: C.primarySoft, color: C.primary, fontSize: 13, marginBottom: 14 }}>
                    <Info size={15} style={{ flexShrink: 0 }} /> Vous vous connecterez avec <strong>{form.phone}</strong>
                  </div>
                )}
                <label style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                  <input type="checkbox" checked={form.acceptTerms} onChange={e => update('acceptTerms', e.target.checked)} style={{ marginTop: 3, accentColor: C.primary, width: 16, height: 16, flexShrink: 0 }} />
                  <span style={{ fontSize: 13, color: C.inkMuted, lineHeight: 1.6 }}>
                    J'accepte les <strong style={{ color: C.primary }}>conditions d'utilisation</strong> et la <strong style={{ color: C.primary }}>politique de confidentialité</strong>
                  </span>
                </label>
              </div>
            )}

            {/* Navigation */}
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              {step > 0 && (
                <button type="button" className="rg-btn rg-btn-ghost" onClick={() => { setError(''); setStep(s => s - 1); }}>
                  <ArrowLeft size={16} /> Retour
                </button>
              )}
              {step < steps.length - 1 ? (
                <button type="button" className="rg-btn rg-btn-primary" onClick={nextStep}>
                  Continuer <ArrowRight size={16} />
                </button>
              ) : (
                <button type="button" className="rg-btn rg-btn-primary" onClick={handleSubmit} disabled={submitting}>
                  {submitting
                    ? <><span style={{ width: 16, height: 16, border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'rgSpin .7s linear infinite' }} /> Création…</>
                    : <><Check size={16} strokeWidth={3} /> Créer mon compte</>}
                </button>
              )}
            </div>

            <p style={{ fontSize: 14, color: C.inkMuted, marginTop: 22 }}>
              Déjà inscrit ?{' '}
              <button className="rg-link" onClick={() => navigate('/login')} style={{ color: C.primary, fontWeight: 700 }}>Se connecter</button>
            </p>

            <button type="button" className="rg-home" onClick={() => navigate('/')}>
              <ArrowLeft size={16} /> Retour à l'accueil
            </button>
          </div>
        </div>

        {/* ── Card right panel ── */}
        <div className="rg-side">
          <div style={{ textAlign: 'center', maxWidth: 260, width: '100%' }}>
            <div style={{ width: 84, height: 84, borderRadius: '50%', background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px' }}>
              <Logo size={60} shadow={false} />
            </div>
            <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.3 }}>SOS VIE</div>
            <div style={{ fontSize: 10, letterSpacing: 3, opacity: 0.8, marginBottom: 32 }}>GUINÉE</div>

            <div className="rg-side-desktop">
              <h2 style={{ fontSize: 28, fontWeight: 700, letterSpacing: -0.6, margin: '0 0 12px' }}>Déjà membre ?</h2>
              <p style={{ fontSize: 14, lineHeight: 1.6, opacity: 0.85, margin: '0 0 36px' }}>
                Connectez-vous pour accéder à votre espace et suivre vos alertes.
              </p>
              <button className="rg-outline" onClick={() => navigate('/login')}>Se connecter</button>

              <div style={{ marginTop: 48, fontSize: 11, opacity: 0.8, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <Phone size={11} /> URGENCE <strong>18</strong>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Illustration (page right) ── */}
      <div className="rg-illu">
        <EmergencyIllustration />
        <h2 style={{ fontSize: 'clamp(26px, 2.4vw, 36px)', fontWeight: 800, letterSpacing: -1, color: C.ink, margin: '32px 0 10px' }}>
          Rejoignez le réseau,<br /><span style={{ color: C.primary }}>aidez à sauver des vies.</span>
        </h2>
        <p style={{ fontSize: 15, color: C.inkMuted, lineHeight: 1.6, margin: 0, maxWidth: 420 }}>
          Plateforme nationale de gestion des urgences en Guinée.
        </p>
      </div>
    </div>
  );
}
