import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { apiErrorCodes, jsonErrorResponse } from "@/lib/api-error";
import {
  defaultRegistryBase,
  type RegistryBase,
  registryOutputDirectory,
} from "@/lib/registry-bases";
import { parseRegistryName } from "@/lib/registry-name";

const registryFilePath = (
  name: string,
  base: RegistryBase = defaultRegistryBase
) => {
  return path.join(registryOutputDirectory(base), `${name}.json`);
};

const missingItem = (name: string, base?: RegistryBase) => {
  const indexPath = base ? `/r/${base}/registry.json` : "/r/registry.json";
  return jsonErrorResponse(
    404,
    apiErrorCodes.notFound,
    `No tetra-ui registry item named '${name}'.`,
    `List published items at ${indexPath} or read /openapi.json.`
  );
};

export const registryItemResponse = (rawName: string, base?: RegistryBase) => {
  const name = parseRegistryName(rawName);
  if (!name) {
    return missingItem(rawName, base);
  }

  const filePath = registryFilePath(name, base);
  if (!existsSync(filePath)) {
    return missingItem(name, base);
  }

  return new Response(readFileSync(filePath, "utf8"), {
    headers: {
      "Cache-Control": "public, max-age=60, s-maxage=300",
      "Content-Type": "application/json; charset=utf-8",
    },
  });
};

export const registryMethodNotAllowed = () => {
  return jsonErrorResponse(
    405,
    apiErrorCodes.methodNotAllowed,
    "The tetra-ui registry is read-only.",
    "Use GET /r/{name}.json or install with npx shadcn@latest add @tetra-ui/{name}."
  );
};
