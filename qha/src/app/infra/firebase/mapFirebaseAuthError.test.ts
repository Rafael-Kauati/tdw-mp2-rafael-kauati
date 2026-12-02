import { describe, expect, it } from "vitest";
import { AuthError } from "../../../modules/auth";
import { toAuthError } from "./mapFirebaseAuthError";

describe("toAuthError", () => {
  it("traduz os códigos conhecidos do Firebase", () => {
    expect(toAuthError({ code: "auth/invalid-credential" }).code).toBe("invalid-credentials");
    expect(toAuthError({ code: "auth/wrong-password" }).code).toBe("invalid-credentials");
    expect(toAuthError({ code: "auth/user-not-found" }).code).toBe("invalid-credentials");
    expect(toAuthError({ code: "auth/email-already-in-use" }).code).toBe("email-in-use");
    expect(toAuthError({ code: "auth/weak-password" }).code).toBe("weak-password");
    expect(toAuthError({ code: "auth/invalid-email" }).code).toBe("invalid-email");
    expect(toAuthError({ code: "auth/too-many-requests" }).code).toBe("too-many-requests");
    expect(toAuthError({ code: "auth/network-request-failed" }).code).toBe("network");
  });

  it("códigos desconhecidos ou formas inesperadas dão 'unknown'", () => {
    expect(toAuthError({ code: "auth/algo-novo" }).code).toBe("unknown");
    expect(toAuthError(new Error("boom")).code).toBe("unknown");
    expect(toAuthError(null).code).toBe("unknown");
    expect(toAuthError("texto").code).toBe("unknown");
    expect(toAuthError({ code: 42 }).code).toBe("unknown");
  });

  it("um código como 'constructor' não é confundido com uma propriedade herdada", () => {
    expect(toAuthError({ code: "constructor" }).code).toBe("unknown");
    expect(toAuthError({ code: "toString" }).code).toBe("unknown");
  });

  it("um AuthError já traduzido passa tal como está", () => {
    const original = new AuthError("network");
    expect(toAuthError(original)).toBe(original);
  });
});
