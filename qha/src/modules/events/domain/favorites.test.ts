import { describe, expect, it } from "vitest";
import { makeEvent } from "./__fixtures__/eventBuilder";
import { idsToMerge, isFavorite, resolveFavorites, sanitizeFavorites, toggleFavorite } from "./favorites";

describe("toggleFavorite", () => {
  it("acrescenta com o instante dado", () => {
    expect(toggleFavorite([], "a", 100)).toEqual([{ id: "a", addedAt: 100 }]);
  });

  it("remove se já existir", () => {
    const entries = [{ id: "a", addedAt: 1 }, { id: "b", addedAt: 2 }];
    expect(toggleFavorite(entries, "a", 99)).toEqual([{ id: "b", addedAt: 2 }]);
  });

  it("não altera o array original", () => {
    const entries = [{ id: "a", addedAt: 1 }];
    toggleFavorite(entries, "b", 2);
    expect(entries).toEqual([{ id: "a", addedAt: 1 }]);
  });
});

describe("isFavorite", () => {
  it("diz se o id está guardado", () => {
    expect(isFavorite([{ id: "a", addedAt: 1 }], "a")).toBe(true);
    expect(isFavorite([{ id: "a", addedAt: 1 }], "b")).toBe(false);
  });
});

describe("sanitizeFavorites", () => {
  it("aceita entradas válidas", () => {
    expect(sanitizeFavorites([{ id: "a", addedAt: 5 }])).toEqual([{ id: "a", addedAt: 5 }]);
  });

  it("valores que não são arrays dão lista vazia", () => {
    expect(sanitizeFavorites(undefined)).toEqual([]);
    expect(sanitizeFavorites(null)).toEqual([]);
    expect(sanitizeFavorites("texto")).toEqual([]);
    expect(sanitizeFavorites({ id: "a" })).toEqual([]);
  });

  it("descarta entradas mal formadas e mantém as boas", () => {
    const result = sanitizeFavorites([
      { id: "ok", addedAt: 1 },
      { id: "", addedAt: 1 },
      { id: 7, addedAt: 1 },
      { id: "sem-data" },
      { id: "data-negativa", addedAt: -5 },
      { id: "data-nan", addedAt: NaN },
      null,
      "x",
    ]);
    expect(result).toEqual([{ id: "ok", addedAt: 1 }]);
  });

  it("ids duplicados contam uma vez (fica o primeiro)", () => {
    expect(sanitizeFavorites([{ id: "a", addedAt: 1 }, { id: "a", addedAt: 2 }])).toEqual([{ id: "a", addedAt: 1 }]);
  });
});

describe("resolveFavorites", () => {
  const a = makeEvent({ id: "a" });
  const b = makeEvent({ id: "b" });

  it("ordena do mais recente para o mais antigo", () => {
    const entries = [{ id: "a", addedAt: 1 }, { id: "b", addedAt: 2 }];
    expect(resolveFavorites(entries, [a, b]).events.map((e) => e.id)).toEqual(["b", "a"]);
  });

  it("favoritos sem evento correspondente vão para missingIds", () => {
    const entries = [{ id: "a", addedAt: 1 }, { id: "desapareceu", addedAt: 2 }];
    expect(resolveFavorites(entries, [a, b])).toEqual({ events: [a], missingIds: ["desapareceu"] });
  });

  it("sem favoritos, resultado vazio", () => {
    expect(resolveFavorites([], [a])).toEqual({ events: [], missingIds: [] });
  });
});

describe("idsToMerge", () => {
  const local = [{ id: "a", addedAt: 1 }, { id: "b", addedAt: 2 }, { id: "c", addedAt: 3 }];

  it("devolve só os ids que a conta ainda não tem", () => {
    expect(idsToMerge(local, [{ id: "b", addedAt: 9 }])).toEqual(["a", "c"]);
  });

  it("conta vazia recebe todos; nada local não junta nada", () => {
    expect(idsToMerge(local, [])).toEqual(["a", "b", "c"]);
    expect(idsToMerge([], [{ id: "b", addedAt: 9 }])).toEqual([]);
  });

  it("se a conta já tem tudo, não há nada a juntar", () => {
    expect(idsToMerge(local, local)).toEqual([]);
  });
});
