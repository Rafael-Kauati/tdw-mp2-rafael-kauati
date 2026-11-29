import type { StateStorage } from "zustand/middleware";
import { describe, expect, it } from "vitest";
import { createFavoritesStore, FAVORITES_STORAGE_KEY } from "./favoritesStore";

/** Storage em memória: permite testar a persistência em Node, sem browser. */
function memoryStorage(initial: Record<string, string> = {}) {
  const data: Record<string, string> = { ...initial };
  const storage: StateStorage = {
    getItem: (key) => data[key] ?? null,
    setItem: (key, value) => {
      data[key] = value;
    },
    removeItem: (key) => {
      delete data[key];
    },
  };
  return { storage, data };
}

const ids = (store: ReturnType<typeof createFavoritesStore>) =>
  store.getState().entries.map((entry) => entry.id);

describe("createFavoritesStore", () => {
  it("começa vazio", () => {
    expect(ids(createFavoritesStore(memoryStorage().storage))).toEqual([]);
  });

  it("toggle guarda e volta a remover", () => {
    const store = createFavoritesStore(memoryStorage().storage);
    store.getState().toggle("a");
    store.getState().toggle("b");
    expect(ids(store)).toEqual(["a", "b"]);

    store.getState().toggle("a");
    expect(ids(store)).toEqual(["b"]);
  });

  it("remove vários de uma vez e clear esvazia", () => {
    const store = createFavoritesStore(memoryStorage().storage);
    ["a", "b", "c"].forEach((id) => store.getState().toggle(id));

    store.getState().remove(["a", "c"]);
    expect(ids(store)).toEqual(["b"]);

    store.getState().clear();
    expect(ids(store)).toEqual([]);
  });

  it("persiste no storage só os dados (sem funções)", () => {
    const { storage, data } = memoryStorage();
    createFavoritesStore(storage).getState().toggle("a");

    const saved = JSON.parse(data[FAVORITES_STORAGE_KEY]);
    expect(saved.version).toBe(1);
    expect(Object.keys(saved.state)).toEqual(["entries"]);
    expect(saved.state.entries[0].id).toBe("a");
  });

  it("recupera os favoritos guardados quando é criado de novo", () => {
    const { storage } = memoryStorage();
    createFavoritesStore(storage).getState().toggle("a");

    expect(ids(createFavoritesStore(storage))).toEqual(["a"]);
  });

  it("ignora entradas inválidas vindas do storage", () => {
    const stored = JSON.stringify({
      state: { entries: [{ id: "ok", addedAt: 1 }, { id: 5 }, "lixo"] },
      version: 1,
    });
    const { storage } = memoryStorage({ [FAVORITES_STORAGE_KEY]: stored });

    expect(ids(createFavoritesStore(storage))).toEqual(["ok"]);
  });

  it("storage corrompido (não é JSON) não rebenta: começa vazio", () => {
    const { storage } = memoryStorage({ [FAVORITES_STORAGE_KEY]: "isto não é json" });

    expect(ids(createFavoritesStore(storage))).toEqual([]);
  });
});
