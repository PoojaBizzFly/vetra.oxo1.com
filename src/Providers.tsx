import type { ReactNode } from 'react';
import { LazyMotion, MotionConfig } from 'framer-motion';

// Animation features load in parallel with the page instead of blocking it.
const loadMotionFeatures = () => import('./lib/motionFeatures').then((r) => r.default);
import { ThemeProvider } from './hooks/useTheme';
import { ToastProvider } from './hooks/useToast';
import { ModalProvider } from './hooks/useModals';

/** App-wide providers, shared by the browser entry and the build-time prerenderer. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={loadMotionFeatures}>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <ModalProvider>{children}</ModalProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
    </LazyMotion>
  );
}
