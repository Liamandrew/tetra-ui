import {
  TextInput as NitroTextInput,
  type TextInputProps as NitroTextInputProps,
  type TextInputRef,
  useKeyboardInset,
} from "nitro-ui-renderer";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { cn, mergeRefs } from "@/registry/lib/utils";
import { InputGroup } from "@/registry/ui/input";

// Types
export type TextareaInputProps = Omit<NitroTextInputProps, "multiline"> & {
  value?: string;
  onChangeText?: (text: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  disabled?: boolean;
  invalid?: boolean;
};

// Components
export const TextareaInput = ({
  ref,
  value,
  defaultValue,
  onChangeText,
  onTextChanged,
  onSelectionChanged,
  onFocus,
  onBlur,
  disabled,
  invalid,
  className,
  isUserInteractionEnabled,
  ...props
}: TextareaInputProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const internalRef = useRef<TextInputRef | null>(null);
  const isFocusedRef = useRef(false);
  const keyboardInset = useKeyboardInset();

  const mergedRef = useMemo(() => mergeRefs(internalRef, ref), [ref]);

  useEffect(() => {
    if (value !== undefined && internalRef.current) {
      internalRef.current.setText(value);
    }
  }, [value]);

  const syncFocus = useCallback(() => {
    const nextFocused = Boolean(internalRef.current?.isFocused);
    if (nextFocused !== isFocusedRef.current) {
      isFocusedRef.current = nextFocused;
      setIsFocused(nextFocused);
      if (nextFocused) {
        onFocus?.();
      } else {
        onBlur?.();
      }
    }
  }, [onBlur, onFocus]);

  useEffect(() => {
    if (keyboardInset >= 0) {
      syncFocus();
    }
  }, [keyboardInset, syncFocus]);

  const handlePress = useCallback(() => {
    internalRef.current?.focus();
    syncFocus();
  }, [syncFocus]);

  const handleTextChanged = useCallback<
    NonNullable<NitroTextInputProps["onTextChanged"]>
  >(
    (change) => {
      syncFocus();
      onTextChanged?.(change);
      onChangeText?.(change.text);
    },
    [onChangeText, onTextChanged, syncFocus]
  );

  const handleSelectionChanged = useCallback<
    NonNullable<NitroTextInputProps["onSelectionChanged"]>
  >(
    (change) => {
      syncFocus();
      onSelectionChanged?.(change);
    },
    [onSelectionChanged, syncFocus]
  );

  return (
    <InputGroup
      className="items-stretch py-2.5"
      disabled={disabled}
      focused={isFocused}
      invalid={invalid}
      onPress={handlePress}
    >
      <NitroTextInput
        {...props}
        className={cn(
          "text-foreground min-h-24 w-full grow text-base font-normal",
          className
        )}
        defaultValue={value ?? defaultValue}
        isUserInteractionEnabled={disabled ? false : isUserInteractionEnabled}
        multiline
        onSelectionChanged={handleSelectionChanged}
        onTextChanged={handleTextChanged}
        ref={mergedRef}
      />
    </InputGroup>
  );
};
