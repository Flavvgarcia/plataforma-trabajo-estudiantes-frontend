"use client";

import { useState } from "react";
import { joinFields, type Resume } from "./resume";

type Contenido = Resume["contenido"];

const campo = "min-h-11 w-full rounded-lg border border-[#aaa8c5] bg-white px-3 text-sm";

/**
 * Edición de un borrador: datos de contacto, resumen y qué entradas incluir.
 * El contenido viene del perfil; lo que se quita aquí solo afecta a este CV.
 */
export default function ResumeEditor({
  cv,
  busy,
  onGuardar,
  onCancelar,
}: {
  cv: Resume;
  busy: boolean;
  onGuardar: (contenido: Contenido) => void;
  onCancelar: () => void;
}) {
  const [datos, setDatos] = useState(cv.contenido.datos);
  const [resumen, setResumen] = useState(cv.contenido.resumen ?? "");
  const [fuera, setFuera] = useState<Record<string, boolean>>({});

  const alternar = (clave: string) => setFuera((f) => ({ ...f, [clave]: !f[clave] }));
  const incluido = (clave: string) => !fuera[clave];

  function guardar() {
    const c = cv.contenido;
    onGuardar({
      ...c,
      datos: {
        nombre: datos.nombre?.trim() || null,
        correo: datos.correo?.trim() || null,
        ubicacion: datos.ubicacion?.trim() || null,
      },
      resumen: resumen.trim() || null,
      experiencia: c.experiencia.filter((_, i) => incluido(`exp-${i}`)),
      formacion: c.formacion.filter((_, i) => incluido(`for-${i}`)),
      habilidades: c.habilidades.filter((_, i) => incluido(`hab-${i}`)),
      idiomas: c.idiomas.filter((_, i) => incluido(`idi-${i}`)),
      insignias: c.insignias.filter((_, i) => incluido(`ins-${i}`)),
    });
  }

  const grupos: { titulo: string; prefijo: string; items: string[] }[] = [
    { titulo: "Experiencia", prefijo: "exp", items: cv.contenido.experiencia.map((e) => joinFields(e.puesto, e.organizacion, e.periodo)) },
    { titulo: "Educación", prefijo: "for", items: cv.contenido.formacion.map((e) => joinFields(e.titulo, e.institucion, e.periodo)) },
    { titulo: "Habilidades", prefijo: "hab", items: cv.contenido.habilidades.map((h) => joinFields(h.nombre, h.nivel)) },
    { titulo: "Idiomas", prefijo: "idi", items: cv.contenido.idiomas.map((h) => joinFields(h.nombre, h.nivel)) },
    { titulo: "Insignias", prefijo: "ins", items: cv.contenido.insignias.map((i) => joinFields(i.habilidad, i.curso)) },
  ];

  return (
    <form
      className="grid gap-4 rounded-xl border border-[#e2e1f1] bg-white p-4"
      onSubmit={(e) => {
        e.preventDefault();
        guardar();
      }}
    >
      <h2 className="text-lg font-bold">Editar borrador</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {(["nombre", "correo", "ubicacion"] as const).map((k) => (
          <label key={k} className="grid gap-1 text-sm font-semibold">
            {k === "nombre" ? "Nombre" : k === "correo" ? "Correo" : "Ubicación"}
            <input
              value={datos[k] ?? ""}
              maxLength={200}
              onChange={(e) => setDatos((d) => ({ ...d, [k]: e.target.value }))}
              className={campo}
            />
          </label>
        ))}
      </div>
      <label className="grid gap-1 text-sm font-semibold">
        Resumen profesional
        <textarea
          rows={4}
          maxLength={1500}
          value={resumen}
          onChange={(e) => setResumen(e.target.value)}
          className="rounded-lg border border-[#aaa8c5] p-3 text-sm font-normal"
        />
        <span className="text-xs font-normal text-[#535373]">{resumen.length} de 1500 caracteres</span>
      </label>
      {grupos
        .filter((g) => g.items.length > 0)
        .map((g) => (
          <fieldset key={g.prefijo}>
            <legend className="text-sm font-semibold">{g.titulo} incluida en este CV</legend>
            <div className="mt-1.5 grid gap-1">
              {g.items.map((texto, i) => (
                <label key={`${g.prefijo}-${i}`} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={incluido(`${g.prefijo}-${i}`)}
                    onChange={() => alternar(`${g.prefijo}-${i}`)}
                    className="size-4 accent-[#3930aa]"
                  />
                  {texto}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
      <div className="flex flex-wrap gap-2">
        <button type="submit" disabled={busy} className="min-h-11 rounded-xl bg-[#3930aa] px-4 text-sm font-bold text-white disabled:opacity-60">
          {busy ? "Guardando…" : "Guardar cambios"}
        </button>
        <button type="button" onClick={onCancelar} className="min-h-11 rounded-xl border-2 border-[#3930aa] px-4 text-sm font-bold text-[#3930aa]">
          Cancelar
        </button>
      </div>
    </form>
  );
}
