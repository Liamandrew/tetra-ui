import "nitro-ui-renderer";

declare module "uniwind" {
  export interface UniwindConfig {
    themes: readonly ["light", "dark"];
  }
}

declare module "nitro-ui-renderer" {
  export interface ViewPropsExtension {
    className?: string;
  }
}

export {};
