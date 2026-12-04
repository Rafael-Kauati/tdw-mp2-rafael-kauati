import { describe, expect, it } from "vitest";
import {
  MIN_PASSWORD_LENGTH,
  normalizeEmail,
  validateCredentials,
  validateEmail,
  validatePasswordChange,
} from "./credentials";

describe("normalizeEmail", () => {
  it("apara espaços e passa a minúsculas", () => {
    expect(normalizeEmail("  Ana@Exemplo.PT ")).toBe("ana@exemplo.pt");
  });
});

describe("validateEmail", () => {
  it("aceita emails válidos", () => {
    expect(validateEmail("ana@exemplo.pt")).toBeUndefined();
  });

  it("rejeita emails mal formados", () => {
    for (const email of ["", "ana", "ana@", "@exemplo.pt", "ana@exemplo", "a na@exemplo.pt"]) {
      expect(validateEmail(email)).toBe("Indica um email válido.");
    }
  });
});

describe("validateCredentials", () => {
  it("credenciais válidas não têm erros", () => {
    expect(validateCredentials({ email: "ana@exemplo.pt", password: "segredo1" }, "signUp")).toEqual({});
  });

  it("rejeita emails mal formados", () => {
    expect(validateCredentials({ email: "ana", password: "segredo1" }, "signIn").email).toBe("Indica um email válido.");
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

describe("validatePasswordChange", () => {
  const valid = { currentPassword: "atual123", newPassword: "nova1234", confirmPassword: "nova1234" };

  it("entrada válida não tem erros", () => {
    expect(validatePasswordChange(valid)).toEqual({});
  });

  it("exige a palavra-passe atual", () => {
    expect(validatePasswordChange({ ...valid, currentPassword: "" }).currentPassword).toBe("Indica a palavra-passe atual.");
  });

  it("a nova palavra-passe tem de ter o tamanho mínimo", () => {
    const short = "x".repeat(MIN_PASSWORD_LENGTH - 1);
    expect(validatePasswordChange({ ...valid, newPassword: short, confirmPassword: short }).newPassword).toContain("pelo menos");
  });

  it("a nova palavra-passe tem de ser diferente da atual", () => {
    expect(
      validatePasswordChange({ currentPassword: "igual123", newPassword: "igual123", confirmPassword: "igual123" })
        .newPassword,
    ).toBe("A nova palavra-passe tem de ser diferente da atual.");
  });

  it("a confirmação tem de coincidir com a nova palavra-passe", () => {
    expect(validatePasswordChange({ ...valid, confirmPassword: "outra123" }).confirmPassword).toBe(
      "As palavras-passe não coincidem.",
    );
  });

  it("pode acumular vários erros ao mesmo tempo", () => {
    const errors = validatePasswordChange({ currentPassword: "", newPassword: "x", confirmPassword: "y" });
    expect(Object.keys(errors).sort()).toEqual(["confirmPassword", "currentPassword", "newPassword"]);
  });
});
