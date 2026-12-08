import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { encryptToken } from "@/lib/crypto/tokens";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const error = searchParams.get("error");

  const redirectBase = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

  if (error) {
    return NextResponse.redirect(`${redirectBase}/resources?notion_error=${encodeURIComponent(error)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${redirectBase}/resources?notion_error=missing_code`);
  }

  const tokenResponse = await fetch("https://api.notion.com/v1/oauth/token", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.NOTION_REDIRECT_URI ?? "",
    }),
  });

  const tokenData = await tokenResponse.json();

  if (!tokenData.access_token) {
    return NextResponse.redirect(`${redirectBase}/resources?notion_error=token_exchange_failed`);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  const userId = state ?? crypto.randomUUID();

  const { data: existing } = await supabase
    .from("external_connections")
    .select("id")
    .eq("user_id", userId)
    .eq("provider", "notion")
    .maybeSingle();

  if (existing) {
    await supabase
      .from("external_connections")
      .update({
        encrypted_access_token: encryptToken(tokenData.access_token),
        token_expires_at: new Date(Date.now() + (tokenData.expires_in ?? 3600) * 1000).toISOString(),
        metadata: { ...(tokenData.metadata ?? {}), integration: "notion" },
      })
      .eq("id", existing.id);
  } else {
    await supabase.from("external_connections").insert({
      user_id: userId,
      provider: "notion",
      external_account_label: tokenData.permissions?.owner?.name ?? "Notion",
      encrypted_access_token: encryptToken(tokenData.access_token),
      token_expires_at: new Date(Date.now() + (tokenData.expires_in ?? 3600) * 1000).toISOString(),
      metadata: { ...(tokenData.metadata ?? {}), integration: "notion" },
    });
  }

  return NextResponse.redirect(`${redirectBase}/resources?connected=notion`);
}
