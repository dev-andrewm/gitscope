import { afterAll, beforeAll, describe, expect, test } from "vitest";
import { createApp } from "../../server/index.js";

let server;
let baseUrl;

describe("protected HTTP routes", () => {
  beforeAll(async () => {
    server = createApp().listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
    const address = server.address();
    baseUrl = `http://127.0.0.1:${address.port}`;
  });

  afterAll(async () => {
    await new Promise((resolve, reject) => {
      server.close((error) => (error ? reject(error) : resolve()));
    });
  });

  test.each([
    ["GET", "/api/projects"],
    ["GET", "/api/projects/example"],
    ["GET", "/api/stats"],
    ["GET", "/api/watchlist"],
    ["POST", "/api/watchlist"],
    ["DELETE", "/api/watchlist/example"],
    ["DELETE", "/api/account"],
  ])("returns 401 for unauthenticated %s %s", async (method, path) => {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        "Accept-Language": "en",
      },
      body: method === "POST" ? JSON.stringify({ project_id: "example" }) : undefined,
    });

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({
      error: "Authentication required.",
    });
  });
});
