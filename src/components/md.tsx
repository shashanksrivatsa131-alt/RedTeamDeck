import { Chip } from "@/components/ui";

/** Minimal markdown-lite renderer: paragraphs, **bold**, `code`, - lists. Safe (no HTML). */
export function MD({ text, className = "" }: { text: string; className?: string }) {
  const blocks = text.split(/\n\s*\n/).map((b) => b.trim()).filter(Boolean);
  const out = blocks.map((block, i) => {
    const lines = block.split("\n").map((l) => l.trim());
    if (lines.every((l) => /^[-*]\s+/.test(l))) {
      return (
        <ul key={i} className="list-disc pl-5 space-y-1 my-2">
          {lines.map((l, j) => (
            <li key={j}><Spans text={l.replace(/^[-*]\s+/, "")} /></li>
          ))}
        </ul>
      );
    }
    if (lines.length > 1 && /^\d+\.\s+/.test(lines[0]) && lines.every((l) => /^\d+\.\s+/.test(l))) {
      return (
        <ol key={i} className="list-decimal pl-5 space-y-1 my-2">
          {lines.map((l, j) => (
            <li key={j}><Spans text={l.replace(/^\d+\.\s+/, "")} /></li>
          ))}
        </ol>
      );
    }
    return (
      <p key={i} className="my-2 leading-relaxed">
        <Spans text={block.replace(/\n/g, " ")} />
      </p>
    );
  });
  return <div className={className}>{out}</div>;
}

function Spans({ text }: { text: string }) {
  // split on **bold** and `code`
  const parts: React.ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) parts.push(<span key={key++}>{text.slice(last, m.index)}</span>);
    const tok = m[0];
    if (tok.startsWith("**")) parts.push(<strong key={key++}>{tok.slice(2, -2)}</strong>);
    else parts.push(
      <code key={key++} className="rounded bg-surface2 border border-edge px-1 py-0.5 text-[12px]" style={{ fontFamily: "var(--mono)" }}>
        {tok.slice(1, -1)}
      </code>
    );
    last = m.index + tok.length;
  }
  if (last < text.length) parts.push(<span key={key++}>{text.slice(last)}</span>);
  return <>{parts}</>;
}

export function LevelChip({ level }: { level: string }) {
  const map: Record<string, string> = {
    easy: "text-ok border-ok/40",
    medium: "text-warn border-warn/40",
    hard: "text-accent border-accent/40",
    insane: "text-[#b00b69] border-[#b00b69]/40",
  };
  return <Chip className={map[level] ?? ""}>{level}</Chip>;
}

export function CatChip({ cat }: { cat: string }) {
  const map: Record<string, string> = {
    web: "text-info border-info/40",
    crypto: "text-ok border-ok/40",
    forensics: "text-warn border-warn/40",
    reversing: "text-[#b00b69] border-[#b00b69]/40",
    pwn: "text-accent border-accent/40",
    osint: "text-muted",
    misc: "text-muted",
  };
  return <Chip className={map[cat] ?? ""}>{cat}</Chip>;
}
