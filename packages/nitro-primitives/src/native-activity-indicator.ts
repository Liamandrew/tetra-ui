import {
  type ColorValue,
  processColor,
  registerView,
  type SharedViewProps,
  viewPropsSetters,
} from "nitro-ui-renderer";
import {
  type ActivityIndicatorSize,
  NativeActivityIndicator as NativeActivityIndicatorHybrid,
} from "./specs/NativeActivityIndicator.nitro";

export type NativeActivityIndicatorProps = Omit<SharedViewProps, "children"> & {
  animating?: boolean;
  size?: ActivityIndicatorSize;
  color?: ColorValue;
};

declare module "nitro-ui-renderer" {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation requires interface
  interface ViewDefinitionMap {
    TetraNativeActivityIndicator: {
      view: NativeActivityIndicatorHybrid;
      props: NativeActivityIndicatorProps;
    };
  }
}

export const NativeActivityIndicator = registerView(
  "TetraNativeActivityIndicator",
  () => new NativeActivityIndicatorHybrid(),
  {
    ...viewPropsSetters,
    animating: (view, animating) => {
      view.animating = animating ?? true;
    },
    color: (view, color) => {
      view.color = color === undefined ? undefined : processColor(color);
    },
    size: (view, size) => {
      view.size = size ?? "small";
    },
  }
);
