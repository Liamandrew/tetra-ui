import { cva } from "class-variance-authority";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  type GestureResponderEvent,
  Pressable,
  Text,
  View,
} from "react-native";
import { createSlots } from "@/registry/lib/slots";
import { cn } from "@/registry/lib/utils";
import { Checkbox } from "@/registry/ui/checkbox";
import { inputSurfaceVariants } from "@/registry/ui/input";
import { Radio } from "@/registry/ui/radio";
import { Stack, type StackProps } from "@/registry/ui/stack";

const choiceboxSlots = createSlots<"indicator">({
  errorMessage: "Choicebox parts must be rendered inside ChoiceboxItem",
});

// Types
type ChoiceboxType = "single" | "multiple";

type ChoiceboxRootContextValue = {
  type: ChoiceboxType;
  disabled?: boolean;
  indicator: boolean;
  invalid?: boolean;
  isSelected: (value: string) => boolean;
  toggle: (value: string) => void;
};

type ChoiceboxItemContextValue = {
  value: string;
  selected: boolean;
  disabled?: boolean;
};

export type ChoiceboxProps = {
  type?: ChoiceboxType;
  /** When `type` is `single`, allow clearing the selected item */
  clearable?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[] | undefined) => void;
  disabled?: boolean;
  invalid?: boolean;
  direction?: StackProps["direction"];
  indicator?: boolean;
  className?: string;
  children: React.ReactNode;
};

export type ChoiceboxItemProps = Omit<
  React.ComponentProps<typeof Pressable>,
  "children"
> & {
  value: string;
  children: React.ReactNode;
};

export type ChoiceboxItemHeaderProps = React.ComponentProps<typeof View>;
export type ChoiceboxItemTitleProps = React.ComponentProps<typeof Text>;
export type ChoiceboxItemDescriptionProps = React.ComponentProps<typeof Text>;

// Context
const ChoiceboxRootContext = createContext<ChoiceboxRootContextValue | null>(
  null
);

const ChoiceboxItemContext = createContext<ChoiceboxItemContextValue | null>(
  null
);

const useChoiceboxRoot = () => {
  const context = useContext(ChoiceboxRootContext);
  if (!context) {
    throw new Error("Choicebox components must be used within a Choicebox");
  }
  return context;
};

const useChoiceboxItem = () => {
  const context = useContext(ChoiceboxItemContext);
  if (!context) {
    throw new Error(
      "ChoiceboxItem subcomponents must be used within a ChoiceboxItem"
    );
  }
  return context;
};

// Components
export const Choicebox = ({
  type = "single",
  clearable = false,
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled,
  invalid,
  direction = "column",
  indicator = true,
  className,
  children,
}: ChoiceboxProps) => {
  const isControlled = valueProp !== undefined;

  const [internalSingle, setInternalSingle] = useState<string | undefined>(
    typeof defaultValue === "string" ? defaultValue : undefined
  );
  const [internalMultiple, setInternalMultiple] = useState<string[]>(
    Array.isArray(defaultValue) ? defaultValue : []
  );

  const singleValue = isControlled
    ? typeof valueProp === "string"
      ? valueProp
      : undefined
    : internalSingle;

  const multipleValues = useMemo(() => {
    if (type !== "multiple") {
      return new Set<string>();
    }
    if (isControlled) {
      return new Set(Array.isArray(valueProp) ? valueProp : []);
    }
    return new Set(internalMultiple);
  }, [type, isControlled, valueProp, internalMultiple]);

  const isSelected = useCallback(
    (itemValue: string) => {
      if (type === "multiple") {
        return multipleValues.has(itemValue);
      }
      return singleValue === itemValue;
    },
    [type, singleValue, multipleValues]
  );

  const toggle = useCallback(
    (itemValue: string) => {
      if (disabled) {
        return;
      }

      if (type === "multiple") {
        const next = new Set(multipleValues);
        if (next.has(itemValue)) {
          next.delete(itemValue);
        } else {
          next.add(itemValue);
        }
        const arr = [...next];
        if (!isControlled) {
          setInternalMultiple(arr);
        }
        onValueChange?.(arr);
        return;
      }

      let next: string | undefined;
      if (singleValue === itemValue) {
        next = clearable ? undefined : itemValue;
      } else {
        next = itemValue;
      }
      if (!isControlled) {
        setInternalSingle(next);
      }
      onValueChange?.(next);
    },
    [
      type,
      disabled,
      multipleValues,
      singleValue,
      clearable,
      isControlled,
      onValueChange,
    ]
  );

  const ctx = useMemo(
    () => ({
      disabled,
      indicator,
      invalid,
      isSelected,
      toggle,
      type,
    }),
    [type, disabled, indicator, invalid, isSelected, toggle]
  );

  return (
    <ChoiceboxRootContext.Provider value={ctx}>
      <Stack className={cn("w-full", className)} direction={direction} gap="sm">
        {children}
      </Stack>
    </ChoiceboxRootContext.Provider>
  );
};

export const ChoiceboxItem = ({
  value,
  disabled: itemDisabled,
  children,
  className,
  onPress,
  ...props
}: ChoiceboxItemProps) => {
  const {
    type,
    disabled: rootDisabled,
    invalid,
    isSelected,
    toggle,
  } = useChoiceboxRoot();

  const selected = isSelected(value);
  const disabled = Boolean(rootDisabled || itemDisabled);

  const handlePress = useCallback(
    (event: GestureResponderEvent) => {
      if (disabled) {
        return;
      }

      onPress?.(event);
      toggle(value);
    },
    [disabled, onPress, toggle, value]
  );

  const itemCtx = useMemo(
    () => ({
      disabled,
      selected,
      value,
    }),
    [value, selected, disabled]
  );

  const accessibilityRole = type === "multiple" ? "checkbox" : "radio";

  const content: React.ReactNode[] = [];

  const getContentKey = (child: React.ReactElement) => {
    if (child.type === ChoiceboxItemHeader) {
      return `${value}-header`;
    }

    const typeName =
      typeof child.type === "function" ? child.type.name : String(child.type);

    return `${value}-${typeName || "content"}`;
  };

  Children.forEach(children, (child) => {
    if (typeof child === "string") {
      content.push(
        <ChoiceboxItemTitle key={`${value}-label`}>{child}</ChoiceboxItemTitle>
      );
      return;
    }

    if (isValidElement(child)) {
      if (child.key === null) {
        content.push(cloneElement(child, { key: getContentKey(child) }));
        return;
      }

      content.push(child);
    }
  });

  return (
    <ChoiceboxItemContext.Provider value={itemCtx}>
      <choiceboxSlots.Provider>
        <ChoiceboxItemLayout
          {...props}
          accessibilityRole={accessibilityRole}
          className={className}
          disabled={disabled}
          invalid={invalid}
          onPress={handlePress}
          selected={selected}
        >
          {content}
        </ChoiceboxItemLayout>
      </choiceboxSlots.Provider>
    </ChoiceboxItemContext.Provider>
  );
};

const ChoiceboxItemLayout = ({
  accessibilityRole,
  accessibilityState,
  children,
  className,
  disabled,
  invalid,
  onPress,
  selected,
  ...props
}: Omit<ChoiceboxItemProps, "value" | "children"> & {
  accessibilityRole: "checkbox" | "radio";
  children: React.ReactNode;
  disabled: boolean;
  invalid?: boolean;
  selected: boolean;
}) => {
  const { indicator } = useChoiceboxRoot();
  const hasIndicator = choiceboxSlots.useHasSlot("indicator");

  let outline: "default" | "invalid" | "selected" = "default";
  if (invalid) {
    outline = "invalid";
  } else if (selected) {
    outline = "selected";
  }

  return (
    <Pressable
      {...props}
      accessibilityRole={accessibilityRole}
      accessibilityState={{
        ...accessibilityState,
        checked: selected,
        disabled,
      }}
      className={cn(
        inputSurfaceVariants({ disabled }),
        choiceboxItemVariants({ outline, selected }),
        className
      )}
      disabled={disabled}
      onPress={onPress}
    >
      <View className="min-w-0 flex-1">{children}</View>
      {indicator ? (
        <View className="shrink-0">
          {hasIndicator ? (
            <choiceboxSlots.Outlet name="indicator" />
          ) : (
            <ChoiceboxIndicatorControl />
          )}
        </View>
      ) : null}
    </Pressable>
  );
};

export const ChoiceboxItemHeader = ({
  className,
  ...props
}: ChoiceboxItemHeaderProps) => {
  return (
    <Stack className={cn("w-full min-w-0", className)} gap="xs" {...props} />
  );
};

export const ChoiceboxItemTitle = ({
  className,
  ...props
}: ChoiceboxItemTitleProps) => {
  return (
    <Text
      className={cn("text-foreground text-base font-semibold", className)}
      {...props}
    />
  );
};

export const ChoiceboxItemDescription = ({
  className,
  ...props
}: ChoiceboxItemDescriptionProps) => {
  return (
    <Text
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
};

export const ChoiceboxIndicator = () => {
  return (
    <choiceboxSlots.Fill name="indicator">
      <ChoiceboxIndicatorControl />
    </choiceboxSlots.Fill>
  );
};

const ChoiceboxIndicatorControl = () => {
  const { type, invalid } = useChoiceboxRoot();
  const { selected } = useChoiceboxItem();

  if (type === "multiple") {
    return <Checkbox checked={selected} invalid={invalid} />;
  }

  return <Radio checked={selected} invalid={invalid} />;
};

// Styles
const choiceboxItemVariants = cva("items-start gap-3 px-3 py-3 outline-1", {
  defaultVariants: {
    outline: "default",
    selected: false,
  },
  variants: {
    outline: {
      default: "outline-input focus:outline-2 active:outline-2",
      invalid: "outline-destructive outline-2",
      selected: "outline-primary/40 outline-2",
    },
    selected: {
      false:
        "dark:bg-input/20 input/20 active:bg-input/50 dark:active:bg-input/50",
      true: "bg-muted/80 dark:bg-muted/80 active:bg-muted dark:active:bg-muted",
    },
  },
});
