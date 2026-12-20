import {
  type ColorValue,
  processColor,
  registerView,
  type SharedViewProps,
  viewPropsSetters,
} from "nitro-ui-renderer";
import type { RefAttributes } from "react";
import { NativeTextInput as NativeTextInputHybrid } from "./specs/NativeTextInput.nitro";

export type NativeTextInputRef = NativeTextInputHybrid;

export type NativeTextInputProps = Omit<SharedViewProps, "children"> &
  RefAttributes<NativeTextInputHybrid> & {
    defaultValue?: string;
    value?: string;
    placeholder?: string;
    placeholderColor?: ColorValue;
    textColor?: ColorValue;
    fontSize?: number;
    disabled?: boolean;
    secureTextEntry?: boolean;
    onChangeText?: (text: string) => void;
    onFocus?: () => void;
    onBlur?: () => void;
  };

declare module "nitro-ui-renderer" {
  // biome-ignore lint/style/useConsistentTypeDefinitions: module augmentation requires interface
  interface ViewDefinitionMap {
    TetraNativeTextInput: {
      view: NativeTextInputHybrid;
      props: NativeTextInputProps;
    };
  }
}

export const NativeTextInput = registerView(
  "TetraNativeTextInput",
  () => new NativeTextInputHybrid(),
  {
    ...viewPropsSetters,
    defaultValue: (view, defaultValue) => {
      if (defaultValue !== undefined && view.text.length === 0) {
        view.setText(defaultValue);
      }
    },
    disabled: (view, disabled) => {
      view.disabled = disabled ?? false;
    },
    fontSize: (view, fontSize) => {
      view.fontSize = fontSize;
    },
    onBlur: (view, onBlur) => {
      view.onBlur = onBlur;
    },
    onChangeText: (view, onChangeText) => {
      view.onChangeText = onChangeText;
    },
    onFocus: (view, onFocus) => {
      view.onFocus = onFocus;
    },
    placeholder: (view, placeholder) => {
      view.placeholder = placeholder;
    },
    placeholderColor: (view, color) => {
      view.placeholderColor =
        color === undefined ? undefined : processColor(color);
    },
    secureTextEntry: (view, secureTextEntry) => {
      view.secureTextEntry = secureTextEntry ?? false;
    },
    textColor: (view, color) => {
      view.textColor = color === undefined ? undefined : processColor(color);
    },
    value: (view, value) => {
      if (value !== undefined && view.text !== value) {
        view.setText(value);
      }
    },
  }
);
