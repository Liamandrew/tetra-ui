import { Android, iOS } from "nitro-core";
import type { View } from "nitro-ui-renderer/hybrids";

export * from "#nitro/NativeTextInput";

@iOS({
  language: "swift",
  implementation: { className: "HybridNativeTextInput" },
})
@Android({
  language: "kotlin",
  implementation: { className: "HybridNativeTextInput" },
})
export declare class NativeTextInput extends View {
  public constructor();
  readonly text: string;
  readonly isFocused: boolean;
  placeholder: string | undefined;
  placeholderColor: number | undefined;
  textColor: number | undefined;
  fontSize: number | undefined;
  disabled: boolean;
  secureTextEntry: boolean;
  onChangeText: ((text: string) => void) | undefined;
  onFocus: (() => void) | undefined;
  onBlur: (() => void) | undefined;
  setText(text: string): void;
  focus(): boolean;
  blur(): boolean;
}
