import Link from "next/link";
import { notFound } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { EvaluationTable } from "@/components/EvaluationTable";
import type { Course, Evaluation } from "@/lib/types";

interface Props {
  params: Promise<{ courseId: string }>;
}

export default async function CourseDetailPage({ params }: Props) {
  const { courseId } = await params;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    notFound();
  }

  const { data: course } = await supabase
    .from("courses")
    .select("*")
    .eq("id", courseId)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!course) {
    notFound();
  }

  const { data: evaluations } = await supabase
    .from("evaluations")
    .select("*")
    .eq("course_id", courseId)
    .eq("user_id", user.id);

  const evaluationsTyped = (evaluations ?? []) as Evaluation[];

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <Link href="/courses" className="text-sm text-muted-foreground hover:text-foreground">
        ← Volver a materias
      </Link>
      <div className="mt-4 rounded-2xl border border-border p-6">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: course.color_hex }}>
          {course.code}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight">{course.name}</h1>
        <p className="text-sm text-muted-foreground">Instructor: {course.instructor ?? "—"}</p>
        <p className="text-sm text-muted-foreground">Horario: {course.schedule_summary ?? "—"}</p>
        <p className="text-sm text-muted-foreground">
          Aprobación:{" "}
          <span className="font-semibold text-foreground">
            {course.passing_grade} / {course.max_grade}
          </span>
        </p>
      </div>

      <section className="mt-6">
        <h2 className="mb-4 text-xl font-semibold tracking-tight">Evaluaciones</h2>
        <EvaluationTable course={course as Course} evaluations={evaluationsTyped} />
      </section>
    </main>
  );
}
