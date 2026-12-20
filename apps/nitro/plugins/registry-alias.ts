import path from "node:path";

type BundlerPluginContext = {
  root: string;
};

type ResolveContext = {
  resolve: (
    source: string,
    importer?: string,
    options?: { skipSelf?: boolean }
  ) => Promise<unknown>;
};

const ALIAS_PREFIXES = [
  ["@/registry/ui/", "components"],
  ["@/registry/lib/", "lib"],
  ["@/registry/hooks/", "hooks"],
] as const;

export default function registryAliasPlugin(context: BundlerPluginContext) {
  const nitroBaseRoot = path.resolve(
    context.root,
    "../../packages/tetra-ui/src/bases/nitro"
  );

  return {
    name: "tetra-ui-registry-alias",
    resolveId(this: ResolveContext, source: string, importer?: string) {
      for (const [prefix, subdirectory] of ALIAS_PREFIXES) {
        if (source.startsWith(prefix)) {
          const target = path.join(
            nitroBaseRoot,
            subdirectory,
            source.slice(prefix.length)
          );
          return this.resolve(target, importer, { skipSelf: true });
        }
      }
      return null;
    },
  };
}
