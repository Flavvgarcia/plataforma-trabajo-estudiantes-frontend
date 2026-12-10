/** Esqueletos de carga con la forma real de cada bloque de Empresas. */

export function EmpresaCardEsqueleto() {
  return (
    <div aria-hidden="true" className="flex flex-col rounded-2xl border border-linea bg-white p-6">
      <div className="flex items-start gap-4">
        <div className="esqueleto size-12 shrink-0 rounded-xl" />
        <div className="flex-1">
          <div className="esqueleto h-4 w-3/5 rounded-full" />
          <div className="esqueleto mt-2.5 h-3 w-4/5 rounded-full" />
          <div className="esqueleto mt-2 h-3 w-2/5 rounded-full" />
        </div>
        <div className="esqueleto h-7 w-9 rounded-md" />
      </div>
      <div className="esqueleto mt-5 h-4 w-40 rounded-full" />
      <div className="esqueleto mt-6 h-4 w-24 rounded-full" />
    </div>
  );
}

export function ResenaEsqueleto() {
  return (
    <div aria-hidden="true" className="rounded-2xl border border-linea bg-white p-6">
      <div className="esqueleto h-4 w-28 rounded-full" />
      <div className="esqueleto mt-3 h-3 w-40 rounded-full" />
      <div className="mt-4 space-y-2">
        <div className="esqueleto h-3.5 w-full rounded-full" />
        <div className="esqueleto h-3.5 w-4/5 rounded-full" />
      </div>
      <div className="esqueleto mt-5 h-3.5 w-32 rounded-full" />
    </div>
  );
}

export function EmpresaDetalleEsqueleto() {
  return (
    <div aria-busy="true" className="mx-auto w-full max-w-6xl py-2 lg:py-4">
      <span className="sr-only" role="status">Cargando la empresa…</span>
      <div aria-hidden="true" className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col gap-6">
          <div className="rounded-3xl border border-linea bg-white p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="esqueleto size-16 shrink-0 rounded-2xl" />
              <div className="flex-1">
                <div className="esqueleto h-6 w-3/5 rounded-lg" />
                <div className="esqueleto mt-3 h-3.5 w-4/5 rounded-full" />
              </div>
            </div>
            <div className="mt-5 space-y-2">
              <div className="esqueleto h-3.5 w-full rounded-full" />
              <div className="esqueleto h-3.5 w-2/3 rounded-full" />
            </div>
            <div className="mt-7 space-y-5">
              {[0, 1, 2, 3].map((i) => (
                <div key={i}>
                  <div className="esqueleto h-3 w-32 rounded-full" />
                  <div className="esqueleto mt-2 h-2.5 w-full rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="esqueleto h-12 w-full rounded-xl" />
        </div>
        <div className="flex flex-col gap-4">
          <div className="esqueleto h-5 w-36 rounded-full" />
          <ResenaEsqueleto />
          <ResenaEsqueleto />
        </div>
      </div>
    </div>
  );
}

export function FormularioEsqueleto() {
  return (
    <div aria-hidden="true" className="rounded-3xl border border-linea bg-white p-6">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="mb-6">
          <div className="esqueleto h-3.5 w-36 rounded-full" />
          <div className="esqueleto mt-2.5 h-7 w-44 rounded-lg" />
        </div>
      ))}
      <div className="esqueleto h-24 w-full rounded-xl" />
      <div className="esqueleto mt-6 h-12 w-full rounded-xl" />
    </div>
  );
}
