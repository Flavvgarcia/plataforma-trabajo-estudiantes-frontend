"use client";

import { BadgeCheck, CircleX } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { apiJson, ApiError } from "@/lib/api";

interface Resultado {
  estudiante: string;
  habilidad: string;
  curso: string | null;
  resultado: number | null;
  emitida_en: string;
  valida: boolean;
  emitida_por: string;
}

const CODIGO = /^[A-Za-z0-9]{8,32}$/;

/** Formulario para escribir un código de verificación. */
export function FormularioVerificacion({ inicial = "" }: { inicial?: string }) {
  const router = useRouter();
  const [codigo, setCodigo] = useState(inicial);
  const [error, setError] = useState("");

  function enviar(e: FormEvent) {
    e.preventDefault();
    const limpio = codigo.trim();
    if (!CODIGO.test(limpio)) {
      setError("El código tiene entre 8 y 32 letras o números.");
      return;
    }
    router.push(`/verificar/${encodeURIComponent(limpio)}`);
  }

  return (
    <form onSubmit={enviar} className="mt-6 grid w-full gap-2">
      <label htmlFor="codigo" className="text-[13px] font-bold text-[#12122B]">
        Código de verificación
      </label>
      <input
        id="codigo"
        value={codigo}
        onChange={(e) => {
          setCodigo(e.target.value);
          setError("");
        }}
        placeholder="Ej. 2b3b6dcf0c8441ae"
        autoComplete="off"
        spellCheck={false}
        className="h-12 rounded-[10px] border border-[#6B6A8A] bg-white px-3.5 text-[15px]"
      />
      {error && (
        <p role="alert" className="text-[13px] text-[#B42318]">
          {error}
        </p>
      )}
      <button type="submit" className="min-h-12 rounded-[12px] bg-[#3730A3] font-bold text-white hover:bg-[#2E2785]">
        Verificar
      </button>
    </form>
  );
}

/** Resultado público de una insignia (no requiere sesión). */
export function VerificarInsignia({ codigo }: { codigo: string }) {
  const [resultado, setResultado] = useState<Resultado | null | undefined>(undefined);
  const [error, setError] = useState("");

  const codigoValido = CODIGO.test(codigo);

  useEffect(() => {
    if (!codigoValido) return;
    apiJson<Resultado>(`/insignias/verificar/${encodeURIComponent(codigo)}`, { token: null })
      .then(setResultado)
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 404) setResultado(null);
        else setError(e instanceof Error ? e.message : "No se pudo verificar en este momento.");
      });
  }, [codigo, codigoValido]);

  if (error) {
    return (
      <p role="alert" className="mt-6 w-full rounded-[12px] border border-[#B42318] bg-[#FEF3F2] p-4 text-[14px] text-[#7A271A]">
        {error}
      </p>
    );
  }
  if (resultado === undefined && codigoValido) {
    return (
      <p className="mt-6 text-[14px] text-[#4A4A68]" aria-live="polite">
        Verificando…
      </p>
    );
  }
  if (!resultado || !resultado.valida) {
    return (
      <div className="mt-6 w-full">
        <div role="status" className="rounded-[12px] border border-[#B42318] bg-[#FEF3F2] p-4 text-[14px] text-[#7A271A]">
          <p className="flex items-center gap-2 font-bold">
            <CircleX size={18} aria-hidden="true" />
            No encontramos una insignia pública con ese código.
          </p>
          <p className="mt-1">Revisa que esté bien escrito. Si la persona hizo privada su insignia, no se puede verificar.</p>
        </div>
        <FormularioVerificacion inicial={codigo} />
      </div>
    );
  }

  const fecha = new Date(resultado.emitida_en).toLocaleDateString("es-MX", { day: "2-digit", month: "long", year: "numeric" });
  return (
    <div className="mt-6 w-full">
      <section role="status" className="rounded-[16px] border border-[#15803D] bg-white p-5 text-[14px]">
        <p className="flex items-center gap-2 text-[16px] font-bold text-[#15803D]">
          <BadgeCheck size={20} aria-hidden="true" />
          Insignia válida
        </p>
        <dl className="mt-4 grid gap-2">
          {[
            ["Estudiante", resultado.estudiante],
            ["Habilidad", resultado.habilidad],
            ["Curso", resultado.curso ?? "—"],
            ["Resultado", resultado.resultado == null ? "—" : `${resultado.resultado} %`],
            ["Emitida el", fecha],
            ["Emitida por", resultado.emitida_por],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between gap-3 border-b border-[#F0EFF8] pb-1.5">
              <dt className="text-[#4A4A68]">{k}</dt>
              <dd className="text-right font-semibold text-[#12122B]">{v}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-[12px] text-[#6B6A8A]">
          Esta insignia indica que la persona aprobó un curso de Talented generado con IA; no equivale a una certificación
          acreditada.
        </p>
      </section>
      <Link href="/verificar" className="mt-4 inline-block text-[14px] font-bold text-[#3730A3] hover:underline">
        Verificar otro código
      </Link>
    </div>
  );
}
