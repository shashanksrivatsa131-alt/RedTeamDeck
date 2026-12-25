import { Chip } from "@/components/ui";

export type TheoryBlock =
  | { type: "p"; text: string }
  | { type: "code"; lang: string; caption?: string; code: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; tone: "info" | "warn" | "opsec"; title: string; text: string }
  | { type: "table"; head: string[]; rows: string[][] };

const TONE_STYLES: Record<string, { border: string; icon: string; color: string }> = {
  info: { border: "border-l-[3px] border-info", icon: "ℹ", color: "text-info" },
  warn: { border: "border-l-[3px] border-warn", icon: "△", color: "text-warn" },
  opsec: { border: "border-l-[3px] border-accent", icon: "⛨", color: "text-accent" },
};

/** Renders the canonical lesson theory blocks (same shape as prisma/content/types.ts). */
export function LessonBlocks({ blocks }: { blocks: TheoryBlock[] }) {
  return (
    <div className="space-y-3">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return (
              <p key={i} className="leading-relaxed text-[13.5px]">
                <Inline text={b.text} />
              </p>
            );
          case "code":
            return (
              <figure key={i} className="my-2">
                {b.caption && <figcaption className="text-[11px] text-muted mb-1">{b.caption}</figcaption>}
                <pre className="code-block">{b.code}</pre>
              </figure>
            );
          case "list":
            return (
              <ul key={i} className="list-disc pl-5 space-y-1 text-[13.5px]">
                {b.items.map((it, j) => (
                  <li key={j}><Inline text={it} /></li>
                ))}
              </ul>
            );
          case "callout": {
            const t = TONE_STYLES[b.tone] ?? TONE_STYLES.info;
            return (
              <div key={i} className={`card p-3 ${t.border} bg-surface2`}>
                <div className={`text-[12px] font-bold mb-0.5 ${t.color}`}>
                  {t.icon} {b.title}
                </div>
                <div className="text-[13px] text-muted leading-relaxed"><Inline text={b.text} /></div>
              </div>
            );
          }
          case "table":
            return (
              <div key={i} className="card overflow-x-auto my-2">
                <table className="w-full text-[12.5px]">
                  <thead>
                    <tr className="border-b border-edge">
                      {b.head.map((h, j) => (
                        <th key={j} className="text-left px-3 py-2 font-semibold text-muted whitespace-nowrap">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {b.rows.map((r, j) => (
                      <tr key={j} className="border-b border-edge last:border-0">
                        {r.map((c, k) => (
                          <td key={k} className="px-3 py-1.5 align-top"><Inline text={c} /></td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            );
        }
      })}
    </div>
  );
}

function Inline({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(<strong key={key++}>{tok.slice(2, -2)}</strong>);
    else parts.push(
      <code key={key++} className="rounded bg-surface2 border border-edge px-1 text-[12px]" style={{ fontFamily: "var(--mono)" }}>
        {tok.slice(1, -1)}
      </code>
    );
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <>{parts}</>;
}
