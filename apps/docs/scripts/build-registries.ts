import { spawnSync } from "node:child_process";
import { mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { RegistryBase } from "../lib/registry-bases";
import {
  defaultRegistryBase,
  registryOutputDirectory,
} from "../lib/registry-bases";
import { rewriteRegistryOutput } from "../lib/rewrite-registry-paths";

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

const clearJsonFiles = async (directory: string) => {
  const entries = await readdir(directory);
  await Promise.all(
    entries.map(async (entry) => {
      if (!entry.endsWith(".json")) {
        return;
      }
      await rm(path.join(directory, entry));
    })
  );
};

const prepareOutput = async (base: RegistryBase) => {
  const outputDir = registryOutputDirectory(base);
  if (base === defaultRegistryBase) {
    await mkdir(outputDir, { recursive: true });
    await clearJsonFiles(outputDir);
    return outputDir;
  }

  await rm(outputDir, { force: true, recursive: true });
  await mkdir(outputDir, { recursive: true });
  return outputDir;
};

const buildBase = async (base: RegistryBase) => {
  const outputDir = await prepareOutput(base);
  const payload = await readRegistry(base);
  if ((payload.items ?? []).length === 0) {
    await writeFile(
      path.join(outputDir, "registry.json"),
      `${JSON.stringify(payload, null, 2)}\n`
    );
    return;
  }

  const result = spawnSync(
    "pnpm",
    ["exec", "shadcn", "build", registrySourcePath(base), "-o", outputDir],
    { cwd: docsRoot, stdio: "inherit" }
  );
  if (result.status !== 0) {
    throw new Error(`shadcn build failed for the ${base} base`);
  }
  await rewriteRegistryOutput(outputDir);
};

const main = async () => {
  process.chdir(docsRoot);
  await buildBase("react-native");
  await buildBase("nitro");
};

main().catch((error: unknown) => {
  throw error instanceof Error ? error : new Error(String(error));
});
