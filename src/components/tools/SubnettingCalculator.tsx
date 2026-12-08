"use client";

import { useState } from "react";
import { calculateSubnet } from "@/lib/engineering/ipv4";

export function SubnettingCalculator() {
  const [ip, setIp] = useState("192.168.1.10");
  const [prefix, setPrefix] = useState("24");
  const [result, setResult] = useState<ReturnType<typeof calculateSubnet> | null>(null);

  function run() {
    const parsedPrefix = Number(prefix);
    if (Number.isNaN(parsedPrefix) || parsedPrefix < 0 || parsedPrefix > 32) return;
    setResult(calculateSubnet(ip, parsedPrefix));
  }

  return (
    <div className="space-y-4 rounded-2xl border border-border p-5">
      <h3 className="text-lg font-semibold">Calculadora de Subnetting IPv4</h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <input value={ip} onChange={(e) => setIp(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 font-mono text-sm" />
        <input value={prefix} onChange={(e) => setPrefix(e.target.value)} className="h-10 rounded-lg border border-input bg-background px-3 font-mono text-sm" />
      </div>
      <button onClick={run} className="h-10 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground">Calcular</button>
      {result ? (
        <div className="grid gap-2 sm:grid-cols-2">
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Dirección de red</p><p className="font-mono font-semibold">{result.networkAddress}</p></div>
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Broadcast</p><p className="font-mono font-semibold">{result.broadcastAddress}</p></div>
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Máscara decimal</p><p className="font-mono font-semibold">{result.maskDecimal}</p></div>
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Wildcard</p><p className="font-mono font-semibold">{result.wildcardMask}</p></div>
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Primer host</p><p className="font-mono font-semibold">{result.firstHost}</p></div>
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Último host</p><p className="font-mono font-semibold">{result.lastHost}</p></div>
          <div className="rounded-lg bg-muted p-3 text-sm"><p className="text-xs text-muted-foreground">Total de hosts</p><p className="font-mono font-semibold">{result.totalHosts}</p></div>
        </div>
      ) : null}
    </div>
  );
}
