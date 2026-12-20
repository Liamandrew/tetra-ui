import { useMemo } from "react";
import { cn, mergeRefs } from "@/registry/lib/utils";
import { SearchIcon } from "@/registry/ui/icons";
import {
  Input,
  InputAddon,
  type InputAddonChildren,
  InputAddonIcon,
  InputGroup,
  type InputProps,
  useInputAddons,
  useInputFocusState,
} from "@/registry/ui/input";

// Types
export type SearchInputProps = InputProps & {
  onFocus?: () => void;
  onBlur?: () => void;
  disabled?: boolean;
  children?: InputAddonChildren;
};

// Components
export const SearchInput = ({
  ref,
  onFocus,
  onBlur,
  disabled,
  children,
  ...props
}: SearchInputProps) => {
  const { isFocused, internalRef, handleFocus, handleBlur, handlePress } =
    useInputFocusState({ onBlur, onFocus });
  const { startAddons, endAddons, groupClassName } = useInputAddons(children);

  const mergedRef = useMemo(
    () => mergeRefs(internalRef, ref),
    [internalRef, ref]
  );

  return (
    <InputGroup
      className={cn(groupClassName, "bg-input/40 min-h-11 py-1 pl-0")}
      disabled={disabled}
      focused={isFocused}
      onPress={handlePress}
    >
      <InputAddon align="inline-start">
        <InputAddonIcon>
          <SearchIcon />
        </InputAddonIcon>
      </InputAddon>

      {startAddons}

      <Input
        {...props}
        disabled={disabled}
        onBlur={handleBlur}
        onFocus={handleFocus}
        ref={mergedRef}
      />

      {endAddons}
    </InputGroup>
  );
};
