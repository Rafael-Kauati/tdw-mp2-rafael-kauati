import { describe, expect, it } from "vitest";
import { safeRedirectPath } from "./redirect";

describe("safeRedirectPath", () => {
  it("aceita caminhos internos, com pesquisa e hash", () => {
    expect(safeRedirectPath("/favoritos", "/x")).toBe("/favoritos");
    expect(safeRedirectPath("/eventos?distrito=Porto&pagina=2", "/x")).toBe("/eventos?distrito=Porto&pagina=2");
  });

  it("recusa o que não é texto", () => {
    expect(safeRedirectPath(undefined, "/x")).toBe("/x");
    expect(safeRedirectPath(null, "/x")).toBe("/x");
    expect(safeRedirectPath({ from: "/a" }, "/x")).toBe("/x");
  });

  it("recusa endereços de outros sites (open redirect)", () => {
    expect(safeRedirectPath("https://evil.example", "/x")).toBe("/x");
    expect(safeRedirectPath("//evil.example", "/x")).toBe("/x");
    expect(safeRedirectPath("/\\evil.example", "/x")).toBe("/x");
    expect(safeRedirectPath("evil.example", "/x")).toBe("/x");
  });

  it("recusa caracteres de controlo que o browser removeria (e que escondem '//')", () => {
    expect(safeRedirectPath("/\t/evil.example", "/x")).toBe("/x");
    expect(safeRedirectPath("/\n/evil.example", "/x")).toBe("/x");
    expect(safeRedirectPath("/\r/evil.example", "/x")).toBe("/x");
    expect(safeRedirectPath("/a\u007f", "/x")).toBe("/x");
  });

  it("não assinala o caminho mais comum (sem caracteres de controlo)", () => {
    expect(safeRedirectPath("/favoritos?ordem=recentes", "/x")).toBe("/favoritos?ordem=recentes");
  });
});