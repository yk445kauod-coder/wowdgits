import { useState } from 'react';
import { navigate } from '../lib/route';
import { rank } from '../lib/search';
import { WIDGETS } from '../lib/registry';
import { FAMILIES } from '../lib/types';

/** Unknown route or unknown id: say so, then offer a way back in. */
export function NotFound({ path }: { path: string }) {
  const [query, setQuery] = useState('');
  const hits = query.trim() ? rank(query).slice(0, 6) : [];

  return (
    <div className="detail shell nf">
      <p className="eyebrow">
        <span className="pulse" aria-hidden="true" />
        404
      </p>
      <h1 className="fam-hero-title">Nothing at {path}</h1>
      <p className="lede">
        The page moved, or the id was never here. Search the library, or start from the gallery.
      </p>

      <form
        className="nf-search"
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (hits[0]) navigate(`/w/${hits[0].widget.id}`);
        }}
      >
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${WIDGETS.length} widgets…`}
          aria-label="Search widgets"
          autoFocus
        />
      </form>

      {hits.length > 0 && (
        <ul className="nf-hits">
          {hits.map(({ widget }) => (
            <li key={widget.id}>
              <a href={`/w/${widget.id}`}>
                <b>{widget.name}</b>
                <span>{widget.blurb}</span>
              </a>
            </li>
          ))}
        </ul>
      )}

      <div className="fam-hero-actions">
        <a className="btn btn-lime" href="/">
          All widgets
        </a>
        <a className="btn btn-ghost" href="/pages">
          Ready pages
        </a>
        <a className="btn btn-ghost" href="/systems">
          Design systems
        </a>
      </div>

      <p className="nf-families">
        {FAMILIES.map((f) => (
          <a key={f.id} href={`/family/${f.id}`}>
            {f.name}
          </a>
        ))}
      </p>
    </div>
  );
}
