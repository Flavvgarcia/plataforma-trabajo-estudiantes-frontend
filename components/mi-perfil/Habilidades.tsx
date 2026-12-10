"use client";

import { ChevronDown, Languages, Plus, Search, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { type CatalogHabilidad, type HabilidadItem, MCER_LEVELS } from "./types";
import { botonPrimario, botonSecundario, estiloCampo, estiloEtiqueta, EtiquetaCv, Modal, Vacio } from "./ui";

const GRUPOS: { clave: string; titulo: string }[] = [
  { clave: "tecnica", titulo: "Técnicas" },
  { clave: "herramienta", titulo: "Herramientas" },
  { clave: "blanda", titulo: "Habilidades blandas" },
];
const NIVELES = ["Básico", "Intermedio", "Avanzado", "Profesional", "Experto"];
const POR_GRUPO = 12;

type Buscar = (q: string, categoria?: CatalogHabilidad["categoria"], limite?: number) => Promise<CatalogHabilidad[]>;
type Asignar = (id: string, p: { nivel?: number | null; evidencia?: string | null }) => Promise<boolean>;

interface Props {
  habilidades: HabilidadItem[];
  idiomas: HabilidadItem[];
  disabled: boolean;
  onBuscar: Buscar;
  onAsignar: Asignar;
  onQuitar: (id: string) => Promise<boolean>;
}

function Puntos({ nivel, total = 5 }: { nivel: number | null; total?: number }) {
  if (!nivel) return null;
  return (
    <span aria-hidden="true" className="flex gap-[3px]">
      {Array.from({ length: total }, (_, i) => (
        <span key={i} className={`h-1.5 w-1.5 rounded-full ${i < nivel ? "bg-marca" : "bg-marca/20"}`} />
      ))}
    </span>
  );
}

export function SeccionHabilidades({ habilidades, idiomas, disabled, onBuscar, onAsignar, onQuitar }: Props) {
  const [agregando, setAgregando] = useState<"habilidad" | "idioma" | null>(null);
  const [editando, setEditando] = useState<HabilidadItem | null>(null);
  const [abiertos, setAbiertos] = useState<Record<string, boolean>>({});

  const grupos = GRUPOS.map((g) => ({ ...g, items: habilidades.filter((h) => h.categoria === g.clave) }));
  const otras = habilidades.filter((h) => !GRUPOS.some((g) => g.clave === h.categoria));
  if (otras.length) grupos.push({ clave: "otra", titulo: "Otras", items: otras });

  return (
    <div className="space-y-6">
      <section aria-label="Habilidades">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[16px]! font-bold">
            Habilidades <span className="font-normal text-pizarra">({habilidades.length})</span>
          </h2>
          <button type="button" disabled={disabled} onClick={() => setAgregando("habilidad")} className={`${botonSecundario} min-h-[36px] px-3 text-[13px]`}>
            <Plus size={15} aria-hidden="true" />
            Agregar
          </button>
        </div>

        {habilidades.length === 0 ? (
          <Vacio titulo="Sin habilidades" texto="Agrégalas del catálogo o sube tu CV para detectarlas. Son la base para calcular tu coincidencia con cada vacante." />
        ) : (
          <div className="grid gap-3 lg:grid-cols-2">
            {grupos
              .filter((g) => g.items.length > 0)
              .map((g) => {
                const todo = abiertos[g.clave];
                const items = [...g.items].sort((a, b) => (b.nivel ?? 0) - (a.nivel ?? 0) || a.nombre.localeCompare(b.nombre));
                const visibles = todo ? items : items.slice(0, POR_GRUPO);
                return (
                  <div key={g.clave} className={`rounded-3xl border border-linea bg-white p-4 ${g.clave === "tecnica" && g.items.length > 8 ? "lg:col-span-2" : ""}`}>
                    <h3 className="mb-3 text-[12px]! font-bold uppercase tracking-wider text-pizarra">
                      {g.titulo} · {g.items.length}
                    </h3>
                    <ul className="flex flex-wrap gap-2">
                      {visibles.map((h) => (
                        <li key={h.id}>
                          <button
                            type="button"
                            disabled={disabled}
                            onClick={() => setEditando(h)}
                            title={h.nivel ? NIVELES[h.nivel - 1] : "Sin nivel"}
                            className="inline-flex items-center gap-2 rounded-full border border-linea bg-fondo px-3 py-1.5 text-[13px] font-semibold text-tinta hover:border-marca/40 hover:bg-tinte disabled:opacity-60 cursor-pointer"
                          >
                            {h.nombre}
                            <Puntos nivel={h.nivel} />
                            {h.origen === "extraido_cv" ? <span className="h-1.5 w-1.5 rounded-full bg-[#F5A524]" aria-label="del CV" /> : null}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {items.length > POR_GRUPO ? (
                      <button type="button" onClick={() => setAbiertos({ ...abiertos, [g.clave]: !todo })} className="mt-3 inline-flex items-center gap-1 text-[13px] font-bold text-marca hover:underline cursor-pointer">
                        {todo ? "Ver menos" : `Ver las ${items.length}`}
                        <ChevronDown size={15} aria-hidden="true" className={todo ? "rotate-180" : ""} />
                      </button>
                    ) : null}
                  </div>
                );
              })}
          </div>
        )}
        {habilidades.some((h) => h.origen === "extraido_cv") ? (
          <p className="mt-2 flex items-center gap-1.5 text-[12px] text-pizarra">
            <span className="h-1.5 w-1.5 rounded-full bg-[#F5A524]" aria-hidden="true" /> Detectada en tu CV · toca una habilidad para cambiar su nivel o quitarla.
          </p>
        ) : habilidades.length > 0 ? (
          <p className="mt-2 text-[12px] text-pizarra">Toca una habilidad para cambiar su nivel o quitarla.</p>
        ) : null}
      </section>

      <section aria-label="Idiomas">
        <div className="mb-3 flex items-center justify-between gap-3">
          <h2 className="text-[16px]! font-bold">
            Idiomas <span className="font-normal text-pizarra">({idiomas.length})</span>
          </h2>
          <button type="button" disabled={disabled} onClick={() => setAgregando("idioma")} className={`${botonSecundario} min-h-[36px] px-3 text-[13px]`}>
            <Plus size={15} aria-hidden="true" />
            Agregar
          </button>
        </div>
        {idiomas.length === 0 ? (
          <Vacio titulo="Sin idiomas" texto="Agrega los idiomas que hablas con su nivel (A1 a C2)." />
        ) : (
          <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {idiomas.map((l) => (
              <li key={l.id}>
                <button type="button" disabled={disabled} onClick={() => setEditando(l)} className="flex w-full items-center gap-3 rounded-2xl border border-linea bg-white p-3.5 text-left hover:border-marca/40 disabled:opacity-60 cursor-pointer">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-tinte text-marca">
                    <Languages size={18} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2">
                      <span className="truncate text-[14px] font-bold">{l.nombre}</span>
                      {l.origen === "extraido_cv" ? <EtiquetaCv /> : null}
                    </span>
                    <span className="mt-1.5 flex items-center gap-2">
                      <span className="flex flex-1 gap-1" aria-hidden="true">
                        {MCER_LEVELS.map((m) => (
                          <span key={m.value} className={`h-1.5 flex-1 rounded-full ${l.nivel && m.value <= l.nivel ? "bg-marca" : "bg-tinte"}`} />
                        ))}
                      </span>
                      <span className="text-[12px] font-bold text-marca">{l.nivel_texto ?? "—"}</span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {agregando === "habilidad" ? (
        <AgregarHabilidad existentes={habilidades} onBuscar={onBuscar} onAsignar={onAsignar} onCerrar={() => setAgregando(null)} />
      ) : null}
      {agregando === "idioma" ? (
        <AgregarIdioma existentes={idiomas} onBuscar={onBuscar} onAsignar={onAsignar} onCerrar={() => setAgregando(null)} />
      ) : null}
      {editando ? (
        <EditarNivel item={editando} esIdioma={editando.categoria === "idioma"} onAsignar={onAsignar} onQuitar={onQuitar} onCerrar={() => setEditando(null)} />
      ) : null}
    </div>
  );
}

function SelectorNivel({ esIdioma, valor, onCambio }: { esIdioma: boolean; valor: number | null; onCambio: (n: number | null) => void }) {
  const opciones = esIdioma ? MCER_LEVELS.map((m) => ({ v: m.value, l: m.label })) : NIVELES.map((l, i) => ({ v: i + 1, l }));
  return (
    <fieldset>
      <legend className={estiloEtiqueta}>{esIdioma ? "Nivel (MCER)" : "Nivel"}</legend>
      <div className={`grid gap-1.5 ${esIdioma ? "grid-cols-6" : "grid-cols-2 sm:grid-cols-5"}`}>
        {opciones.map((o) => (
          <label key={o.v} className={`flex min-h-[40px] cursor-pointer items-center justify-center rounded-xl border px-2 text-[13px] font-bold transition-colors ${valor === o.v ? "border-marca bg-marca text-white" : "border-linea hover:bg-fondo"}`}>
            <input type="radio" name="nivel" className="sr-only" checked={valor === o.v} onChange={() => onCambio(o.v)} />
            {o.l}
          </label>
        ))}
      </div>
      {!esIdioma && valor ? (
        <button type="button" onClick={() => onCambio(null)} className="mt-1.5 text-[12px] font-bold text-pizarra hover:underline cursor-pointer">Sin nivel</button>
      ) : null}
    </fieldset>
  );
}

function AgregarHabilidad({ existentes, onBuscar, onAsignar, onCerrar }: { existentes: HabilidadItem[]; onBuscar: Buscar; onAsignar: Asignar; onCerrar: () => void }) {
  const [q, setQ] = useState("");
  const [resultados, setResultados] = useState<CatalogHabilidad[]>([]);
  const [cargando, setCargando] = useState(true);
  const [elegida, setElegida] = useState<CatalogHabilidad | null>(null);
  const [nivel, setNivel] = useState<number | null>(null);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vivo = true;
    const t = setTimeout(async () => {
      const lista = await onBuscar(q, undefined, 30);
      if (!vivo) return;
      const ya = new Set(existentes.map((h) => h.id));
      setResultados(lista.filter((h) => h.categoria !== "idioma" && !ya.has(h.id)));
      setCargando(false);
    }, 200);
    return () => {
      vivo = false;
      clearTimeout(t);
    };
  }, [q, existentes, onBuscar]);

  const guardar = async () => {
    if (!elegida) return;
    setGuardando(true);
    const ok = await onAsignar(elegida.id, { nivel });
    setGuardando(false);
    if (ok) onCerrar();
  };

  return (
    <Modal
      abierto
      titulo={elegida ? elegida.nombre : "Agregar habilidad"}
      descripcion={elegida ? "¿Qué tanto la dominas?" : "Busca en el catálogo de Talented."}
      onCerrar={onCerrar}
      pie={
        elegida ? (
          <>
            <button type="button" onClick={() => setElegida(null)} className={botonSecundario}>Atrás</button>
            <button type="button" disabled={guardando} onClick={guardar} className={botonPrimario}>{guardando ? "Guardando…" : "Agregar"}</button>
          </>
        ) : undefined
      }
    >
      {elegida ? (
        <SelectorNivel esIdioma={false} valor={nivel} onCambio={setNivel} />
      ) : (
        <div>
          <div className="relative">
            <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-pizarra" />
            <input type="search" autoFocus value={q} onChange={(e) => { setQ(e.target.value); setCargando(true); }} placeholder="Ej. Figma, React, SQL…" aria-label="Buscar habilidad" className={`${estiloCampo} pl-9`} />
          </div>
          <ul className="mt-3 max-h-[46dvh] overflow-y-auto" aria-live="polite">
            {cargando ? (
              <li className="py-6 text-center text-[13px] text-pizarra">Buscando…</li>
            ) : resultados.length === 0 ? (
              <li className="py-6 text-center text-[13px] text-pizarra">No encontramos esa habilidad en el catálogo.</li>
            ) : (
              resultados.map((h) => (
                <li key={h.id}>
                  <button type="button" onClick={() => setElegida(h)} className="flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left text-[14px] hover:bg-fondo cursor-pointer">
                    <span className="font-semibold">{h.nombre}</span>
                    <span className="text-[12px] text-pizarra">{GRUPOS.find((g) => g.clave === h.categoria)?.titulo ?? h.categoria}</span>
                  </button>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </Modal>
  );
}

function AgregarIdioma({ existentes, onBuscar, onAsignar, onCerrar }: { existentes: HabilidadItem[]; onBuscar: Buscar; onAsignar: Asignar; onCerrar: () => void }) {
  const [catalogo, setCatalogo] = useState<CatalogHabilidad[] | null>(null);
  const [id, setId] = useState("");
  const [nivel, setNivel] = useState<number | null>(3);
  const [guardando, setGuardando] = useState(false);

  useEffect(() => {
    let vivo = true;
    void onBuscar("", "idioma", 50).then((lista) => {
      if (!vivo) return;
      const ya = new Set(existentes.map((l) => l.id));
      const libres = lista.filter((l) => !ya.has(l.id));
      setCatalogo(libres);
      setId(libres[0]?.id ?? "");
    });
    return () => {
      vivo = false;
    };
  }, [existentes, onBuscar]);

  const guardar = async () => {
    if (!id || !nivel) return;
    setGuardando(true);
    const ok = await onAsignar(id, { nivel });
    setGuardando(false);
    if (ok) onCerrar();
  };

  return (
    <Modal
      abierto
      titulo="Agregar idioma"
      onCerrar={onCerrar}
      pie={
        <>
          <button type="button" onClick={onCerrar} className={botonSecundario}>Cancelar</button>
          <button type="button" disabled={guardando || !id} onClick={guardar} className={botonPrimario}>{guardando ? "Guardando…" : "Agregar"}</button>
        </>
      }
    >
      <div className="space-y-4">
        <div>
          <label htmlFor="idioma" className={estiloEtiqueta}>Idioma</label>
          <select id="idioma" value={id} disabled={!catalogo?.length} onChange={(e) => setId(e.target.value)} className={estiloCampo}>
            {catalogo === null ? <option>Cargando…</option> : catalogo.length === 0 ? <option value="">Ya agregaste todos los idiomas del catálogo</option> : catalogo.map((l) => <option key={l.id} value={l.id}>{l.nombre}</option>)}
          </select>
        </div>
        <SelectorNivel esIdioma valor={nivel} onCambio={setNivel} />
        <p className="text-[12px] text-pizarra">A1–A2 básico · B1–B2 intermedio · C1–C2 avanzado.</p>
      </div>
    </Modal>
  );
}

function EditarNivel({ item, esIdioma, onAsignar, onQuitar, onCerrar }: { item: HabilidadItem; esIdioma: boolean; onAsignar: Asignar; onQuitar: (id: string) => Promise<boolean>; onCerrar: () => void }) {
  const [nivel, setNivel] = useState<number | null>(item.nivel);
  const [ocupado, setOcupado] = useState<"guardar" | "quitar" | null>(null);

  return (
    <Modal
      abierto
      ancho="sm"
      titulo={item.nombre}
      descripcion={item.origen === "extraido_cv" ? "Detectada en tu CV." : undefined}
      onCerrar={onCerrar}
      pie={
        <>
          <button
            type="button"
            disabled={Boolean(ocupado)}
            onClick={async () => {
              setOcupado("quitar");
              const ok = await onQuitar(item.id);
              setOcupado(null);
              if (ok) onCerrar();
            }}
            className="mr-auto inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-xl text-[14px] font-bold text-[#B42318] hover:bg-[#FEF3F2] disabled:opacity-60 cursor-pointer"
          >
            <Trash2 size={15} aria-hidden="true" />
            {ocupado === "quitar" ? "Quitando…" : "Quitar"}
          </button>
          <button
            type="button"
            disabled={Boolean(ocupado) || (esIdioma && !nivel) || nivel === item.nivel}
            onClick={async () => {
              setOcupado("guardar");
              const ok = await onAsignar(item.id, { nivel, evidencia: item.evidencia });
              setOcupado(null);
              if (ok) onCerrar();
            }}
            className={botonPrimario}
          >
            {ocupado === "guardar" ? "Guardando…" : "Guardar"}
          </button>
        </>
      }
    >
      <SelectorNivel esIdioma={esIdioma} valor={nivel} onCambio={setNivel} />
    </Modal>
  );
}
