"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, Send, X } from "lucide-react";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const quickPrompts = [
  "¿Cómo calulo mi nota final?",
  "¿Cómo vinculo Notion o OneDrive?",
  "¿Qué herramientas tiene SysHub?",
  "¿Cómo agendo un examen?",
];

export function AppGuideAssistant() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      content: "Hola, soy el Asistente Guía de EMI-SysHub. Puedo explicarte cómo usar el dashboard, las materias, las evaluaciones, los recordatorios, los recursos vinculados y las herramientas. ¿En qué te ayudo?",
    },
  ]);
  const [input, setInput] = useState("");
  const [reply, setReply] = useState("");
  const [source, setSource] = useState<"ai" | "local" | null>(null);
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, reply, open]);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setReply("");

    const userApiKey =
      typeof window !== "undefined" ? window.localStorage.getItem("emi_ai_api_key") ?? undefined : undefined;

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages, userApiKey }),
      });
      const data = await res.json();
      const assistantReply = data.reply ?? "No pude generar una respuesta ahora mismo.";
      setReply(assistantReply);
      setSource(data.source ?? "local");
      setMessages((prev) => [...prev, { role: "assistant", content: assistantReply }]);
    } catch {
      setSource("local");
      setReply("Estoy en modo local de ayuda. Puedes preguntarme sobre notas, recordatorios, recursos o herramientas.");
      setMessages((prev) => [...prev, { role: "assistant", content: "Estoy en modo local de ayuda..." }]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      {open ? (
        <div className="fixed bottom-24 right-4 z-50 flex h-[420px] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <p className="flex items-center gap-2 text-sm font-semibold">
              <Bot className="h-4 w-4" /> Asistente Guía
            </p>
            <button aria-label="Cerrar asistente" onClick={() => setOpen(false)} className="rounded p-1 text-muted-foreground hover:bg-accent">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`mb-2 rounded-lg px-3 py-2 ${m.role === "user" ? "ml-auto bg-primary text-primary-foreground" : "bg-muted"}`}>
                {m.content}
              </div>
            ))}
            {reply ? <div className="mb-2 rounded-lg bg-muted px-3 py-2">{reply}</div> : null}
            <div ref={bottomRef} />
          </div>
          <div className="flex flex-wrap gap-2 border-t border-border px-3 py-2">
            {quickPrompts.map((q) => (
              <button key={q} onClick={() => send(q)} className="rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:bg-accent">
                {q}
              </button>
            ))}
          </div>
          <form
            className="flex items-center gap-2 border-t border-border p-3"
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Pregunta al asistente..."
              className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm outline-none focus:ring-2 focus:ring-ring"
            />
            <button type="submit" aria-label="Enviar" className="rounded-lg bg-primary p-2 text-primary-foreground">
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      ) : null}
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir asistente"
        className="fixed bottom-4 right-4 z-50 rounded-full bg-primary p-4 text-primary-foreground shadow-lg transition-transform hover:scale-105"
      >
        <Bot className="h-5 w-5" />
      </button>
    </>
  );
}
