'use client';

import dynamic from 'next/dynamic';
import { ErrorBoundary } from '@/components/error-boundary';

// Use dynamic import with ssr: false to completely eliminate hydration mismatches.
// The app relies on Zustand persist (localStorage) which is unavailable during SSR,
// causing the server to render default state while the client renders persisted state.
// By skipping SSR, the component only renders on the client where localStorage is available.
const AppShell = dynamic(() => import('@/components/app-shell'), {
  ssr: false,
  loading: () => (
    <div className="min-h-screen flex flex-col bg-background">
      <main className="flex-1 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-rose-500 border-t-transparent" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </main>
    </div>
  ),
});

export default function Home() {
  return (
    <ErrorBoundary>
      <AppShell />
    </ErrorBoundary>
  );
}
