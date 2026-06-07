'use client';

import { useSyncExternalStore } from 'react';
import { ErrorBoundary } from '@/components/error-boundary';
import AppShell from '@/components/app-shell';

// Empty subscribers — we only use useSyncExternalStore to detect client-side rendering.
const emptySubscribe = () => () => {};

function LoadingScreen() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <main className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-rose-500 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </main>
    </div>
  );
}

export default function Home() {
  // useSyncExternalStore is the React-recommended way to detect client-side rendering.
  // On the server, getSnapshot returns false; on the client, it returns true.
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );

  if (!mounted) {
    return <LoadingScreen />;
  }

  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
