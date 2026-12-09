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

/** Cómo se registró la cuenta (identidad.usuarios.proveedor_auth). */
export type TipoRegistro = "google" | "correo" | "sin_dato";

/**
 * Fila tal como la devuelve GET /admin/usuarios (backend: app/modulos/admin/usuarios.py).
 * - perfil_completo: 8 secciones de 12.5 %; `null` si no es estudiante.
 * - empresa: nombre de la empresa del reclutador.
 */
export interface UsuarioApi {
  id: string;
  nombre: string | null;
  correo: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  tipo_registro: TipoRegistro;
  creado_en: string;
  ultimo_acceso_en: string | null;
  perfil_completo: number | null;
  empresa: string | null;
}

/** Respuesta paginada de GET /admin/usuarios. */
export interface ListaUsuariosApi {
  total: number;
  pagina: number;
  por_pagina: number;
  usuarios: UsuarioApi[];
}

/**
 * Fila que usa la vista. El servicio la arma a partir de `UsuarioApi`:
 * - nombre: empresa (reclutadores), nombre de la cuenta o correo, en ese orden.
 * - ultimo_acceso: ultimo_acceso_en.
 *
 * cv_analizado, insignias y reportes todavía no los manda el backend; la vista muestra "—".
 */
export interface UsuarioAdmin {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  creado_en: string;
  ultimo_acceso: string | null;
  perfil_completo: number | null;
  tipo_registro?: TipoRegistro;
  empresa?: string | null;
  cv_analizado?: boolean;
  insignias?: number;
  reportes?: number;
  // Campos de identidad.usuarios que solo traen los datos de ejemplo
  auth_user_id?: string;
  actualizado_en?: string;
  eliminado_en?: string | null;
}

/** Conteos agregados que mostrarán las tarjetas superiores. */
export interface ResumenUsuarios {
  total: number;
  estudiantes: number;
  empresas: number;
  suspendidos: number;
}

/** Página ya convertida para la vista. */
export interface ListaUsuarios {
  total: number;
  pagina: number;
  por_pagina: number;
  usuarios: UsuarioAdmin[];
}

/** Filtros de la barra superior. */
export type FiltroUsuarios = "todos" | "estudiantes" | "empresas" | "suspendidos";
