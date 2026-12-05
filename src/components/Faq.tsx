import { FAQ } from '../lib/faq';

export function Faq() {
  return (
    <div className="detail shell faq">
      <div className="d-bar">
        <a className="back" href="/">
          <span aria-hidden="true">←</span> All widgets
        </a>
        <span className="crumb">
          <i>/</i> faq
        </span>
      </div>

      <header className="fam-hero">
        <p className="eyebrow">
          <span className="pulse" aria-hidden="true" />
          questions
        </p>
        <h1>Short answers, no marketing.</h1>
        <p className="lede">
          Licence, cost, embedding and agent access — the twelve questions people actually ask before pasting a
          widget into a client project.
        </p>
      </header>

      <div className="faq-list">
        {FAQ.map((qa) => (
          <section className="faq-item" key={qa.q} id={qa.q.toLowerCase().replace(/[^a-z0-9]+/g, '-')}>
            <h2>{qa.q}</h2>
            <p>{qa.a}</p>
          </section>
        ))}
      </div>

      <div className="faq-more">
        <a className="btn btn-lime" href="/templates">
          Browse templates
        </a>
        <a className="btn btn-ghost" href="/agents">
          MCP server
        </a>
        <a className="btn btn-ghost" href="/how">
          How to embed
        </a>
      </div>
    </div>
  );
}
