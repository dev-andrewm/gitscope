import {
  addWatchlistItem,
  authUnauthorizedEvent,
  deleteAccount,
  fetchAuthSession,
  fetchProject,
  fetchProjects,
  fetchStats,
  fetchWatchlist,
  logoutSession,
  removeWatchlistItem,
  requestLoginCode,
  verifyLoginCode,
} from "../../src/lib/api.js";

function mockJsonResponse(payload, { ok = true, status = 200 } = {}) {
  return {
    ok,
    status,
    json: async () => payload,
  };
}

describe("api client", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("serializes multiple language filters as repeated query params", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse({
        items: [],
        page: 1,
        page_size: 20,
        total: 0,
        freshness: {},
        available_filters: {
          categories: [],
          insights: [],
          languages: [],
          language_counts: {},
        },
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    await fetchProjects({
      search: "agent",
      language: ["Python", "TypeScript"],
      page: 2,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects?search=agent&language=Python&language=TypeScript&page=2",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Content-Type": "application/json",
        }),
        credentials: "include",
      })
    );
  });

  test("omits empty filters while keeping pagination parameters", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse({
        items: [],
        page: 1,
        page_size: 20,
        total: 0,
        freshness: {},
        available_filters: {
          categories: [],
          insights: [],
          languages: [],
          language_counts: {},
        },
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    await fetchProjects({
      search: "",
      category: "all",
      insight: null,
      language: ["", "all", undefined, "Python"],
      page: 1,
      page_size: 20,
    });

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/projects?language=Python&page=1&page_size=20",
      expect.any(Object)
    );
  });

  test("uses the expected read endpoints", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse({ ok: true }));

    vi.stubGlobal("fetch", fetchMock);

    await fetchProject("openhands");
    await fetchStats();
    await fetchWatchlist();

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/projects/openhands",
      expect.any(Object)
    );
    expect(fetchMock).toHaveBeenNthCalledWith(2, "/api/stats", expect.any(Object));
    expect(fetchMock).toHaveBeenNthCalledWith(3, "/api/watchlist", expect.any(Object));
  });

  test("sends the selected locale to the backend", async () => {
    const fetchMock = vi.fn().mockResolvedValue(mockJsonResponse({ ok: true }));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("localStorage", {
      getItem: vi.fn().mockReturnValue("es"),
    });

    await fetchStats();

    expect(fetchMock).toHaveBeenCalledWith(
      "/api/stats",
      expect.objectContaining({
        headers: expect.objectContaining({
          "Accept-Language": "es",
        }),
      })
    );
  });

  test("uses the expected auth endpoints and includes cookies", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse({
        authenticated: false,
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    await fetchAuthSession();
    await requestLoginCode("andre@example.com");
    await verifyLoginCode({ email: "andre@example.com", code: "123456" });
    await logoutSession();

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/auth/session",
      expect.objectContaining({
        credentials: "include",
      })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/auth/request-code",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
        body: JSON.stringify({ email: "andre@example.com" }),
      })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      "/api/auth/verify-code",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
        body: JSON.stringify({ email: "andre@example.com", code: "123456" }),
      })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      4,
      "/api/auth/logout",
      expect.objectContaining({
        credentials: "include",
        method: "POST",
      })
    );
  });

  test("deletes the account with explicit email confirmation", async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 204 });
    vi.stubGlobal("fetch", fetchMock);

    await expect(deleteAccount("andre@example.com")).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/account",
      expect.objectContaining({
        method: "DELETE",
        body: JSON.stringify({ confirmation: "andre@example.com" }),
      })
    );
  });

  test("uses the expected watchlist mutation endpoints and payloads", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse({
        user_id: "demo",
        project_ids: ["openhands"],
      })
    );

    vi.stubGlobal("fetch", fetchMock);

    await addWatchlistItem("openhands");
    await removeWatchlistItem("openhands");

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/watchlist",
      expect.objectContaining({
        method: "POST",
        body: JSON.stringify({ project_id: "openhands" }),
      })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/watchlist/openhands",
      expect.objectContaining({
        method: "DELETE",
      })
    );
  });

  test("throws the API error message when a request fails", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse(
        {
          error: "Project not found",
        },
        { ok: false, status: 404 }
      )
    );

    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchProject("missing-project")).rejects.toThrow("Project not found");
  });

  test("preserves auth error codes for localized feedback", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse(
        {
          error: "Codigo invalido ou expirado.",
          code: "INVALID_CODE",
        },
        { ok: false, status: 400 }
      )
    );

    vi.stubGlobal("fetch", fetchMock);

    await expect(
      verifyLoginCode({ email: "andre@example.com", code: "000000" })
    ).rejects.toMatchObject({
      code: "INVALID_CODE",
      status: 400,
    });
  });

  test("notifies the app when an authenticated product request returns 401", async () => {
    const dispatchEvent = vi.fn();
    const fetchMock = vi.fn().mockResolvedValue(
      mockJsonResponse(
        { error: "Authentication required" },
        { ok: false, status: 401 }
      )
    );

    vi.stubGlobal("fetch", fetchMock);
    vi.stubGlobal("window", { dispatchEvent });

    await expect(fetchProjects({ page: 1 })).rejects.toMatchObject({ status: 401 });
    expect(dispatchEvent).toHaveBeenCalledTimes(1);
    expect(dispatchEvent.mock.calls[0][0].type).toBe(authUnauthorizedEvent);
  });

  test("throws a fallback error when a failed request has no error payload", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => {
        throw new Error("invalid json");
      },
    });

    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchStats()).rejects.toThrow("Request failed: 503");
  });

  test("throws a clearer auth error when the auth API is missing", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: false,
      status: 404,
      json: async () => {
        throw new Error("invalid json");
      },
    });

    vi.stubGlobal("fetch", fetchMock);

    await expect(requestLoginCode("andre@example.com")).rejects.toThrow(
      "API de autenticacao nao encontrada. Inicie o backend do GitScope."
    );
  });
});
