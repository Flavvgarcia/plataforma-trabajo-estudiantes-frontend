export type ResumeSummary = {
  id: string;
  vacante_id: string | null;
  vacante: string | null;
  version: number;
  estado: string;
};

type Skill = { nombre: string; nivel: string | null; relevante: boolean; acreditada: boolean };

export type Resume = ResumeSummary & {
  contenido: {
    datos: { nombre: string | null; correo: string | null; ubicacion: string | null };
    vacante: { titulo: string; empresa: string | null } | null;
    resumen: string | null;
    experiencia: {
      organizacion: string; puesto: string | null; periodo: string | null;
      descripcion: string | null; relevante: boolean;
    }[];
    formacion: { institucion: string; titulo: string | null; periodo: string | null }[];
    insignias: { habilidad: string; curso: string | null; resultado: number | null }[];
    habilidades: Skill[];
    idiomas: Skill[];
  };
};

export function isUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

export function joinFields(...values: (string | null | undefined)[]) {
  return values.filter(Boolean).join(" · ");
}

export function resumeSections({ contenido }: Resume) {
  return [
    { title: "Perfil", items: contenido.resumen ? [{ text: contenido.resumen }] : [] },
    { title: "Experiencia", items: contenido.experiencia.map(e => ({
      text: joinFields(e.puesto, e.organizacion, e.periodo), detail: e.descripcion, relevant: e.relevante,
    })) },
    { title: "Insignias", chips: true, items: contenido.insignias.map(i => ({
      text: joinFields(i.habilidad, i.curso, i.resultado == null ? null : `${i.resultado} %`),
    })) },
    { title: "Educación", items: contenido.formacion.map(e => ({
      text: joinFields(e.titulo, e.institucion, e.periodo),
    })) },
    { title: "Habilidades", chips: true, items: contenido.habilidades.map(h => ({ text: joinFields(h.nombre, h.nivel) })) },
    { title: "Idiomas", chips: true, items: contenido.idiomas.map(i => ({ text: joinFields(i.nombre, i.nivel) })) },
  ] as { title: string; chips?: boolean; items: { text: string; detail?: string | null; relevant?: boolean }[] }[];
}
