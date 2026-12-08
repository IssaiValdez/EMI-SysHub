import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { decryptToken } from "@/lib/crypto/tokens";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const userId = searchParams.get("userId");
  const top = Number(searchParams.get("top") ?? 20);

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
    .eq("provider", "onedrive")
    .maybeSingle();

  if (!connection?.encrypted_access_token) {
    return NextResponse.json({ error: "Conexión no encontrada" }, { status: 404 });
  }

  const accessToken = decryptToken(connection.encrypted_access_token);
  const driveResponse = await fetch(`https://graph.microsoft.com/v1.0/me/drive/root/children?$top=${top}`, {
    method: "GET",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
  });

  const driveData = await driveResponse.json();

  return NextResponse.json({ items: driveData?.value ?? [] });
}
