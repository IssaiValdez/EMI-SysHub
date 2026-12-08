export interface SubnetInfo {
  networkAddress: string;
  broadcastAddress: string;
  maskDecimal: string;
  wildcardMask: string;
  firstHost: string;
  lastHost: string;
  totalHosts: number;
}

function ipToInt(ip: string): number {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) throw new Error("Formato IPv4 inválido");
  const nums = parts.map((p) => Number.parseInt(p, 10));
  if (nums.some((n) => Number.isNaN(n) || n < 0 || n > 255)) throw new Error("Formato IPv4 inválido");
  return nums.reduce((acc, n) => (acc << 8) | n, 0);
}

function intToIp(value: number): string {
  const parts = [(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff];
  return parts.join(".");
}

function prefixToMask(prefix: number): number {
  return prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
}

export function calculateSubnet(ip: string, prefix: number): SubnetInfo {
  const ipInt = ipToInt(ip);
  const maskInt = prefixToMask(prefix);
  const networkInt = ipInt & maskInt;
  const broadcastInt = networkInt | (~maskInt >>> 0);
  const wildcard = (~maskInt >>> 0) & 0xffffffff;
  const hosts = Math.max(0, Math.pow(2, 32 - prefix) - 2);
  const firstHost = prefix >= 31 ? networkInt : networkInt + 1;
  const lastHost = prefix >= 31 ? broadcastInt : broadcastInt - 1;

  return {
    networkAddress: intToIp(networkInt),
    broadcastAddress: intToIp(broadcastInt),
    maskDecimal: intToIp(maskInt),
    wildcardMask: intToIp(wildcard),
    firstHost: intToIp(firstHost),
    lastHost: intToIp(lastHost),
    totalHosts: hosts,
  };
}
