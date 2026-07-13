import { requireAuth } from "../../server/middleware/require-auth.js";
import * as authService from "../../server/services/auth-service.js";

describe("requireAuth middleware", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  test("returns 401 when no valid session exists", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue({
      authenticated: false,
      user: null,
    });
    const response = createResponse();
    const next = vi.fn();

    await requireAuth({ headers: {}, locale: "en" }, response, next);

    expect(response.statusCode).toBe(401);
    expect(response.payload).toEqual({
      error: "Authentication required.",
    });
    expect(next).not.toHaveBeenCalled();
  });

  test("attaches the authenticated user and continues", async () => {
    vi.spyOn(authService, "getSession").mockResolvedValue({
      authenticated: true,
      user: {
        id: 7,
        email: "user@example.com",
      },
    });
    const request = {
      headers: {
        cookie: "gitscope_session=session-token",
      },
    };
    const response = createResponse();
    const next = vi.fn();

    await requireAuth(request, response, next);

    expect(request.user).toEqual({
      id: 7,
      email: "user@example.com",
    });
    expect(next).toHaveBeenCalledTimes(1);
  });
});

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
