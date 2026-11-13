const styles: Record<string, string> = {
  ALA: "bg-[#0761AF]",
  ATH: "bg-[#EE2523]",
  ATM: "bg-[#CB3524]",
  BAR: "bg-[#A50044]",
  BET: "bg-betis-green",
  CEL: "bg-[#8AC3EE]",
  DEP: "bg-[#0B4EA2]",
  ELC: "bg-[#05642C]",
  ESP: "bg-[#007FC8]",
  GET: "bg-[#005999]",
  GIR: "bg-[#CD2534]",
  LEV: "bg-[#AD1519]",
  MCF: "bg-[#0A5EAB]",
  MLL: "bg-[#E20613]",
  OSA: "bg-[#0A346F]",
  RAC: "bg-[#00843D]",
  RMA: "bg-[#D4AF37]",
  RSO: "bg-[#0067B1]",
  SEV: "bg-sevilla-red",
  VAL: "bg-[#F8C300]",
  VIL: "bg-[#E6C84A]",
};

export function getTeamStyle(tla?: string | null) {
  return (tla && styles[tla]) || "bg-surface-bright";
}
