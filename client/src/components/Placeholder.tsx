export function Placeholder({ title, owner }: { title: string; owner: string }) {
  return (
    <main className="mx-auto max-w-3xl space-y-3 p-6">
      <h1>{title}</h1>
      <p>Por implementar ({owner}).</p>
    </main>
  );
}
