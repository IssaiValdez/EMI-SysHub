export interface GradeCalculation {
  weightedScore: number;
  evaluatedWeightPct: number;
  totalWeightPct: number;
  passingGrade: number;
  remainingWeightPct: number;
  neededScore: number;
}

export function calculateWeightedGrade(params: {
  evaluations: Array<{
    completed: boolean;
    score: number | null;
    max_score: number;
    weight_pct: number;
  }>;
  passingGrade: number;
}): GradeCalculation {
  const completed = params.evaluations.filter((e) => e.completed);
  const evaluatedWeightPct = completed.reduce((acc, e) => acc + e.weight_pct, 0);
  const totalWeightPct = params.evaluations.reduce((acc, e) => acc + e.weight_pct, 0);
  const obtainedWeightedSum = completed.reduce((acc, e) => {
    const max = e.max_score > 0 ? e.max_score : 100;
    return acc + ((e.score ?? 0) / max) * e.weight_pct;
  }, 0);
  const weightedScore = evaluatedWeightPct > 0 ? obtainedWeightedSum / evaluatedWeightPct : 0;
  const remainingWeightPct = Math.max(0, totalWeightPct - evaluatedWeightPct);

  const neededScore =
    remainingWeightPct > 0
      ? ((params.passingGrade - weightedScore) * totalWeightPct) / remainingWeightPct
      : 0;

  return {
    weightedScore,
    evaluatedWeightPct,
    totalWeightPct,
    passingGrade: params.passingGrade,
    remainingWeightPct,
    neededScore,
  };
}
