export function Placeholder({ title, owner }: { title: string; owner: string }) {
  return (
    <main>
      <h1>{title}</h1>
      <p>Por implementar ({owner}).</p>
    </main>
  );
}
