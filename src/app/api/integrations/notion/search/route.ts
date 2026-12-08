import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { decryptToken } from "@/lib/crypto/tokens";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const query = searchParams.get("query") ?? "";
  const cursor = searchParams.get("cursor") ?? undefined;

  if (!userId) {
    return NextResponse.json({ error: "userId requerido" }, { status: 400 });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  const { data: connection } = await supabase
    .from("external_connections")
    .select("*")
    .eq("user_id", userId)
    .eq("provider", "notion")
    .maybeSingle();

  if (!connection?.encrypted_access_token) {
    return NextResponse.json({ error: "Conexión no encontrada" }, { status: 404 });
  }

  const accessToken = decryptToken(connection.encrypted_access_token);

  const notionSearchResponse = await fetch("https://api.notion.com/v1/search", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      page_size: 20,
      ...(cursor ? { start_cursor: cursor } : {}),
    }),
  });

  const notionData = await notionSearchResponse.json();

  return NextResponse.json({ results: notionData?.object ?? [] });
}
