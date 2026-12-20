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

export default function registryAliasPlugin(context: BundlerPluginContext) {
  const nitroBaseRoot = path.resolve(
    context.root,
    "../../packages/tetra-ui/src/bases/nitro"
  );
  const sharedRoot = path.resolve(
    context.root,
    "../../packages/tetra-ui/src/shared"
  );
  const appSrcRoot = path.resolve(context.root, "src");

  const aliases: [string, string][] = [
    ["@/registry/ui/", path.join(nitroBaseRoot, "components")],
    ["@/registry/lib/", path.join(nitroBaseRoot, "lib")],
    ["@/registry/hooks/", path.join(nitroBaseRoot, "hooks")],
    ["@/components/ui/", path.join(nitroBaseRoot, "components")],
    ["@/lib/", sharedRoot],
    ["@/", appSrcRoot],
  ];

  return {
    name: "tetra-ui-registry-alias",
    resolveId(this: ResolveContext, source: string, importer?: string) {
      for (const [prefix, targetRoot] of aliases) {
        if (source.startsWith(prefix)) {
          const target = path.join(targetRoot, source.slice(prefix.length));
          return this.resolve(target, importer, { skipSelf: true });
        }
      }
      return null;
    },
  };
}
