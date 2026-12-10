import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiJson, cuerpoJson, mensajeDeError, rutaApi } from "@/lib/api/cliente";

afterEach(() => vi.unstubAllGlobals());

function respuesta(status: number, cuerpo: unknown): Response {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("rutaApi", () => {
  it("antepone /api y agrega la diagonal si falta", () => {
    expect(rutaApi("/vacantes?pagina=2")).toBe("/api/vacantes?pagina=2");
    expect(rutaApi("perfil")).toBe("/api/perfil");
  });
});

describe("mensajeDeError", () => {
  it("usa el detail de texto de FastAPI", async () => {
    expect(await mensajeDeError(respuesta(409, { detail: "Ya existe" }), "x")).toBe("Ya existe");
  });

  it("junta los mensajes de validación y quita el prefijo de pydantic", async () => {
    const r = respuesta(422, { detail: [{ msg: "Value error, Falta el título" }, { msg: "Correo inválido" }] });
    expect(await mensajeDeError(r, "x")).toBe("Falta el título Correo inválido");
  });

  it("da un mensaje claro para 401 y 403 sin cuerpo", async () => {
    expect(await mensajeDeError(new Response(null, { status: 401 }), "x")).toMatch(/sesión expiró/);
    expect(await mensajeDeError(new Response(null, { status: 403 }), "x")).toMatch(/permiso/);
  });
});

describe("apiJson", () => {
  it("manda el token explícito y regresa el JSON", async () => {
    const fetchMock = vi.fn().mockResolvedValue(respuesta(200, { ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    await expect(apiJson("/yo", { token: "abc" })).resolves.toEqual({ ok: true });
    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/yo");
    expect(new Headers(init.headers).get("Authorization")).toBe("Bearer abc");
  });

  it("lanza ApiError con el mensaje y el estado del backend", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(respuesta(404, { detail: "No existe" })));
    await expect(apiJson("/vacantes/1", { token: null })).rejects.toMatchObject({ status: 404, message: "No existe" });
  });

  it("convierte una falla de red en ApiError con estado 0", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("fetch failed")));
    const error = await apiJson("/salud", { token: null }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ApiError);
    expect((error as ApiError).status).toBe(0);
  });

  it("regresa undefined en 204", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 204 })));
    await expect(apiJson("/resenas/1", { method: "DELETE", token: null })).resolves.toBeUndefined();
  });
});

describe("cuerpoJson", () => {
  it("arma método, encabezado y cuerpo", () => {
    const init = cuerpoJson({ a: 1 }, "PATCH");
    expect(init.method).toBe("PATCH");
    expect(init.body).toBe('{"a":1}');
  });
});
