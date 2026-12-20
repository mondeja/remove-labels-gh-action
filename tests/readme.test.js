import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "vitest";

const read = (file) =>
  readFileSync(join(import.meta.dirname, "..", file), "utf8");

test("the README uses the major version of the package", () => {
  const major = JSON.parse(read("package.json")).version.split(".")[0];
  const versions = [
    ...read("README.md").matchAll(/[^/]+\/remove-labels-gh-action@v(\d+)/g),
  ].map((match) => match[1]);

  expect(versions.length).toBeGreaterThan(0);
  expect(new Set(versions)).toEqual(new Set([major]));
});
