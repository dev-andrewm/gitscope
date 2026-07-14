import { createDailyUserQuota } from "../../server/middleware/daily-user-quota.js";

describe("daily user quota middleware", () => {
  test("sets quota headers and continues when usage is allowed", async () => {
    const consume = vi.fn().mockResolvedValue({
      allowed: true,
      limit: 500,
      remaining: 499,
      resetAt: new Date("2026-07-15T00:00:00.000Z"),
    });
    const response = createResponse();
    const next = vi.fn();

    await createDailyUserQuota({ consume })(createRequest(), response, next);

    expect(consume).toHaveBeenCalledWith("user@example.com");
    expect(response.headers).toMatchObject({
      "X-Daily-Quota-Limit": "500",
      "X-Daily-Quota-Remaining": "499",
      "X-Daily-Quota-Reset": "1784073600",
    });
    expect(next).toHaveBeenCalledOnce();
  });

  test("returns a localized 429 response when usage exceeds the limit", async () => {
    const response = createResponse();
    const next = vi.fn();
    const consume = vi.fn().mockResolvedValue({
      allowed: false,
      limit: 1,
      remaining: 0,
      resetAt: new Date(Date.now() + 60_000),
    });

    await createDailyUserQuota({ consume })(createRequest(), response, next);

    expect(response.statusCode).toBe(429);
    expect(response.payload).toEqual({
      error: "Your daily query quota has been reached. Try again tomorrow.",
      code: "DAILY_QUOTA_EXCEEDED",
    });
    expect(response.headers["Retry-After"]).toBeDefined();
    expect(next).not.toHaveBeenCalled();
  });

  test("forwards persistence failures", async () => {
    const error = new Error("database unavailable");
    const next = vi.fn();

    await createDailyUserQuota({ consume: vi.fn().mockRejectedValue(error) })(
      createRequest(),
      createResponse(),
      next
    );

    expect(next).toHaveBeenCalledWith(error);
  });
});

function createRequest() {
  return {
    locale: "en",
    user: { email: "user@example.com" },
  };
}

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
