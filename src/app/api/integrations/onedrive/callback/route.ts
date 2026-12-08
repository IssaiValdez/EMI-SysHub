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
    return NextResponse.redirect(`${redirectBase}/resources?onedrive_error=${encodeURIComponent(error)}`);
  }

  if (!code) {
    return NextResponse.redirect(`${redirectBase}/resources?onedrive_error=missing_code`);
  }

  const tokenResponse = await fetch(`https://login.microsoftonline.com/${process.env.MICROSOFT_TENANT_ID ?? "common"}/oauth2/v2.0/token`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: process.env.MICROSOFT_CLIENT_ID ?? "",
      client_secret: process.env.MICROSOFT_CLIENT_SECRET ?? "",
      grant_type: "authorization_code",
      code,
      redirect_uri: process.env.MICROSOFT_REDIRECT_URI ?? "",
    }),
  });

  const tokenData = await tokenResponse.json();

  if (!tokenData.access_token) {
    return NextResponse.redirect(`${redirectBase}/resources?onedrive_error=token_exchange_failed`);
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false },
  });

  const userId = state ?? crypto.randomUUID();
  const now = new Date().toISOString();

  const { data: existing } = await supabase
    .from("external_connections")
    .select("id")
    .eq("user_id", userId)
    .eq("provider", "onedrive")
    .maybeSingle();

  if (existing) {
    await supabase
      .from("external_connections")
      .update({
        encrypted_access_token: encryptToken(tokenData.access_token),
        token_expires_at: new Date(Date.now() + (tokenData.expires_in ?? 3600) * 1000).toISOString(),
        metadata: { ...(tokenData.resource_owner ?? {}), integration: "onedrive" },
      })
      .eq("id", existing.id);
  } else {
    await supabase.from("external_connections").insert({
      user_id: userId,
      provider: "onedrive",
      external_account_label: tokenData.resource_owner?.name ?? "OneDrive",
      encrypted_access_token: encryptToken(tokenData.access_token),
      token_expires_at: new Date(Date.now() + (tokenData.expires_in ?? 3600) * 1000).toISOString(),
      metadata: { ...(tokenData.resource_owner ?? {}), integration: "onedrive" },
    });
  }

  return NextResponse.redirect(`${redirectBase}/resources?connected=onedrive`);
}
