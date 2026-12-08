"use client";

import { useEffect, useMemo, useState } from "react";
import { Bell, Trash2 } from "lucide-react";
import { supabaseBrowserClient } from "@/lib/supabase/client";
import type { Reminder } from "@/lib/types";

type StatusFilter = "all" | "pending" | "done";

export default function Reminders() {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [courses, setCourses] = useState<Array<{ id: string; code: string; name: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [status, setStatus] = useState<StatusFilter>("all");
  const [courseId, setCourseId] = useState<string>("all");
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">("default");

  useEffect(() => {
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    } else {
      setPermission("unsupported");
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      const supabase = supabaseBrowserClient;
      const { data: sessionData } = await supabase.auth.getSession();
      const userId = sessionData?.session?.user?.id;
      if (!userId) {
        if (!cancelled) setLoading(false);
        return;
      }

      const [remindersRes, coursesRes] = await Promise.all([
        supabase.from("reminders").select("*").eq("user_id", userId).order("remind_at"),
        supabase.from("courses").select("id, code, name").eq("user_id", userId).eq("is_archived", false),
      ]);

      if (cancelled) return;
      setReminders((remindersRes.data as Reminder[]) ?? []);
      setCourses((coursesRes.data as Array<{ id: string; code: string; name: string }>) ?? []);
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  async function toggleDone(reminder: Reminder) {
    const supabase = supabaseBrowserClient;
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) return;

    const nextDone = !reminder.is_done;
    setReminders((prev) => prev.map((r) => (r.id === reminder.id ? { ...r, is_done: nextDone } : r)));
    await supabase.from("reminders").update({ is_done: nextDone }).eq("id", reminder.id);
  }

  async function removeReminder(id: string) {
    const supabase = supabaseBrowserClient;
    const { data: sessionData } = await supabase.auth.getSession();
    const userId = sessionData?.session?.user?.id;
    if (!userId) return;
    await supabase.from("reminders").delete().eq("id", id);
    setReminders((prev) => prev.filter((r) => r.id !== id));
  }

  async function enableNotifications() {
    if (!("Notification" in window)) return;
    const permissionResult = await Notification.requestPermission();
    setPermission(permissionResult);
    if (permissionResult === "granted") {
      const now = Date.now();
      const upcoming = reminders.filter((r) => !r.is_done && new Date(r.remind_at).getTime() - now < 5 * 60 * 1000);
      upcoming.forEach((r) => {
        if (r.notified) return;
        new Notification("EMI-SysHub", { body: r.title });
        setReminders((prev) => prev.map((x) => (x.id === r.id ? { ...x, notified: true } : x)));
      });
    }
  }

  const filtered = useMemo(() => {
    return reminders
      .filter((r) => (status === "all" ? true : status === "pending" ? !r.is_done : r.is_done))
      .filter((r) => (courseId === "all" ? true : r.course_id === courseId))
      .sort((a, b) => new Date(a.remind_at).getTime() - new Date(b.remind_at).getTime());
  }, [reminders, status, courseId]);

  if (loading) {
    return (
      <main className="p-6 text-muted-foreground">Cargando recordatorios...</main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-2xl font-bold tracking-tight">Recordatorios</h1>
        <button onClick={enableNotifications} className="h-10 rounded-lg border border-border px-4 text-sm font-medium hover:bg-accent">
          <Bell className="mr-2 inline h-4 w-4" /> Activar notificaciones
        </button>
      </div>

      <div className="mb-6 flex flex-wrap gap-2">
        {(["all", "pending", "done"] as StatusFilter[]).map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`rounded-full border px-3 py-1 text-sm font-medium capitalize ${status === s ? "bg-primary text-primary-foreground" : "border-border hover:bg-accent"}`}
          >
            {s === "all" ? "Todos" : s === "pending" ? "Pendientes" : "Completados"}
          </button>
        ))}
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} className="h-9 rounded-lg border border-input bg-background px-3 text-sm">
          <option value="all">Todas las materias</option>
          {courses.map((c) => (
            <option key={c.id} value={c.id}>
              {c.code} — {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-3">
        {filtered.map((r) => (
          <div key={r.id} className="flex items-start justify-between gap-3 rounded-2xl border border-border p-4">
            <div>
              <p className="font-semibold">{r.title}</p>
              {r.description ? <p className="text-sm text-muted-foreground">{r.description}</p> : null}
              <p className="mt-1 text-xs text-muted-foreground">
                {new Date(r.remind_at).toLocaleString()} · {r.item_type}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => toggleDone(r)} className="rounded-lg border border-border px-3 py-1 text-sm font-medium hover:bg-accent">
                {r.is_done ? "Reabrir" : "Completar"}
              </button>
              <button onClick={() => removeReminder(r.id)} className="rounded-lg border border-border p-2 text-muted-foreground hover:bg-accent" aria-label="Eliminar">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 ? <p className="text-sm text-muted-foreground">No hay recordatorios con el filtro seleccionado.</p> : null}
      </div>

      {permission === "unsupported" ? <p className="mt-4 text-sm text-muted-foreground">Este navegador no soporta notificaciones.</p> : null}
    </main>
  );
}
