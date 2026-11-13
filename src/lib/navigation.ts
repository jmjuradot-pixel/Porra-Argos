const meta = [
  { match: "/pronosticos", subtitle: "Pronósticos" },
  { match: "/clasificacion", subtitle: "Clasificación" },
  { match: "/mi-bote", subtitle: "Mi Bote" },
  { match: "/admin", subtitle: "Administración" },
  { match: "/", subtitle: "Temporada 26/27" },
];

export function getPageMeta(pathname: string) {
  return meta.find((item) => (item.match === "/" ? pathname === "/" : pathname.startsWith(item.match))) ?? meta[meta.length - 1];
}
