"use client";

import { useState } from "react";
import { MacToIpv6 } from "@/components/tools/MacToIpv6";
import { SubnettingCalculator } from "@/components/tools/SubnettingCalculator";
import { TruthAndBaseConverter } from "@/components/tools/TruthAndBaseConverter";

type ToolId = "subnet" | "mac" | "logic";

const tools: Array<{ id: ToolId; label: string; description: string }> = [
  { id: "subnet", label: "Subnetting IPv4", description: "Red, broadcast, máscara, wildcard y hosts." },
  { id: "mac", label: "MAC → IPv6 EUI-64", description: "Convierte una MAC en Interface ID y Link-Local." },
  { id: "logic", label: "Verdad y Bases", description: "Tablas de verdad y conversor de bases." },
];

export default function Tools() {
  const [active, setActive] = useState<ToolId>("subnet");

  return (
    <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
      <h1 className="mb-6 text-2xl font-bold tracking-tight">Herramientas</h1>
      <div className="mb-6 flex flex-wrap gap-2">
        {tools.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${active === t.id ? "bg-primary text-primary-foreground" : "border-border hover:bg-accent"}`}
          >
            {t.label}
          </button>
        ))}
      </div>
      {active === "subnet" ? <SubnettingCalculator /> : null}
      {active === "mac" ? <MacToIpv6 /> : null}
      {active === "logic" ? <TruthAndBaseConverter /> : null}
    </main>
  );
}
