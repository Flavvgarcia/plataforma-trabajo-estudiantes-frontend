export interface Insignia {
  id: string;
  titulo: string;
  habilidad: {
    nombre: string;
    siglas: string;
  };
  emisor: string;
  nivel: string | null;
  fechaObtencion: string;
  resultado: number;
  visibilidad: "publica" | "privada";
  codigoVerificacion?: string;
}
