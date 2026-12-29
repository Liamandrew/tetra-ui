import { spawnSync } from "node:child_process";
import {
  mkdir,
  mkdtemp,
  readdir,
  readFile,
  rm,
  writeFile,
} from "node:fs/promises";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { RegistryBase } from "../lib/registry-bases";
import { registryOutputDirectory } from "../lib/registry-bases";
import { rewriteRegistryJson } from "../lib/rewrite-registry-paths";

const docsRoot = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

type RegistryDocument = {
  items?: unknown[];
};

const registrySourcePath = (base: RegistryBase) => {
  return path.join(docsRoot, "registry", "bases", base, "registry.json");
};

const readRegistry = async (base: RegistryBase) => {
  const payload = JSON.parse(
    await readFile(registrySourcePath(base), "utf8")
  ) as RegistryDocument;
  return payload;
};

// Publish only changed JSON so a rebuild doesn't invalidate every file watcher.
const publishBase = async (staging: string, outputDir: string) => {
  await mkdir(outputDir, { recursive: true });
  const stale = new Set(
    (await readdir(outputDir)).filter((name) => name.endsWith(".json"))
  );
  const entries = await readdir(staging);
  await Promise.all(
    entries.map(async (name) => {
      if (!name.endsWith(".json")) {
        return;
      }
      const source = await readFile(path.join(staging, name), "utf8");
      const content = `${JSON.stringify(rewriteRegistryJson(JSON.parse(source)), null, 2)}\n`;
      const target = path.join(outputDir, name);
      if (stale.delete(name) && (await readFile(target, "utf8")) === content) {
        return;
      }
      await writeFile(target, content);
    })
  );
  await Promise.all(
    Array.from(stale, (name) => rm(path.join(outputDir, name)))
  );
};

const generateBase = async (base: RegistryBase, outputDir: string) => {
  const payload = await readRegistry(base);
  if ((payload.items ?? []).length === 0) {
    await writeFile(
      path.join(outputDir, "registry.json"),
      `${JSON.stringify(payload, null, 2)}\n`
    );
    return;
  }

  const result = spawnSync(
    process.execPath,
    [
      createRequire(import.meta.url).resolve("shadcn"),
      "build",
      registrySourcePath(base),
      "-o",
      outputDir,
    ],
    { cwd: docsRoot, stdio: "inherit" }
  );
  if (result.status !== 0) {
    throw new Error(`shadcn build failed for the ${base} base`);
  }
};

const buildBase = async (base: RegistryBase) => {
  const staging = await mkdtemp(path.join(tmpdir(), "tetra-registry-"));
  try {
    await generateBase(base, staging);
    await publishBase(staging, registryOutputDirectory(base));
  } finally {
    await rm(staging, { recursive: true, force: true });
  }
};

const main = async () => {
  process.chdir(docsRoot);
  await buildBase("react-native");
  await buildBase("nitro");
};

main().catch((error: unknown) => {
  throw error instanceof Error ? error : new Error(String(error));
});
