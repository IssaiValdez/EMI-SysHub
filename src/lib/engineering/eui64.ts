export interface MacToIpv6Result {
  mac: string;
  eui64: string;
  ipv6LinkLocal: string;
}

function normalizeMac(mac: string): string {
  const cleaned = mac.replace(/[^0-9a-fA-F]/g, "");
  const parts = cleaned.match(/.{2}/gi);
  if (!parts || parts.length < 6) throw new Error("MAC inválida");
  const bytes = parts.slice(0, 6).map((b) => parseInt(b, 16));
  return bytes.map((b) => b.toString(16).padStart(2, "0")).join(":");
}

function macBytes(mac: string): number[] {
  const normalized = normalizeMac(mac);
  const parts = normalized.split(":");
  return parts.map((p) => parseInt(p, 16));
}

function flipLocallyAdministeredBit(byte: number): number {
  return byte ^ 0x02;
}

function toHextet(bytes: number[], index: number): string {
  const value = (bytes[index] << 8) | bytes[index + 1];
  return value.toString(16).padStart(4, "0");
}

export function macToIpv6(mac: string): MacToIpv6Result {
  const bytes = macBytes(mac);
  const first = flipLocallyAdministeredBit(bytes[0]);
  const eui = [first, bytes[1], bytes[2], 0xff, 0xfe, bytes[3], bytes[4], bytes[5]];
  const eui64 = [0, 1, 2, 3].map((i) => toHextet(eui, i * 2)).join(":");
  const ipv6LinkLocal = `fe80::${eui64}`;

  return {
    mac: normalizeMac(mac),
    eui64,
    ipv6LinkLocal,
  };
}

export function generateLinkLocalEui64(): string {
  const eui = [0x02, 0x00, 0x5e, 0xff, 0xfe, 0x01, 0x02, 0x03];
  return [0, 1, 2, 3].map((i) => toHextet(eui, i * 2)).join(":");
}
