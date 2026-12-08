import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { lockScroll } from '../lib/smoothScroll';

export type AuthMode = 'login' | 'signup' | 'demo';
/** Request pop-ups: demo call, meeting, application (product) demo and job application. */
export type LeadKind = 'demo-call' | 'meeting' | 'app-demo' | 'career';
export interface LeadRequest { kind: LeadKind; role?: string }
interface ModalCtx {
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  authMode: AuthMode | null;
  openAuth: (mode: AuthMode) => void;
  closeAuth: () => void;
  lead: LeadRequest | null;
  openLead: (kind: LeadKind, role?: string) => void;
  closeLead: () => void;
}

const Ctx = createContext<ModalCtx | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode | null>(null);
  const [lead, setLead] = useState<LeadRequest | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const locked = searchOpen || authMode !== null || lead !== null;
    lockScroll(locked);
  }, [searchOpen, authMode, lead]);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openAuth = useCallback((m: AuthMode) => setAuthMode(m), []);
  const closeAuth = useCallback(() => setAuthMode(null), []);
  const openLead = useCallback((kind: LeadKind, role?: string) => setLead({ kind, role }), []);
  const closeLead = useCallback(() => setLead(null), []);

  const value = useMemo(
    () => ({ searchOpen, openSearch, closeSearch, authMode, openAuth, closeAuth, lead, openLead, closeLead }),
    [searchOpen, openSearch, closeSearch, authMode, openAuth, closeAuth, lead, openLead, closeLead],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useModals(): ModalCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useModals must be used inside ModalProvider');
  return ctx;
}
