"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Bell, BookOpen, FolderOpen, Plus, Wrench } from "lucide-react";
import { supabaseBrowserClient } from "@/lib/supabase/client";
import { calculateWeightedGrade } from "@/lib/engineering/grades";
import type { Course, Evaluation, ExternalConnection, Profile, Reminder } from "@/lib/types";

interface DashboardData {
  profile: Profile | null;
  courses: Course[];
  evaluations: Evaluation[];
  reminders: Reminder[];
  connections: ExternalConnection[];
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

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

      const [profileRes, coursesRes, evalsRes, remindersRes, connectionsRes] = await Promise.all([
        supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
        supabase.from("courses").select("*").eq("user_id", userId).eq("is_archived", false).order("code"),
        supabase.from("evaluations").select("*").eq("user_id", userId),
        supabase.from("reminders").select("*").eq("user_id", userId).eq("is_done", false).order("remind_at"),
        supabase.from("external_connections").select("*").eq("user_id", userId),
      ]);

      if (cancelled) return;

      setData({
        profile: profileRes.data as Profile | null,
        courses: (coursesRes.data as Course[]) ?? [],
        evaluations: (evalsRes.data as Evaluation[]) ?? [],
        reminders: (remindersRes.data as Reminder[]) ?? [],
        connections: (connectionsRes.data as ExternalConnection[]) ?? [],
      });
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, []);

  const upcomingReminders = (data?.reminders ?? [])
    .filter((r) => new Date(r.remind_at).getTime() >= Date.now())
    .sort((a, b) => new Date(a.remind_at).getTime() - new Date(b.remind_at).getTime())
    .slice(0, 5);

  const evaluationsByCourse = new Map<string, Evaluation[]>();
  (data?.evaluations ?? []).forEach((e) => {
    const list = evaluationsByCourse.get(e.course_id) ?? [];
    list.push(e);
    evaluationsByCourse.set(e.course_id, list);
  });

  const coursesWithGrades = (data?.courses ?? []).map((course) => {
    const evals = evaluationsByCourse.get(course.id) ?? [];
    const calc = calculateWeightedGrade({ evaluations: evals, passingGrade: course.passing_grade });
    const approved = calc.weightedScore >= course.passing_grade;
    return { course, calc, approved };
  });

  if (loading) {
    return (
      <main className="p-6 text-muted-foreground">Cargando tu espacio académico...</main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Hola{data?.profile?.full_name ? `, ${data.profile.full_name.split(" ")[0]}` : ""}</h1>
          <p className="text-sm text-muted-foreground">{data?.profile?.semester_label ? `Semestre ${data.profile.semester_label}` : "Bienvenido a EMI-SysHub"}</p>
        </div>
        <Link href="/courses" className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">
          <Plus className="h-4 w-4" /> Nueva materia
        </Link>
      </div>

      <section className="grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Próximos recordatorios</p>
          <div className="mt-3 space-y-2">
            {upcomingReminders.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tienes recordatorios pendientes.</p>
            ) : (
              upcomingReminders.map((r) => (
                <Link key={r.id} href="/reminders" className="flex items-center gap-2 rounded-lg border border-border p-2 text-sm">
                  <Bell className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{r.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{new Date(r.remind_at).toLocaleDateString()}</span>
                </Link>
              ))
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-border p-5 md:col-span-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Estado de notas por materia</p>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {coursesWithGrades.length === 0 ? (
              <p className="text-sm text-muted-foreground">Aún no registras materias.</p>
            ) : (
              coursesWithGrades.map(({ course, calc, approved }) => (
                <Link key={course.id} href={`/courses/${course.id}`} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-semibold">{course.code}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                        approved ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {approved ? "En camino de aprobar" : "Necesita atención"}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">Nota ponderada: {calc.weightedScore.toFixed(2)} / 100</p>
                </Link>
              ))
            )}
          </div>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Integraciones</p>
          <div className="space-y-2">
            <a href="/api/integrations/notion/connect" className="block rounded-lg border border-border p-2 text-sm font-medium hover:bg-accent">Conectar Notion</a>
            <a href="/api/integrations/onedrive/connect" className="block rounded-lg border border-border p-2 text-sm font-medium hover:bg-accent">Conectar OneDrive</a>
          </div>
        </div>
        <div className="rounded-2xl border border-border p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Acceso rápido</p>
          <div className="flex flex-wrap gap-2">
            <Link href="/tools" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              <Wrench className="h-4 w-4" /> Herramientas
            </Link>
            <Link href="/resources" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              <FolderOpen className="h-4 w-4" /> Recursos
            </Link>
            <Link href="/courses" className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-medium hover:bg-accent">
              <BookOpen className="h-4 w-4" /> Materias
            </Link>
          </div>
        </div>
        <div className="rounded-2xl border border-border p-5">
          <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Nota</p>
          <p className="text-sm text-muted-foreground">
            Conecta Notion y OneDrive para tener tus notas y documentos a la mano, y usa las herramientas para resolver dudas de Ingeniería de Sistemas sin servidor.
          </p>
        </div>
      </section>
    </main>
  );
}
