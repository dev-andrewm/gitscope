import {
  clearSessionCookie,
  readCookie,
  setSessionCookie,
} from "../../server/lib/session-cookie.js";

describe("session cookie helpers", () => {
  test("reads a cookie value from the request header", () => {
    const request = {
      headers: {
        cookie: "theme=dark; gitscope_session=session-token; other=value",
      },
    };

    expect(readCookie(request)).toBe("session-token");
  });

  test("sets an HTTP-only session cookie", () => {
    const response = createResponse();

    setSessionCookie(response, "session-token", { ttlMs: 60_000 });

    expect(response.headers["Set-Cookie"]).toContain("gitscope_session=session-token");
    expect(response.headers["Set-Cookie"]).toContain("Max-Age=60");
    expect(response.headers["Set-Cookie"]).toContain("HttpOnly");
    expect(response.headers["Set-Cookie"]).toContain("SameSite=Lax");
  });

  test("clears the session cookie", () => {
    const response = createResponse();

    clearSessionCookie(response);

    expect(response.headers["Set-Cookie"]).toContain("gitscope_session=");
    expect(response.headers["Set-Cookie"]).toContain("Max-Age=0");
  });
});

function createResponse() {
  return {
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
  };
}
