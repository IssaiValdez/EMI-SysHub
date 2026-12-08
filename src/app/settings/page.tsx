"use client";

import { useState } from "react";
import { KeyRound } from "lucide-react";

export default function Settings() {
  const [apiKey, setApiKey] = useState("");
  const [saved, setSaved] = useState(false);

  function saveApiKey() {
    if (typeof window === "undefined") return;
    window.localStorage.setItem("emi_ai_api_key", apiKey);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  function clearApiKey() {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem("emi_ai_api_key");
  }

  return (
    <main className="mx-auto w-full max-w-3xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Ajustes</h1>

      <section className="rounded-2xl border border-border p-5">
        <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold">
          <KeyRound className="h-4 w-4" /> Asistente Guía IA
        </h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Puedes usar la API key gratuita de Groq, OpenRouter o Gemini. Se guarda solo en tu navegador (localStorage) y se envía al endpoint{" "}
          <code className="rounded bg-muted px-1 py-0.5 text-xs">/api/assistant</code>.
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="gsk_..."
            className="h-10 flex-1 rounded-lg border border-input bg-background px-3 text-sm"
          />
          <button onClick={saveApiKey} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Guardar</button>
          <button onClick={clearApiKey} className="h-10 rounded-lg border border-border px-4 text-sm font-medium hover:bg-accent">Borrar</button>
        </div>
        {saved ? <p className="mt-2 text-sm text-emerald-600">API key guardada en este navegador.</p> : null}
      </section>

      <section className="mt-6 rounded-2xl border border-border p-5">
        <h2 className="mb-2 text-lg font-semibold">Conexiones externas</h2>
        <p className="text-sm text-muted-foreground">Gestiona tus conexiones a Notion y OneDrive desde el módulo /resources.</p>
      </section>
    </main>
  );
}
