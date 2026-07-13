import { readFile } from "node:fs/promises";

describe("responsive layout", () => {
  test("stacks search and category controls below the tablet breakpoint", async () => {
    const styles = await readFile("src/styles.css", "utf-8");

    expect(styles).toMatch(
      /@media \(max-width: 1120px\)[\s\S]*?\.workspace,\s*\.controls,\s*\.search-bar,\s*\.hero/
    );
  });

  test("uses an explicitly contained vertical search layout on mobile", async () => {
    const styles = await readFile("src/styles.css", "utf-8");

    expect(styles).toMatch(
      /@media \(max-width: 720px\)[\s\S]*?\.search-bar\s*\{\s*display: flex;\s*flex-direction: column;\s*width: 100%;\s*max-width: 100%;/
    );
    expect(styles).toContain(".workspace > * {\n  min-width: 0;");
  });
});
