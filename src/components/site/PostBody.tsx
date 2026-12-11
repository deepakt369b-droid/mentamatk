import type { ReactNode } from "react";

/** Renders a minimal, safe markdown subset (## / ### headings, - lists, paragraphs). No raw HTML. */
export function PostBody({ body }: { body: string }) {
  const blocks = body.replace(/\r\n/g, "\n").split(/\n{2,}/);
  const out: ReactNode[] = [];
  blocks.forEach((b, i) => {
    const t = b.trim();
    if (!t) return;
    if (t.startsWith("### ")) out.push(<h3 key={i}>{t.slice(4)}</h3>);
    else if (t.startsWith("## ")) out.push(<h2 key={i}>{t.slice(3)}</h2>);
    else if (t.split("\n").every((l) => l.trim().startsWith("- ")))
      out.push(
        <ul key={i}>
          {t.split("\n").map((l, j) => (
            <li key={j}>{l.trim().slice(2)}</li>
          ))}
        </ul>,
      );
    else out.push(<p key={i}>{t}</p>);
  });
  return <div className="prose-body">{out}</div>;
}
