import { describe, expect, it } from "vitest";
import { AuthError, describeAuthError, type AuthErrorCode } from "./errors";

describe("AuthError", () => {
  it("guarda o código e é um Error", () => {
    const error = new AuthError("network");
    expect(error.code).toBe("network");
    expect(error instanceof Error).toBe(true);
    expect(error.name).toBe("AuthError");
  });
});

describe("describeAuthError", () => {
  it("cada código tem uma mensagem própria e legível", () => {
    const codes: AuthErrorCode[] = [
      "invalid-credentials", "wrong-current-password", "email-in-use", "weak-password",
      "invalid-email", "too-many-requests", "network", "unknown",
    ];
    const messages = codes.map((code) => describeAuthError(new AuthError(code)));
    expect(new Set(messages).size).toBe(codes.length);
    messages.forEach((message) => expect(message.length > 10).toBe(true));
  });

  it("'wrong-current-password' não se confunde com 'invalid-credentials'", () => {
    expect(describeAuthError(new AuthError("wrong-current-password"))).not.toBe(
      describeAuthError(new AuthError("invalid-credentials")),
    );
  });

  it("erros que não são AuthError caem na mensagem genérica", () => {
    expect(describeAuthError(new Error("boom"))).toBe(describeAuthError(new AuthError("unknown")));
    expect(describeAuthError(null)).toBe(describeAuthError(new AuthError("unknown")));
  });
});
