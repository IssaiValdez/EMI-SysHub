"use client";

import { useEffect, useState } from "react";
import { ExternalLink, Link2, Unlink } from "lucide-react";
import { supabaseBrowserClient } from "@/lib/supabase/client";
import type { ExternalConnection, LinkedResource, Provider } from "@/lib/types";

interface ResourcesPageData {
  connections: ExternalConnection[];
  resources: LinkedResource[];
}

export default function Resources() {
  const [data, setData] = useState<ResourcesPageData | null>(null);
  const [notionItems, setNotionItems] = useState<Array<{ id: string; title: string; url: string }>>([]);
  const [onedriveItems, setOnedriveItems] = useState<Array<{ id: string; name: string; webUrl?: string; mimeType?: string }>>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [provider, setProvider] = useState<Provider>("notion");
  const [manualUrl, setManualUrl] = useState("");
  const [manualTitle, setManualTitle] = useState("");
  const [message, setMessage] = useState("");

  async function loadConnections() {
    const supabase = supabaseBrowserClient;
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) {
      setData({ connections: [], resources: [] });
      return;
    }

    const [connectionsRes, resourcesRes] = await Promise.all([
      supabase.from("external_connections").select("*").eq("user_id", userId),
      supabase.from("linked_resources").select("*").eq("user_id", userId).order("created_at", { ascending: false }),
    ]);

    setData({
      connections: (connectionsRes.data as ExternalConnection[]) ?? [],
      resources: (resourcesRes.data as LinkedResource[]) ?? [],
    });
  }

  useEffect(() => {
    loadConnections();
  }, []);

  async function loadItems(providerName: Provider, userId?: string) {
    const supabase = supabaseBrowserClient;
    const { data: sessionData } = await supabase.auth.getSession();
    const uid = userId ?? sessionData?.session?.user?.id;
    if (!uid) return;

    setLoadingItems(true);
    const res = await fetch(`/api/integrations/${providerName}/items?userId=${uid}`);
    const json = await res.json();
    if (providerName === "notion") {
      setNotionItems((json?.results as Array<{ id: string; title: string; url: string }>) ?? []);
    } else {
      setOnedriveItems((json?.items as Array<{ id: string; name: string; webUrl?: string; mimeType?: string }>) ?? []);
    }
    setLoadingItems(false);
  }

  async function addManualResource(e: React.FormEvent) {
    e.preventDefault();
    const supabase = supabaseBrowserClient;
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) {
      setMessage("Debes iniciar sesión para vincular recursos.");
      return;
    }

    const detectedProvider: Provider = /notion\.so/i.test(manualUrl) ? "notion" : "onedrive";
    const resourceKind = detectedProvider === "notion" ? "page" : "document";

    const { error } = await supabase.from("linked_resources").insert({
      user_id: userId,
      provider: detectedProvider,
      resource_kind: resourceKind,
      external_id: manualUrl,
      title: manualTitle || manualUrl,
      external_url: manualUrl,
      mime_or_icon: detectedProvider === "notion" ? "page" : "file",
    });

    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }

    setMessage("Recurso vinculado manualmente.");
    setManualUrl("");
    setManualTitle("");
    await loadConnections();
  }

  const hasConnection = (p: Provider) => (data?.connections ?? []).some((c) => c.provider === p);

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Recursos</h1>

      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border p-5">
          <h2 className="mb-3 text-lg font-semibold">Conexiones</h2>
          <div className="space-y-2">
            <a href="/api/integrations/notion/connect" className="block rounded-lg border border-border p-2 text-sm font-medium hover:bg-accent">Conectar con Notion</a>
            <a href="/api/integrations/onedrive/connect" className="block rounded-lg border border-border p-2 text-sm font-medium hover:bg-accent">Conectar con OneDrive</a>
          </div>
        </div>

        <div className="rounded-2xl border border-border p-5">
          <h2 className="mb-3 text-lg font-semibold">Vínculo manual</h2>
          <form onSubmit={addManualResource} className="space-y-2">
            <select value={provider} onChange={(e) => setProvider(e.target.value as Provider)} className="h-10 w-full rounded-lg border border-input bg-background px-3 text-sm">
              <option value="notion">Notion</option>
              <option value="onedrive">OneDrive</option>
            </select>
            <input required value={manualUrl} onChange={(e) => setManualUrl(e.target.value)} placeholder="https://..." className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
            <input value={manualTitle} onChange={(e) => setManualTitle(e.target.value)} placeholder="Título (opcional)" className="h-10 rounded-lg border border-input bg-background px-3 text-sm" />
            <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
              <Link2 className="h-4 w-4" /> Vincular
            </button>
          </form>
          {message ? <p className="mt-2 text-sm text-muted-foreground">{message}</p> : null}
        </div>
      </section>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border p-5">
          <h2 className="mb-3 text-lg font-semibold">Recursos vinculados</h2>
          <ul className="space-y-2">
            {(data?.resources ?? []).map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-2 rounded-lg border border-border p-2 text-sm">
                <a href={r.external_url} target="_blank" rel="noreferrer" className="flex items-center gap-2 font-medium hover:underline">
                  <ExternalLink className="h-4 w-4 text-muted-foreground" /> {r.title}
                </a>
                <span className="rounded-full border border-border px-2 py-0.5 text-xs text-muted-foreground">{r.provider}</span>
              </li>
            ))}
            {(data?.resources ?? []).length === 0 ? <p className="text-sm text-muted-foreground">Aún no hay recursos vinculados.</p> : null}
          </ul>
        </div>

        <div className="rounded-2xl border border-border p-5">
          <h2 className="mb-3 text-lg font-semibold">Listado externo</h2>
          <div className="flex gap-2">
            <button onClick={() => loadItems("notion")} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              Notion {hasConnection("notion") ? "" : "(no conectado)"}
            </button>
            <button onClick={() => loadItems("onedrive")} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              OneDrive {hasConnection("onedrive") ? "" : "(no conectado)"}
            </button>
          </div>
          {loadingItems ? <p className="mt-3 text-sm text-muted-foreground">Cargando…</p> : null}
          <ul className="mt-3 space-y-2">
            {provider === "notion" ? (
              notionItems.length > 0 ? (
                notionItems.map((i) => (
                  <li key={i.id} className="rounded-lg border border-border p-2 text-sm">
                    <a href={i.url} target="_blank" rel="noreferrer" className="font-medium hover:underline">{i.title}</a>
                  </li>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Conecta Notion para listar páginas.</p>
              )
            ) : provider === "onedrive" ? (
              onedriveItems.length > 0 ? (
                onedriveItems.map((i) => (
                  <li key={i.id} className="rounded-lg border border-border p-2 text-sm">
                    <a href={i.webUrl ?? "#"} target="_blank" rel="noreferrer" className="font-medium hover:underline">{i.name}</a>
                  </li>
                ))
              ) : (
                <p className="text-sm text-muted-foreground">Conecta OneDrive para listar archivos.</p>
              )
            ) : null}
          </ul>
        </div>
      </div>

      <section className="mt-6 rounded-2xl border border-border p-5">
        <h2 className="mb-3 text-lg font-semibold">Desconectar</h2>
        <div className="flex gap-2">
          {(data?.connections ?? []).map((c) => (
            <button key={c.id} onClick={() => loadConnections()} className="rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              <Unlink className="mr-2 inline h-4 w-4" /> {c.provider}
            </button>
          ))}
        </div>
      </section>
    </main>
  );
}
