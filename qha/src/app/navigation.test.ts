import { describe, expect, it } from "vitest";
import { backLabel, readBackTo } from "./navigation";

describe("readBackTo", () => {
  it("devolve o caminho guardado, com filtros", () => {
    expect(readBackTo({ backTo: "/eventos?distrito=Porto&pagina=2" })).toBe("/eventos?distrito=Porto&pagina=2");
    expect(readBackTo({ backTo: "/eventos" })).toBe("/eventos");
  });

  it("sem estado (link direto) volta à lista", () => {
    expect(readBackTo(null)).toBe("/eventos");
    expect(readBackTo(undefined)).toBe("/eventos");
    expect(readBackTo({})).toBe("/eventos");
  });

  it("aceita também a página de favoritos", () => {
    expect(readBackTo({ backTo: "/favoritos" })).toBe("/favoritos");
    expect(readBackTo({ backTo: "/favoritosx" })).toBe("/eventos");
  });

  it("recusa destinos que não são de /eventos nem de /favoritos", () => {
    expect(readBackTo({ backTo: "https://evil.example" })).toBe("/eventos");
    expect(readBackTo({ backTo: "//evil.example" })).toBe("/eventos");
    expect(readBackTo({ backTo: "/eventosx" })).toBe("/eventos");
    expect(readBackTo({ backTo: 42 })).toBe("/eventos");
  });
});

describe("backLabel", () => {
  it("adapta a etiqueta à página de origem", () => {
    expect(backLabel("/favoritos")).toBe("Voltar aos favoritos");
    expect(backLabel("/eventos?pagina=2")).toBe("Voltar aos eventos");
  });
});
