import type { ReactNode } from 'react';
import { BottomNav } from './BottomNav';
import { GlowBackdrop } from './GlowBackdrop';
import { SidebarNav } from './SidebarNav';
import { TopAppBar } from './TopAppBar';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="relative flex min-h-dvh text-ink">
      <GlowBackdrop />
      <SidebarNav />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopAppBar />
        <main className="mx-auto w-full max-w-6xl flex-1 px-4 pt-5 pb-24 sm:px-6 lg:px-8 lg:pb-10">
          {children}
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
