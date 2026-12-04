import path from "node:path";

export const registryBases = ["react-native", "nitro"] as const;

export type RegistryBase = (typeof registryBases)[number];

export const defaultRegistryBase = "react-native" satisfies RegistryBase;

export const isRegistryBase = (value: string): value is RegistryBase => {
  return registryBases.some((base) => base === value);
};

const registryRoot = () => {
  return path.join(process.cwd(), "public", "r");
};

export const registryOutputDirectory = (base: RegistryBase) => {
  if (base === defaultRegistryBase) {
    return registryRoot();
  }
  return path.join(registryRoot(), base);
};
