import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { blocks, componentGroups } from "../../expo/catalog";
import {
  exampleDependencies,
  getBlockFiles,
  getPreviewComponentCode,
} from "./preview-source";

const internalImport = /@repo\/|@\/registry\//u;
const previewTag =
  /<ComponentPreview name="(?<name>[^"]+)" type="(?<format>gif|png)"/u;
const helperImport = /from "@\/(?<helper>components\/[a-z-]+)"/gu;
const invalidName = /Invalid example name/u;

function checkImports(files: { code: string }[]) {
  const dependencies = exampleDependencies(files);
  assert.ok(dependencies.length > 0);
  for (const name of dependencies) {
    assert.ok(
      existsSync(`public/r/${name}.json`),
      `Unknown registry component: ${name}`
    );
  }
  for (const { code } of files) {
    assert.doesNotMatch(code, internalImport);
  }
}

describe("Expo examples", () => {
  it("lists every preview once, with source and media", () => {
    const names = Object.values(componentGroups).flat();
    assert.deepEqual(
      names.map((name) => `${name}.tsx`).sort(),
      readdirSync("../expo/components/previews")
        .filter((file) => file.endsWith(".tsx"))
        .sort()
    );
    for (const name of names) {
      const mdx = readFileSync(`content/docs/components/${name}.mdx`, "utf8");
      const type = mdx.match(previewTag);
      assert.equal(type?.groups?.name, name);
      assert.ok(
        existsSync(`public/previews/ios-${name}.${type?.groups?.format}`),
        name
      );
      checkImports([{ code: getPreviewComponentCode(name) }]);
    }
  });

  for (const { name } of blocks) {
    it(`includes the ${name} screen and every local helper`, () => {
      const files = getBlockFiles(name);
      checkImports(files);
      const paths = files.map((file) => file.path);
      for (const { code } of files) {
        for (const [, helper] of code.matchAll(helperImport)) {
          assert.ok(paths.includes(`${helper}.tsx`), helper);
        }
      }
      assert.ok(existsSync(`public/previews/blocks/${name}.webp`));
      assert.ok(
        readFileSync(`content/docs/blocks/${name}.mdx`, "utf8").includes(
          `<BlockPreview name="${name}"`
        )
      );
    });
  }

  it("rejects paths outside the examples", () => {
    assert.throws(() => getPreviewComponentCode("../screen"), invalidName);
  });
});
