"use client";

import { useState } from "react";
import Link from "next/link";
import { supabaseBrowserClient } from "@/lib/supabase/client";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const { data, error } = await supabaseBrowserClient.auth.signInWithPassword({ email, password });
    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }
    window.location.href = "/";
  }

  async function signup(e: React.FormEvent) {
    e.preventDefault();
    const { error } = await supabaseBrowserClient.auth.signUp({ email, password });
    if (error) {
      setMessage(`Error: ${error.message}`);
      return;
    }
    setMessage("Cuenta creada. Revisa tu correo para confirmar.");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <form className="w-full max-w-md rounded-2xl border border-border p-6" onSubmit={submit}>
        <h1 className="mb-1 text-2xl font-bold tracking-tight">EMI-SysHub</h1>
        <p className="mb-6 text-sm text-muted-foreground">Inicia sesión para gestionar tus materias, notas y recordatorios.</p>
        <div className="space-y-3">
          <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="correo@universidad.edu" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" />
          <input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="contraseña" className="h-11 w-full rounded-lg border border-input bg-background px-3 text-sm" />
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" className="h-11 flex-1 rounded-lg bg-primary text-sm font-medium text-primary-foreground">Entrar</button>
          <button type="button" onClick={signup} className="h-11 flex-1 rounded-lg border border-border text-sm font-medium hover:bg-accent">Crear cuenta</button>
        </div>
        {message ? <p className="mt-4 text-sm text-muted-foreground">{message}</p> : null}
        <Link href="/" className="mt-4 block text-center text-sm text-primary underline-offset-4 hover:underline">Volver al inicio</Link>
      </form>
    </main>
  );
}
