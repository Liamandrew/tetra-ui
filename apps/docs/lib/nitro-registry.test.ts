import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";
import { fileURLToPath } from "node:url";

const docsRoot = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  ".."
);
const nitroOutputDir = path.join(docsRoot, "public", "r", "nitro");

const FORBIDDEN_PACKAGES = [
  /^react-native(?:\/|$)/u,
  /^react-native-/u,
  /^@expo\//u,
  /^expo-/u,
  /^expo$/u,
];

const FORBIDDEN_IMPORT_PATTERN =
  /from\s+["'](?:react-native(?:\/|["'])|react-native-|@expo\/|expo-|expo["'])/u;

type BuiltRegistryItem = {
  name: string;
  dependencies?: string[];
  files?: Array<{
    path: string;
    target?: string;
    content?: string;
  }>;
};

describe("nitro registry output", () => {
  it("contains no React Native or Expo dependencies or imports", async () => {
    const entries = await readdir(nitroOutputDir);
    const itemFiles = entries.filter(
      (entry) => entry.endsWith(".json") && entry !== "registry.json"
    );

    assert.ok(
      itemFiles.length > 0,
      "Expected built NitroUI registry items in public/r/nitro/"
    );

    const items = await Promise.all(
      itemFiles.map(async (file) => {
        const raw = await readFile(path.join(nitroOutputDir, file), "utf8");
        return JSON.parse(raw) as BuiltRegistryItem;
      })
    );

    for (const item of items) {
      for (const dep of item.dependencies ?? []) {
        for (const pattern of FORBIDDEN_PACKAGES) {
          assert.ok(
            !pattern.test(dep),
            `NitroUI registry item "${item.name}" has forbidden dependency "${dep}"`
          );
        }
      }

      for (const entry of item.files ?? []) {
        assert.ok(
          !entry.path.includes(".."),
          `NitroUI registry item "${item.name}" has unsafe path "${entry.path}"`
        );

        if (typeof entry.content === "string") {
          assert.ok(
            !FORBIDDEN_IMPORT_PATTERN.test(entry.content),
            `NitroUI registry item "${item.name}" (${entry.path}) imports a React Native or Expo module`
          );
          assert.ok(
            !entry.content.includes("@/registry/"),
            `NitroUI registry item "${item.name}" (${entry.path}) has unrewritten @/registry/ import`
          );
        }
      }
    }
  });
});
