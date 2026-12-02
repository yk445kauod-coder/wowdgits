import { useState } from 'react';
import { toast } from 'sonner';
import { copyText } from '../lib/clipboard';

export function CopyButton({
  text,
  label = 'Copy',
  className = '',
}: {
  text: string;
  label?: string;
  className?: string;
}) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      className={`copy-btn ${ok ? 'is-ok' : ''} ${className}`}
      onClick={async () => {
        const done = await copyText(text);
        if (done) {
          setOk(true);
          toast.success('Copied to clipboard');
          window.setTimeout(() => setOk(false), 1600);
        }
      }}
    >
      <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {ok ? <path d="M20 6 9 17l-5-5" /> : <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h10" /></>}
      </svg>
      {ok ? 'Copied' : label}
    </button>
  );
}

export function CodeBlock({
  code,
  label,
  maxHeight = 340,
}: {
  code: string;
  label: string;
  maxHeight?: number;
}) {
  return (
    <div className="code">
      <div className="code-bar">
        <span className="code-lop">{label}</span>
        <CopyButton text={code} />
      </div>
      <pre className="code-body" style={{ maxHeight }}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
