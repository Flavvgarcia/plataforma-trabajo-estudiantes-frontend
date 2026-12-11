/**
 * Filas de tabla con brillo de carga. Cada columna recibe un ancho para que el
 * esqueleto se parezca a los datos reales (texto largo, etiqueta corta, botón…).
 */
export function FilasEsqueleto({
  anchos,
  filas = 5,
  celda = "px-4 py-4",
}: {
  anchos: string[];
  filas?: number;
  celda?: string;
}) {
  return (
    <>
      {Array.from({ length: filas }, (_, f) => (
        <tr key={f} aria-hidden="true" className="border-b border-[#ECEBF6] last:border-0">
          {anchos.map((ancho, c) => (
            <td key={c} className={celda}>
              <span className={`esqueleto block h-3.5 rounded-full ${ancho}`} />
            </td>
          ))}
        </tr>
      ))}
    </>
  );
}
