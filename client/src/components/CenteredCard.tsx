import type { ReactNode } from 'react';

export function CenteredCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="card w-full max-w-sm space-y-6">
        <h1 className="text-center">{title}</h1>
        {children}
      </div>
    </main>
  );
}
