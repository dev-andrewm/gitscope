import { readFile } from "node:fs/promises";

describe("authenticated product routes", () => {
  test("server routes do not use the demo user fallback for product traffic", async () => {
    const indexSource = await readFile("server/index.js", "utf-8");

    expect(indexSource).not.toContain("DEFAULT_USER");
    expect(indexSource).not.toContain("GITSCOPE_DEMO_USER_EMAIL");
    expect(indexSource).toContain("requireAuth");
    expect(indexSource).toContain("request.user.email");
  });
});
