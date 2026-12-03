/**
 * Tipos del módulo Admin > Usuarios.
 *
 * Basados en el esquema "Talented · Esquema de base de datos (MVP)" (Eraser),
 * módulo `identidad`, tabla `usuarios`, y sus enum.
 */

/** enum rol_usuario */
export type RolUsuario = "estudiante" | "reclutador" | "administrador";

/** enum estado_usuario */
export type EstadoUsuario = "activo" | "suspendido" | "pendiente_borrado";

/** Tabla identidad.usuarios (tal cual el esquema). Fechas en ISO 8601 (timestamptz). */
export interface Usuario {
  id: string;
  auth_user_id: string;
  correo: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  creado_en: string;
  actualizado_en: string;
  eliminado_en: string | null;
}

/**
 * Fila que necesita la vista de administración. Extiende `usuarios` con datos
 * que el backend tendrá que calcular o unir desde otras tablas:
 *
 * - nombre: NO existe en `usuarios` todavía (pendiente de definir con backend;
 *   para empresas sería el nombre de la empresa del reclutador).
 * - perfil_completo: % calculado a partir de perfiles / estudios / experiencias.
 * - ultimo_acceso: viene de Neon Auth (sesiones).
 * - cv_analizado: existe un cv_archivos con es_actual y su tarea analisis_cv completada.
 * - insignias: módulo `aprendizaje` (fuera del MVP, siguiente fase).
 * - reportes: módulo de moderación (aún no está en el esquema).
 */
export interface UsuarioAdmin extends Usuario {
  nombre: string;
  perfil_completo: number;
  ultimo_acceso: string | null;
  cv_analizado: boolean;
  insignias: number;
  reportes: number;
}

/** Conteos agregados que mostrarán las tarjetas superiores. */
export interface ResumenUsuarios {
  total: number;
  estudiantes: number;
  empresas: number;
  suspendidos: number;
}

/** Filtros de la barra superior. */
export type FiltroUsuarios = "todos" | "estudiantes" | "empresas" | "suspendidos";
