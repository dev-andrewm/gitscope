import { validateOrigin } from "../../server/middleware/validate-origin.js";

describe("validateOrigin middleware", () => {
  test("allows safe methods without origin", () => {
    const next = vi.fn();

    validateOrigin(createRequest({ method: "GET" }), createResponse(), next);

    expect(next).toHaveBeenCalledTimes(1);
  });

  test("allows same host origin for mutations", () => {
    const next = vi.fn();

    validateOrigin(
      createRequest({
        method: "POST",
        origin: "http://localhost:3001",
        host: "localhost:3001",
      }),
      createResponse(),
      next
    );

    expect(next).toHaveBeenCalledTimes(1);
  });

  test("allows local development proxy origin for mutations", () => {
    const next = vi.fn();

    validateOrigin(
      createRequest({
        method: "POST",
        origin: "http://127.0.0.1:5173",
        host: "localhost:3001",
      }),
      createResponse(),
      next
    );

    expect(next).toHaveBeenCalledTimes(1);
  });

  test("rejects invalid mutation origin", () => {
    const response = createResponse();
    const next = vi.fn();

    validateOrigin(
      createRequest({
        method: "POST",
        origin: "https://evil.example",
        host: "localhost:3001",
      }),
      response,
      next
    );

    expect(response.statusCode).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });
});

function createRequest({ method, origin = "", host = "localhost:3001" }) {
  return {
    method,
    get(name) {
      const headers = {
        origin,
        host,
      };
      return headers[name.toLowerCase()] || "";
    },
  };
}

function createResponse() {
  return {
    statusCode: 200,
    payload: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
}
