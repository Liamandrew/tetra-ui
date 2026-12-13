import { readFileSync } from "node:fs";
import path from "node:path";

const expo = path.resolve(process.cwd(), "../expo");
const fileName = /^[a-z0-9-]+$/u;

function readExample(directory: string, name: string) {
  if (!fileName.test(name)) {
    throw new Error(`Invalid example name: ${name}`);
  }
  return readFileSync(path.join(expo, directory, `${name}.tsx`), "utf8")
    .replaceAll("@repo/tetra-ui/components/", "@/components/ui/")
    .trim();
}

export function getPreviewComponentCode(name: string) {
  return readExample("components/previews", name);
}

export function getBlockFiles(name: string) {
  const code = readExample("app/blocks", name);
  const files = [{ path: `app/${name}.tsx`, code }];
  for (const helper of ["screen-scroll-view", "demo-hint"]) {
    if (code.includes(`"@/components/${helper}"`)) {
      files.push({
        path: `components/${helper}.tsx`,
        code: readExample("components", helper),
      });
    }
  }
  return files;
}

const uiImport = /from "@\/components\/ui\/(?<name>[a-z-]+)"/gu;

export function exampleDependencies(files: { code: string }[]) {
  const names = files.flatMap(({ code }) =>
    Array.from(code.matchAll(uiImport), (match) => match[1])
  );
  return [...new Set(names)].sort();
}
