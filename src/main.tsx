import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.tsx';
import { UpdatePrompt } from './components/UpdatePrompt';
import { CrashPrompt } from './components/CrashPrompt';
import { recordJsError } from './lib/crash-report';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastProvider } from './hooks/useToast';
import { Toast } from './components/Toast';
import { startConnectionMonitor } from './lib/connection';
import { initLocale } from './lib/i18n';
import { initMotionPreference } from './lib/motion';
import { registerAuthLinkHandler } from './lib/nativeAuthLinks';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import './index.css';
import { isMobileNative } from './lib/platform';
import { supabaseConfigError } from './lib/supabase';
import { DemoApp } from './components/DemoApp';

// Outside React: the wake watchdog and the socket-health poll are one
// per-document concern, not per-mount, and they have to survive StrictMode's
// double-mount without doubling their timers.
startConnectionMonitor();

// Also before the first render: a frame painted before the stored language
// lands would open the app in English and visibly correct itself, and every
// string on that frame is one somebody has to read twice.
initLocale();

// Before the first render, not inside a component: `data-motion` decides which
// of the two animation sets every stylesheet rule resolves to, and a frame
// painted before it lands would open the app in the restrained one and then
// visibly switch.
initMotionPreference();

// Kept as context for a crash report, never reported on their own: the crypto
// layer is exactly the kind of code that fails asynchronously and silently, and
// the rejection before a crash is often the reason for it. See crash-report.ts.
window.addEventListener('unhandledrejection', (event) => recordJsError('rejection', event.reason));

if (isMobileNative()) {
  // Also outside React, and before the first render: a link tapped while the
  // app was killed is already waiting in the launch intent, and the listener
  // has to exist before Android delivers it.
  registerAuthLinkHandler();
}

const root = createRoot(document.getElementById('root')!);

if (supabaseConfigError) {
  root.render(<DemoApp />);
  /* Demo mode uses in-memory sample data only; no Supabase project is needed. */
  /*
  root.render(
    <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: 24, background: '#1d242c', color: '#fff', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 420, textAlign: 'center' }}>
        <h1 style={{ fontSize: 22, fontWeight: 700 }}>Nearside necesita configuración</h1>
        <p style={{ marginTop: 12, lineHeight: 1.6 }}>{supabaseConfigError}</p>
        <p style={{ marginTop: 12, opacity: .8, lineHeight: 1.6 }}>En GitHub → Settings → Secrets and variables → Actions, agrega los secretos VITE_SUPABASE_URL y VITE_SUPABASE_ANON_KEY. Después vuelve a compilar el APK.</p>
      </div>
    </div>
  );
  */
} else {
  root.render(
    <StrictMode>
    {/* Outermost: a crash inside ToastProvider itself must still be caught. */}
    <ErrorBoundary>
      <ToastProvider>
        <App />
        <Toast />
        <UpdatePrompt />
        <CrashPrompt />
      </ToastProvider>
    </ErrorBoundary>
  </StrictMode>
  );
}
