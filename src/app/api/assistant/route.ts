import { NextResponse } from "next/server";
import { buildLocalAssistantReply } from "@/lib/assistant/fallback";

const SYSTEM_PROMPT = `Eres el Asistente Guía de EMI-SysHub, una app universitaria gratuita para estudiantes de Ingeniería de Sistemas.
Explica de forma clara y concisa cómo usar la app. Cuando el usuario pregunte, responde con pasos prácticos.
Secciones disponibles:
- Dashboard: recordatorios próximos, estado de notas por materia, accesos rápidos a Notion/OneDrive y herramientas.
- Materias (/courses): gestión de materias con nota mínima (default 51) y nota máxima (default 100).
- Evaluaciones (/courses/[courseId]): cálculo en vivo de nota acumulada ponderada, porcentaje evaluado y nota mínima necesaria para aprobar.
- Recordatorios (/reminders): agenda de entregas/exámenes con filtros y notificaciones del navegador.
- Recursos (/resources): vincular Notion o OneDrive; documentos viven en externos, la app guarda metadatos/links.
- Herramientas (/tools): subnetting IPv4, conversor MAC a IPv6 EUI-64, tablas de verdad y conversor de bases.
- Ajustes (/settings): conexiones Notion/OneDrive y API key IA del usuario (Groq/OpenRouter/Gemini).
- Asistente: responde cómo funciona cada sección cuando se pregunta.
Sé breve, en español, y orientado a un estudiante de ingeniería. Si la pregunta es sobre una herramienta puntual, indica la ruta exacta.`;

export async function POST(request: Request) {
  let messages: Array<{ role: string; content: string }> = [];
  let userApiKey: string | undefined;

  try {
    const body = await request.json();
    if (Array.isArray(body?.messages)) {
      messages = body.messages
        .filter((m: { role?: string; content?: string }) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
        .map((m: { role: string; content: string }) => ({ role: m.role, content: m.content }));
    }
    if (typeof body?.userApiKey === "string") userApiKey = body.userApiKey;
  } catch {
    return NextResponse.json({ reply: buildLocalAssistantReply(""), source: "local" }, { status: 400 });
  }

  const lastUserMessage = [...messages].reverse().find((m) => m.role === "user")?.content ?? "";
  const fallbackReply = buildLocalAssistantReply(lastUserMessage);

  const apiKey = userApiKey || process.env.AI_API_KEY;
  const baseUrl = process.env.AI_BASE_URL ?? "https://api.groq.com/openai/v1";
  const model = process.env.AI_MODEL ?? "llama-3.1-8b-instant";

  if (!apiKey) {
    return NextResponse.json({ reply: fallbackReply, source: "local" });
  }

  try {
    const response = await fetch(`${baseUrl}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        temperature: 0.2,
      }),
      cache: "no-store",
    });

    if (!response.ok) {
      return NextResponse.json({ reply: fallbackReply, source: "local" });
    }

    const data = await response.json();
    const reply = data?.choices?.[0]?.message?.content ?? fallbackReply;
    return NextResponse.json({ reply, source: "ai" });
  } catch {
    return NextResponse.json({ reply: fallbackReply, source: "local" });
  }
}
