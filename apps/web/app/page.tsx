import Link from 'next/link';

export default function Home() {
  return (
    <main className="landing-shell">
      <nav className="landing-nav">
        <span className="brand">CodeForge</span>
        <Link className="button button-quiet" href="/problem">
          Open workspace
        </Link>
      </nav>
      <section className="hero">
        <p className="eyebrow">A focused coding workspace</p>
        <h1>Think in code. Get feedback without leaving the flow.</h1>
        <p className="hero-copy">
          Write, run, and refine JavaScript in a keyboard-first workspace with
          a real editor, standard input, and an honest execution console.
        </p>
        <div className="hero-actions">
          <Link className="button button-primary" href="/problem">
            Start coding <span aria-hidden="true">→</span>
          </Link>
          <span className="shortcut-hint">Run with ⌘ / Ctrl + Enter</span>
        </div>
      </section>
      <section className="feature-grid" aria-label="CodeForge features">
        <article>
          <span>01</span>
          <h2>Editor-first</h2>
          <p>Monaco editing with language modes, themes, font control, and local drafts.</p>
        </article>
        <article>
          <span>02</span>
          <h2>Useful feedback</h2>
          <p>Separate output and errors, plus execution time and exit-code visibility.</p>
        </article>
        <article>
          <span>03</span>
          <h2>Built to grow</h2>
          <p>A clear path from a local runner to an isolated queue-backed judge.</p>
        </article>
      </section>
    </main>
  );
}
