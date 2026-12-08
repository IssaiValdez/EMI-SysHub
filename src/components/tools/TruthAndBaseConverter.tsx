"use client";

import { useState } from "react";
import { buildTruthTable, toNumber } from "@/lib/engineering/logic";

const OPERATORS = ["AND", "OR", "NOT", "XOR", "IMPLIES", "IFF"];

export function TruthAndBaseConverter() {
  const [expression, setExpression] = useState("A AND B");
  const [operator, setOperator] = useState("AND");
  const [base, setBase] = useState<"binary" | "octal" | "decimal" | "hexadecimal">("decimal");
  const [inputValue, setInputValue] = useState("25");
  const [outputBase, setOutputBase] = useState<"binary" | "octal" | "decimal" | "hexadecimal">("hexadecimal");

  const normalizedExpression = expression.trim().toUpperCase().replace(/\s+/g, " ");
  const table = buildTruthTable(normalizedExpression, 2);

  const converted = (() => {
    try {
      const value = toNumber(inputValue, base);
      return {
        value,
        binary: value.toString(2),
        octal: value.toString(8),
        decimal: value.toString(10),
        hexadecimal: value.toString(16).toUpperCase(),
      };
    } catch {
      return null;
    }
  })();

  return (
    <div className="space-y-6 rounded-2xl border border-border p-5">
      <div>
        <h3 className="text-lg font-semibold">Tablas de Verdad</h3>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={expression} onChange={(e) => setExpression(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 font-mono text-sm" />
          <select
            value={operator}
            onChange={(e) => {
              const op = e.target.value;
              const tokens = expression.trim().split(/\s+/).map((t) => t.toUpperCase());
              tokens[1] = op;
              setExpression(tokens.join(" "));
              setOperator(op);
            }}
            className="h-10 rounded-lg border border-input bg-background px-3 text-sm"
          >
            {OPERATORS.map((op) => (
              <option key={op} value={op}>{op}</option>
            ))}
          </select>
        </div>
        <div className="mt-4 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-[420px] text-sm">
            <thead className="bg-muted">
              <tr>
                <th className="p-3">A</th>
                <th className="p-3">B</th>
                <th className="p-3">Resultado</th>
              </tr>
            </thead>
            <tbody>
              {table.rows.map((row, idx) => (
                <tr key={idx} className="border-t border-border">
                  <td className="p-3">{row.inputs[0] ? "1" : "0"}</td>
                  <td className="p-3">{row.inputs[1] ? "1" : "0"}</td>
                  <td className="p-3 font-semibold">{row.output ? "1" : "0"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div>
        <h3 className="text-lg font-semibold">Conversor de Bases Numéricas</h3>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          <select value={base} onChange={(e) => setBase(e.target.value as typeof base)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="binary">Binario</option>
            <option value="octal">Octal</option>
            <option value="decimal">Decimal</option>
            <option value="hexadecimal">Hexadecimal</option>
          </select>
          <input value={inputValue} onChange={(e) => setInputValue(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 font-mono text-sm" />
          <select value={outputBase} onChange={(e) => setOutputBase(e.target.value as typeof outputBase)} className="h-10 rounded-lg border border-input bg-background px-3 text-sm">
            <option value="binary">Binario</option>
            <option value="octal">Octal</option>
            <option value="decimal">Decimal</option>
            <option value="hexadecimal">Hexadecimal</option>
          </select>
        </div>
        {converted ? (
          <div className="mt-4 rounded-lg bg-muted p-4 text-sm">
            <p className="font-semibold">{converted.value}</p>
            <p className="mt-1">Binario: {converted.binary} · Octal: {converted.octal} · Decimal: {converted.decimal} · Hexadecimal: {converted.hexadecimal}</p>
          </div>
        ) : (
          <p className="mt-4 text-sm text-muted-foreground">Ingresa un valor válido para convertir.</p>
        )}
      </div>
    </div>
  );
}
