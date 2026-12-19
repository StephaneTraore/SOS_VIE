import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { themeForRole } from '../layout/DashboardLayout';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  /** Small line under the title, e.g. when the alert was sent. */
  subtitle?: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  footer?: React.ReactNode;
}

/** Light sheet tint for each service colour. */
const SHEETS: Record<string, string> = {
  '#0369A1': '#f4f9fd',
  '#047857': '#f3faf6',
  '#b91c1c': '#fef7f5',
};

const WIDTHS = { sm: 400, md: 560, lg: 720, xl: 900 };

/**
 * Header in the user's service colour with the same white grid as the sidebar, and a lightly tinted sheet overlapping it.
 * The header and footer stay visible while the content scrolls.
 */
export default function Modal({ isOpen, onClose, title, subtitle, children, size = 'md', footer }: ModalProps) {
  const { user } = useAuth();
  const theme = themeForRole(user?.role);
  const sheet = SHEETS[theme.primary] ?? '#fff';

  useEffect(() => {
    if (!isOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = prev; };
  }, [isOpen]);

  // Rendered in <body>: an animated parent would otherwise trap the fixed overlay inside the page
  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="md-overlay"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <style>{`
            .md-overlay { position:fixed; inset:0; z-index:1000; display:flex; padding:12px; box-sizing:border-box; background:rgba(15,23,42,0.38); overflow-y:auto; }
            .md-box { background-image:linear-gradient(rgba(255,255,255,0.10) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.10) 1px, transparent 1px); background-size:32px 32px; background-position:-1px -1px; display:flex; flex-direction:column; width:100%; margin:auto; max-height:calc(100vh - 24px); max-height:calc(100dvh - 24px); border-radius:44px; overflow:hidden; box-shadow:0 30px 70px rgba(15,23,42,0.2); }
            .md-head { flex-shrink:0; display:flex; align-items:center; justify-content:space-between; gap:16px; padding:26px 32px 60px; color:#fff; }
            .md-title { margin:0; font-family:inherit; font-size:16px; font-weight:600; line-height:1.35; letter-spacing:-0.1px; color:#fff; }
            .md-sub { margin-top:2px; font-size:13px; color:rgba(255,255,255,0.8); }
            .md-close { flex-shrink:0; height:36px; padding:0 16px; border:none; border-radius:999px; background:rgba(255,255,255,0.2); color:#fff; font-family:inherit; font-size:13.5px; font-weight:600; cursor:pointer; transition: background-color .15s ease, color .15s ease; }
            .md-close:hover { background:#fff; color:#0f172a; }
            .md-sheet { position:relative; flex:1; min-height:0; display:flex; flex-direction:column; margin-top:-36px; border-radius:36px 36px 0 0; background:${sheet}; overflow:hidden; }
            .md-body { flex:1; min-height:0; overflow-y:auto; padding:28px 32px 32px; }
            .md-foot { flex-shrink:0; padding:16px 32px 26px; border-top:1px solid #e2e8f0; }
            @media (max-width: 640px) {
              .md-box { border-radius:32px; }
              .md-head { padding:20px 22px 54px; }
              .md-body { padding:24px 20px; }
              .md-foot { padding:14px 20px 20px; }
            }
          `}</style>
          <motion.div
            className="md-box"
            onClick={e => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            style={{ maxWidth: WIDTHS[size], backgroundColor: theme.primary }}
          >
            <div className="md-head">
              <div style={{ minWidth: 0 }}>
                {title && <h2 className="md-title">{title}</h2>}
                {subtitle && <div className="md-sub">{subtitle}</div>}
              </div>
              <button type="button" className="md-close" onClick={onClose}>Fermer</button>
            </div>
            <div className="md-sheet">
              <div className="md-body">{children}</div>
              {footer && <div className="md-foot">{footer}</div>}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
