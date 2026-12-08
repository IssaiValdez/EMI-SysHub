"use client";

import { useState } from "react";
import { generateLinkLocalEui64, macToIpv6 } from "@/lib/engineering/eui64";

export function MacToIpv6() {
  const [mac, setMac] = useState("02:00:5e:12:34:56");
  const result = mac ? macToIpv6(mac) : null;

  return (
    <div className="space-y-4 rounded-2xl border border-border p-5">
      <h3 className="text-lg font-semibold">Conversor MAC → IPv6 EUI-64</h3>
      <input value={mac} onChange={(e) => setMac(e.target.value)} className="h-10 w-full rounded-lg border border-input bg-background px-3 font-mono text-sm" />
      {result ? (
        <div className="space-y-2 rounded-lg bg-muted p-4 text-sm">
          <p><span className="text-muted-foreground">MAC normalizada: </span><span className="font-mono font-semibold">{result.mac}</span></p>
          <p><span className="text-muted-foreground">EUI-64: </span><span className="font-mono font-semibold">{result.eui64}</span></p>
          <p><span className="text-muted-foreground">IPv6 Link-Local (fe80::/64): </span><span className="font-mono font-semibold">{result.ipv6LinkLocal}</span></p>
        </div>
      ) : null}
      <p className="rounded-lg bg-muted p-4 text-sm">Generación de EUI-64 / Link-Local: <span className="font-mono font-semibold">{generateLinkLocalEui64()}</span></p>
    </div>
  );
}
