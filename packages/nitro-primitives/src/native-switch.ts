import {
  type ColorValue,
  processColor,
  registerView,
  type SharedViewProps,
  viewPropsSetters,
} from "nitro-ui-renderer";
import { NativeSwitch as NativeSwitchHybrid } from "./specs/NativeSwitch.nitro";

export type NativeSwitchProps = Omit<SharedViewProps, "children"> & {
  value?: boolean;
  disabled?: boolean;
  onTintColor?: ColorValue;
  thumbTintColor?: ColorValue;
  onValueChange?: (value: boolean) => void;
};

declare module "nitro-ui-renderer" {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation requires interface
  interface ViewDefinitionMap {
    TetraNativeSwitch: {
      view: NativeSwitchHybrid;
      props: NativeSwitchProps;
    };
  }
}

export const NativeSwitch = registerView(
  "TetraNativeSwitch",
  () => new NativeSwitchHybrid(),
  {
    ...viewPropsSetters,
    disabled: (view, disabled) => {
      view.disabled = disabled ?? false;
    },
    onTintColor: (view, color) => {
      view.onTintColor = color === undefined ? undefined : processColor(color);
    },
    onValueChange: (view, onValueChange) => {
      view.onValueChange = onValueChange;
    },
    thumbTintColor: (view, color) => {
      view.thumbTintColor =
        color === undefined ? undefined : processColor(color);
    },
    value: (view, value) => {
      view.value = value ?? false;
    },
  }
);
