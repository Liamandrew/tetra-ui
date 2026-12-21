import { View } from "nitro-ui-renderer";
import { cn } from "@/registry/lib/utils";
import { ChevronRightIcon } from "@/registry/ui/icons";
import {
  InputAddon,
  type InputAddonChildren,
  InputAddonIcon,
  InputGroup,
  type InputGroupProps,
  useInputAddons,
} from "@/registry/ui/input";
import { Text } from "@/registry/ui/text";

// Types
export type ActionInputProps = Omit<InputGroupProps, "children"> & {
  value?: string;
  placeholder: string;
  children?: InputAddonChildren;
};

// Components
export const ActionInput = ({
  value,
  placeholder,
  children,
  className,
  disabled,
  invalid,
  focused,
  ...props
}: ActionInputProps) => {
  const { startAddons, endAddons, groupClassName } = useInputAddons(children);

  return (
    <InputGroup
      {...props}
      className={cn(groupClassName, "pr-0", className)}
      disabled={disabled}
      focused={focused}
      invalid={invalid}
    >
      {startAddons}

      <View className="grow justify-center">
        {value ? (
          <Text
            className="text-foreground text-base"
            iosRenderer="core-text"
            lineHeight={undefined}
            numberOfLines={1}
          >
            {value}
          </Text>
        ) : (
          <Text
            className="text-muted-foreground text-base"
            iosRenderer="core-text"
            lineHeight={undefined}
            numberOfLines={1}
          >
            {placeholder}
          </Text>
        )}
      </View>

      {endAddons.length ? (
        endAddons
      ) : (
        <InputAddon align="inline-end">
          <InputAddonIcon>
            <ChevronRightIcon />
          </InputAddonIcon>
        </InputAddon>
      )}
    </InputGroup>
  );
};
