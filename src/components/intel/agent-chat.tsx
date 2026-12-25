"use client";

import { useRef, useState } from "react";
import { Bot, ExternalLink, RefreshCcw, Send, User } from "lucide-react";

type Msg = {
  role: "user" | "assistant";
  content: string;
  sources?: { url: string; name: string; host: string }[];
  model?: { key: string; name: string; role: string; accent: string; vendor: string };
};

export function AgentChat({ suggestions }: { suggestions: string[] }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  async function ask(q: string) {
    const question = q.trim();
    if (!question || busy) return;
    setInput("");
    setBusy(true);
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    setMessages((prev) => [...prev, { role: "user", content: question }]);
    try {
      const res = await fetch("/api/ai/agent", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question, history }),
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setMessages((prev) => [...prev, { role: "assistant", content: data.answer, sources: data.sources, model: data.model }]);
      } else {
        setMessages((prev) => [...prev, { role: "assistant", content: data.reason ?? "The analyst is unavailable right now — try again shortly." }]);
      }
    } catch {
      setMessages((prev) => [...prev, { role: "assistant", content: "Network error — try again in a moment." }]);
    } finally {
      setBusy(false);
      setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 60);
    }
  }

  return (
    <div className="card flex flex-col" style={{ height: "min(620px, 68vh)" }}>
      {/* transcript */}
      <div ref={listRef} className="flex-1 overflow-y-auto p-4 space-y-3.5">
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-center px-4">
            <span className="w-12 h-12 rounded-xl bg-accentsoft text-accent grid place-items-center mb-3">
              <Bot size={22} />
            </span>
            <div className="font-bold text-[14.5px]">Ask about any real-world attack</div>
            <p className="text-[12.5px] text-muted leading-relaxed mt-1 max-w-md">
              The analyst runs live internet searches and cites its sources. Every answer is grounded in the current
              public record — breaches, CVEs, threat-actor reporting, red-team tradecraft and bug bounty practice.
            </p>
            <div className="flex flex-wrap gap-1.5 justify-center mt-4 max-w-xl">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="chip hover:border-accent/60 hover:text-accent transition-colors disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((m, i) => (
          <div key={i} className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : ""}`}>
            {m.role === "assistant" && (
              <span className="w-7 h-7 rounded-lg bg-accentsoft text-accent grid place-items-center shrink-0 mt-0.5">
                <Bot size={14} />
              </span>
            )}
            <div
              className={`rounded-xl px-3.5 py-2.5 max-w-[82%] ${
                m.role === "user"
                  ? "bg-accent text-white rounded-br-sm"
                  : "bg-surface2 border border-edge rounded-tl-sm"
              }`}
            >
              <p className="text-[13px] leading-relaxed whitespace-pre-wrap">{m.content}</p>
              {m.role === "assistant" && m.model && (
                <div className="mt-1.5 mb-0.5 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full" style={{ background: m.model.accent }} />
                  <span className="text-[10px] text-muted">
                    routed to <span style={{ color: m.model.accent }}>{m.model.name}</span> — {m.model.role.toLowerCase()} doctrine
                  </span>
                </div>
              )}
              {m.sources && m.sources.length > 0 && (
                <div className="mt-2.5 pt-2 border-t border-edge space-y-1">
                  <div className="text-[10px] uppercase tracking-widest text-muted">Sources — live from the internet</div>
                  {m.sources.map((s) => (
                    <a
                      key={s.url}
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block text-[11.5px] text-accent hover:underline leading-snug truncate"
                      title={s.name}
                    >
                      <ExternalLink size={10} className="inline mr-1" />
                      {s.name.length > 76 ? s.name.slice(0, 76) + "…" : s.name}
                      <span className="text-muted"> · {s.host}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
            {m.role === "user" && (
              <span className="w-7 h-7 rounded-lg bg-surface2 border border-edge text-muted grid place-items-center shrink-0 mt-0.5">
                <User size={14} />
              </span>
            )}
          </div>
        ))}

        {busy && (
          <div className="flex gap-2.5">
            <span className="w-7 h-7 rounded-lg bg-accentsoft text-accent grid place-items-center shrink-0 mt-0.5">
              <RefreshCcw size={13} className="animate-spin" />
            </span>
            <div className="rounded-xl px-3.5 py-2.5 bg-surface2 border border-edge text-[13px] text-muted">
              Searching the internet and reading sources…
            </div>
          </div>
        )}
      </div>

      {/* input */}
      <form
        className="border-t border-edge p-3 flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask the analyst anything about real-world attacks…"
          disabled={busy}
          maxLength={600}
          className="input flex-1"
        />
        <button type="submit" disabled={busy || !input.trim()} className="btn-primary disabled:opacity-50">
          <Send size={14} />
        </button>
      </form>
    </div>
  );
}
