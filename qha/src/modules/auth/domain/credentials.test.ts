import { describe, expect, it } from "vitest";
import { MIN_PASSWORD_LENGTH, normalizeEmail, validateCredentials } from "./credentials";

describe("normalizeEmail", () => {
  it("apara espaços e passa a minúsculas", () => {
    expect(normalizeEmail("  Ana@Exemplo.PT ")).toBe("ana@exemplo.pt");
  });
});

describe("validateCredentials", () => {
  it("credenciais válidas não têm erros", () => {
    expect(validateCredentials({ email: "ana@exemplo.pt", password: "segredo1" }, "signUp")).toEqual({});
  });

  it("rejeita emails mal formados", () => {
    for (const email of ["", "ana", "ana@", "@exemplo.pt", "ana@exemplo", "a na@exemplo.pt"]) {
      expect(validateCredentials({ email, password: "segredo1" }, "signIn").email).toBe("Indica um email válido.");
    }
  });

  it("ao criar conta exige o tamanho mínimo da palavra-passe", () => {
    const short = "x".repeat(MIN_PASSWORD_LENGTH - 1);
    expect(validateCredentials({ email: "ana@exemplo.pt", password: short }, "signUp").password).toContain("pelo menos");
    expect(validateCredentials({ email: "ana@exemplo.pt", password: "x".repeat(MIN_PASSWORD_LENGTH) }, "signUp")).toEqual({});
  });

  it("ao entrar não exige tamanho mínimo (contas antigas), mas exige algum valor", () => {
    expect(validateCredentials({ email: "ana@exemplo.pt", password: "abc" }, "signIn")).toEqual({});
    expect(validateCredentials({ email: "ana@exemplo.pt", password: "" }, "signIn").password).toBe("Indica a palavra-passe.");
  });
});
