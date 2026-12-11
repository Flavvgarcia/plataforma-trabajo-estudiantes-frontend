import type { ReactNode } from "react";
import { ETIQUETA_REGISTRO, ETIQUETA_ROL, SIN_DATO, fechaAcceso, fechaLarga } from "./formato";
import type { UsuarioAdmin } from "./types";

interface Props {
  usuario: UsuarioAdmin | null;
  ahora: Date | null;
  /** Deshabilita las acciones mientras hay una petición en curso. */
  ocupado?: boolean;
  /** Mientras llega la primera página se muestra un esqueleto en lugar del aviso. */
  cargando?: boolean;
  onVerPerfilCompleto: (usuario: UsuarioAdmin) => void;
  onRestablecerContrasena: (usuario: UsuarioAdmin) => void;
  onCambiarSuspension: (usuario: UsuarioAdmin) => void;
}

export function DetalleUsuario({ usuario, ahora, ocupado = false, cargando = false, onVerPerfilCompleto, onRestablecerContrasena, onCambiarSuspension }: Props) {
  return (
    <aside
      aria-label="Detalle del usuario"
      className="h-fit rounded-2xl border border-linea bg-white p-5 xl:sticky xl:top-6"
    >
      <h2 className="text-[20px] font-bold text-tinta [font-family:var(--font-talented-grotesk),Arial,sans-serif]">
        Detalle del usuario
      </h2>

      {!usuario && cargando ? (
        <div aria-hidden="true" className="mt-3">
          <div className="esqueleto h-4 w-32 rounded-full" />
          <div className="esqueleto mt-2 h-3.5 w-44 rounded-full" />
          <div className="mt-5 space-y-3">
            {[0, 1, 2, 3, 4].map((i) => (
              <div key={i} className="flex justify-between">
                <div className="esqueleto h-3.5 w-24 rounded-full" />
                <div className="esqueleto h-3.5 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : !usuario ? (
        <p className="mt-3 text-[14px] text-pizarra">Selecciona un usuario de la tabla para ver su detalle.</p>
      ) : (
        <>
          <p className="mt-3 text-[16px] font-bold text-tinta">{usuario.nombre}</p>
          <p className="text-[14px] text-pizarra">{usuario.correo}</p>

          <dl className="mt-4 space-y-3 text-[14px]">
            <Dato label="Tipo" valor={ETIQUETA_ROL[usuario.rol]} />
            <Dato label="Registro" valor={fechaLarga(usuario.creado_en)} />
            {usuario.tipo_registro && <Dato label="Registro con" valor={ETIQUETA_REGISTRO[usuario.tipo_registro]} />}
            <Dato label="Último acceso" valor={fechaAcceso(usuario.ultimo_acceso, ahora)} />
            {usuario.rol === "estudiante" && (
              <>
                <Dato label="Perfil completo" valor={usuario.perfil_completo === null ? SIN_DATO : `${usuario.perfil_completo}%`} />
                <Dato
                  label="CV analizado"
                  valor={usuario.cv_analizado === undefined ? SIN_DATO : usuario.cv_analizado ? "Sí" : "No"}
                />
                <Dato label="Insignias" valor={usuario.insignias ?? SIN_DATO} />
              </>
            )}
            {usuario.rol === "reclutador" && usuario.empresa && <Dato label="Empresa" valor={usuario.empresa} />}
            <Dato label="Reportes" valor={usuario.reportes ?? SIN_DATO} />
          </dl>

          <div className="mt-5 flex flex-col gap-3">
            <button
              type="button"
              onClick={() => onVerPerfilCompleto(usuario)}
              className="h-11 rounded-xl bg-marca text-[15px] font-semibold text-white hover:bg-[#2E2889]"
            >
              Ver perfil completo
            </button>
            <button
              type="button"
              onClick={() => onRestablecerContrasena(usuario)}
              className="h-11 rounded-xl border-2 border-marca text-[15px] font-semibold text-marca hover:bg-tinte"
            >
              Restablecer contraseña
            </button>
            {usuario.estado === "suspendido" ? (
              <button
                type="button"
                onClick={() => onCambiarSuspension(usuario)}
                disabled={ocupado}
                className="h-11 rounded-xl border-2 border-[#1F7A3E] disabled:cursor-not-allowed disabled:opacity-40 text-[15px] font-semibold text-[#1F7A3E] hover:bg-[#E7F6EC]"
              >
                Reactivar cuenta
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onCambiarSuspension(usuario)}
                disabled={ocupado || usuario.estado === "pendiente_borrado"}
                className="h-11 rounded-xl border-2 border-[#B42318] text-[15px] font-semibold text-[#B42318] hover:bg-[#FDECEC] disabled:cursor-not-allowed disabled:opacity-40"
              >
                Suspender cuenta
              </button>
            )}
          </div>
        </>
      )}
    </aside>
  );
}

function Dato({ label, valor }: { label: string; valor: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-pizarra">{label}</dt>
      <dd className="text-right text-[15px] font-bold text-tinta">{valor}</dd>
    </div>
  );
}
