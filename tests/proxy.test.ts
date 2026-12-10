import { describe, expect, it } from "vitest";
import { rutaValida } from "@/lib/api/rutas";

describe("lista blanca del proxy /api", () => {
  it("deja pasar los módulos públicos del backend", () => {
    expect(rutaValida(["vacantes"])).toBe(true);
    expect(rutaValida(["admin", "metricas"])).toBe(true);
    expect(rutaValida(["dev-token"])).toBe(true);
  });

  it("bloquea integraciones, rutas desconocidas y segmentos peligrosos", () => {
    expect(rutaValida(["integraciones", "cursos"])).toBe(false);
    expect(rutaValida(["docs"])).toBe(false);
    expect(rutaValida([])).toBe(false);
    expect(rutaValida(["perfil", "..", "admin"])).toBe(false);
    expect(rutaValida(["dev-token", "otra"])).toBe(false);
  });
});
