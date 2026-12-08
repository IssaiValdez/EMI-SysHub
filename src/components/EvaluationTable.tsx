"use client";

import { calculateWeightedGrade } from "@/lib/engineering/grades";
import type { Course, Evaluation } from "@/lib/types";

interface Props {
  course: Course;
  evaluations: Evaluation[];
}

export function EvaluationTable({ course, evaluations }: Props) {
  const calc = calculateWeightedGrade({
    evaluations,
    passingGrade: course.passing_grade,
  });

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-border p-4">
          <p className="text-xs text-muted-foreground">Nota ponderada</p>
          <p className="text-2xl font-bold">{calc.weightedScore.toFixed(2)} / 100</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-xs text-muted-foreground">Peso evaluado</p>
          <p className="text-2xl font-bold">{calc.evaluatedWeightPct.toFixed(2)}%</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-xs text-muted-foreground">Puntaje necesario ({calc.remainingWeightPct.toFixed(2)}% restante)</p>
          <p className="text-2xl font-bold">{calc.neededScore.toFixed(2)} / 100</p>
        </div>
        <div className="rounded-xl border border-border p-4">
          <p className="text-xs text-muted-foreground">Nota mínima para aprobar</p>
          <p className="text-2xl font-bold">{course.passing_grade}</p>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-border">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-muted">
            <tr>
              <th className="p-3">Evaluación</th>
              <th className="p-3">Categoría</th>
              <th className="p-3">Peso</th>
              <th className="p-3">Nota</th>
              <th className="p-3">Fecha</th>
              <th className="p-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {evaluations.map((e) => (
              <tr key={e.id} className="border-t border-border">
                <td className="p-3 font-medium">{e.title}</td>
                <td className="p-3 capitalize text-muted-foreground">{e.category}</td>
                <td className="p-3">{e.weight_pct}%</td>
                <td className="p-3">{e.completed && e.score !== null ? `${e.score} / ${e.max_score}` : "—"}</td>
                <td className="p-3 text-muted-foreground">{e.due_date ?? "—"}</td>
                <td className="p-3">
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      e.completed
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {e.completed ? "Completada" : "Pendiente"}
                  </span>
                </td>
              </tr>
            ))}
            {evaluations.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-3 text-center text-muted-foreground">
                  No hay evaluaciones registradas para esta materia.
                </td>
              </tr>
            ) : null}
          </tbody>
        </table>
      </div>
    </div>
  );
}
