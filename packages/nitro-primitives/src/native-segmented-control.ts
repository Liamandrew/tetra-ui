import {
  type ColorValue,
  processColor,
  registerView,
  type SharedViewProps,
  viewPropsSetters,
} from "nitro-ui-renderer";
import { NativeSegmentedControl as NativeSegmentedControlHybrid } from "./specs/NativeSegmentedControl.nitro";

export type NativeSegmentedControlProps = Omit<SharedViewProps, "children"> & {
  values: string[];
  selectedIndex?: number;
  disabled?: boolean;
  tintColor?: ColorValue;
  onChange?: (selectedIndex: number) => void;
};

declare module "nitro-ui-renderer" {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation requires interface
  interface ViewDefinitionMap {
    TetraNativeSegmentedControl: {
      view: NativeSegmentedControlHybrid;
      props: NativeSegmentedControlProps;
    };
  }
}

export const NativeSegmentedControl = registerView(
  "TetraNativeSegmentedControl",
  () => new NativeSegmentedControlHybrid(),
  {
    ...viewPropsSetters,
    disabled: (view, disabled) => {
      view.disabled = disabled ?? false;
    },
    onChange: (view, onChange) => {
      view.onChange = onChange;
    },
    selectedIndex: (view, selectedIndex) => {
      view.selectedIndex = selectedIndex ?? 0;
    },
    tintColor: (view, color) => {
      view.tintColor = color === undefined ? undefined : processColor(color);
    },
    values: (view, values) => {
      view.values = values;
    },
  }
);
