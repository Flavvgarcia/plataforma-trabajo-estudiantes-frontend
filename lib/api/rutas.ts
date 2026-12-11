/**
 * Lista blanca del proxy único `/api/[...ruta]`: solo los módulos públicos del backend.
 * Las integraciones entre servicios (`/integraciones`) y la documentación quedan fuera.
 */
export const PREFIJOS_PERMITIDOS = new Set([
  "yo",
  "cuenta",
  "registro",
  "dev-token",
  "perfil",
  "habilidades",
  "vacantes",
  "postulaciones",
  "invitaciones",
  "coincidencias",
  "cursos",
  "cv-adaptados",
  "insignias",
  "empresa",
  "empresas",
  "resenas",
  "autoconocimiento",
  "admin",
  "salud",
]);

export function rutaValida(ruta: string[]): boolean {
  if (!ruta.length || !PREFIJOS_PERMITIDOS.has(ruta[0])) return false;
  if (ruta.some((s) => s === "" || s === "." || s === "..")) return false;
  return ruta[0] !== "dev-token" || ruta.length === 1;
}
