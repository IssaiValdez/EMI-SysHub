export interface TruthRow {
  inputs: boolean[];
  output: boolean;
}

export interface TruthTableResult {
  expression: string;
  operator: string;
  rows: TruthRow[];
}

export function tokenizeBoolean(input: string): string[] {
  return input
    .trim()
    .split(/\s+/)
    .map((token) => token.toUpperCase())
    .filter((token) => token.length > 0);
}

export function buildTruthTable(expression: string, variableCount = 2): TruthTableResult {
  const tokens = tokenizeBoolean(expression);
  const operator = tokens[1];
  const variables = tokens.slice(2, 2 + variableCount);
  const rows: TruthRow[] = [];
  const total = Math.pow(2, variableCount);

  for (let i = 0; i < total; i += 1) {
    const values = Array.from(
      { length: variableCount },
      (_, index) => Boolean((i >> (variableCount - 1 - index)) & 1),
    );
    let result: boolean;
    if (operator === "NOT") {
      result = !values[0];
    } else {
      const a = values[0];
      const b = values.length > 1 ? values[1] : false;
      switch (operator) {
        case "AND":
          result = a && b;
          break;
        case "OR":
          result = a || b;
          break;
        case "XOR":
          result = a !== b;
          break;
        case "IMPLIES":
          result = !a || b;
          break;
        case "IFF":
          result = a === b;
          break;
        default:
          result = false;
      }
    }
    rows.push({ inputs: values, output: result });
  }

  return { expression, operator, rows };
}

export function toNumber(input: string, base: "binary" | "octal" | "decimal" | "hexadecimal"): number {
  const normalized = input
    .trim()
    .toLowerCase()
    .replace(/^(0x|0b|0o)/, (prefix) => ({ "0x": "16", "0b": "2", "0o": "8" }[prefix] ?? prefix));
  const cleaned = normalized.replace(/[^0-9a-f]/g, "");
  switch (base) {
    case "binary":
      return parseInt(cleaned, 2);
    case "octal":
      return parseInt(cleaned, 8);
    case "decimal":
      return parseInt(cleaned, 10);
    case "hexadecimal":
      return parseInt(cleaned, 16);
    default:
      throw new Error("Base no soportada");
  }
}
