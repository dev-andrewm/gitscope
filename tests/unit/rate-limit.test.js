import {
  clearRateLimitBucketsForTesting,
  createRateLimit,
} from "../../server/middleware/rate-limit.js";

describe("rate limit middleware", () => {
  afterEach(() => {
    clearRateLimitBucketsForTesting();
  });

  test("returns 429 after the configured limit", () => {
    const middleware = createRateLimit({
      keyPrefix: "test",
      windowMs: 60_000,
      max: 1,
    });
    const request = {
      ip: "127.0.0.1",
      socket: {},
    };
    const firstResponse = createResponse();
    const secondResponse = createResponse();
    const next = vi.fn();

    middleware(request, firstResponse, next);
    middleware(request, secondResponse, next);

    expect(next).toHaveBeenCalledTimes(1);
    expect(secondResponse.statusCode).toBe(429);
    expect(secondResponse.payload).toEqual({
      error: "Muitas requisições. Tente novamente em instantes.",
    });
  });
});

function createResponse() {
  return {
    statusCode: 200,
    payload: null,
    headers: {},
    setHeader(name, value) {
      this.headers[name] = value;
    },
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
