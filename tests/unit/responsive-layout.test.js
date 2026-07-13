import { readFile } from "node:fs/promises";

describe("responsive layout", () => {
  test("stacks search and category controls below the tablet breakpoint", async () => {
    const styles = await readFile("src/styles.css", "utf-8");

    expect(styles).toMatch(
      /@media \(max-width: 1120px\)[\s\S]*?\.workspace,\s*\.controls,\s*\.search-bar,\s*\.hero/
    );
  });
});
