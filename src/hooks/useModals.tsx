import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { lockScroll } from '../lib/smoothScroll';
import { openExternalAuth } from '../lib/authLinks';

/** login / signup open the Vozango app (vetra.oxo1.com) in the same tab with this page as the return URL; demo opens the demo-call request pop-up. */
export type AuthMode = 'login' | 'signup' | 'demo';
/** Request pop-ups: demo call, meeting, application (product) demo and job application. */
export type LeadKind = 'demo-call' | 'meeting' | 'app-demo' | 'career';
export interface LeadRequest { kind: LeadKind; role?: string }
export type OffersTab = 'all' | 'live' | 'upcoming';

interface ModalCtx {
  searchOpen: boolean;
  openSearch: () => void;
  closeSearch: () => void;
  openAuth: (mode: AuthMode) => void;
  lead: LeadRequest | null;
  openLead: (kind: LeadKind, role?: string) => void;
  closeLead: () => void;
  /** The Book a Demo pop-up (every /book-a-demo link opens it instead of a page). */
  demoOpen: boolean;
  openDemo: () => void;
  closeDemo: () => void;
  offersOpen: boolean;
  offersTab: OffersTab;
  setOffersTab: (tab: OffersTab) => void;
  openOffers: (tab?: OffersTab) => void;
  closeOffers: () => void;
}

const Ctx = createContext<ModalCtx | null>(null);

export function ModalProvider({ children }: { children: ReactNode }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [lead, setLead] = useState<LeadRequest | null>(null);
  const [offersOpen, setOffersOpen] = useState(false);
  const [demoOpen, setDemoOpen] = useState(false);
  const [offersTab, setOffersTab] = useState<OffersTab>('all');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
      // "/" opens search too, unless the visitor is typing in a field.
      else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const t = e.target as HTMLElement | null;
        if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const locked = searchOpen || lead !== null || offersOpen || demoOpen;
    lockScroll(locked);
  }, [searchOpen, lead, offersOpen, demoOpen]);

  const openSearch = useCallback(() => setSearchOpen(true), []);
  const closeSearch = useCallback(() => setSearchOpen(false), []);
  const openAuth = useCallback((m: AuthMode) => (m === 'demo' ? setLead({ kind: 'demo-call' }) : openExternalAuth(m)), []);
  const openLead = useCallback((kind: LeadKind, role?: string) => setLead({ kind, role }), []);
  const closeLead = useCallback(() => setLead(null), []);
  const openOffers = useCallback((tab: OffersTab = 'all') => {
    setOffersTab(tab);
    setOffersOpen(true);
  }, []);
  const closeOffers = useCallback(() => setOffersOpen(false), []);
  const openDemo = useCallback(() => { setSearchOpen(false); setOffersOpen(false); setLead(null); setDemoOpen(true); }, []);
  const closeDemo = useCallback(() => setDemoOpen(false), []);

  const value = useMemo(
    () => ({
      searchOpen,
      openSearch,
      closeSearch,
      openAuth,
      lead,
      openLead,
      closeLead,
      demoOpen,
      openDemo,
      closeDemo,
      offersOpen,
      offersTab,
      setOffersTab,
      openOffers,
      closeOffers,
    }),
    [searchOpen, openSearch, closeSearch, openAuth, lead, openLead, closeLead, demoOpen, openDemo, closeDemo, offersOpen, offersTab, openOffers, closeOffers],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useModals(): ModalCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useModals must be used inside ModalProvider');
  return ctx;
}
