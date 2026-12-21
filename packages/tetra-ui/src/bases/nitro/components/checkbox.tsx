import {
  AnimationCurve,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import { useEffect, useRef } from "react";
import { cn } from "@/registry/lib/utils";
import { CheckIcon } from "@/registry/ui/icons";
import { InputGroup, type InputGroupProps } from "@/registry/ui/input";
import { Text } from "@/registry/ui/text";

// Types
export type CheckboxProps = Omit<ViewProps, "children"> & {
  checked?: boolean;
  invalid?: boolean;
};

export type CheckboxInputProps = Omit<InputGroupProps, "children"> & {
  checked?: boolean;
  invalid?: boolean;
  children: React.ReactNode;
};

// Components
export const Checkbox = ({
  className,
  checked = false,
  invalid,
  ...props
}: CheckboxProps) => {
  const fillRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const fill = fillRef.current;
    if (!fill) {
      return;
    }

    const targetOpacity = checked ? 1 : 0;
    const targetScale = checked ? 1 : 0.75;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      fill.opacity = targetOpacity;
      fill.setScale(targetScale, targetScale, 1);
      return;
    }

    const animator = fill.animate(0.16, AnimationCurve.EaseOut, () => {
      fill.opacity = targetOpacity;
      fill.setScale(targetScale, targetScale, 1);
    });
    animator.startAnimation();
  }, [checked]);

  return (
    <View
      {...props}
      className={cn(
        "border-input dark:bg-input/30 relative size-6 shrink-0 items-center justify-center overflow-hidden rounded-lg border",
        checked && "border-primary",
        invalid && "border-destructive",
        className
      )}
    >
      <View
        className="bg-primary absolute -inset-px items-center justify-center"
        isUserInteractionEnabled={false}
        ref={fillRef}
      >
        <CheckIcon className="text-primary-foreground size-4" />
      </View>
    </View>
  );
};

export const CheckboxInput = ({
  className,
  checked,
  invalid,
  children,
  disabled,
  focused,
  ...props
}: CheckboxInputProps) => {
  return (
    <InputGroup
      {...props}
      className={className}
      disabled={disabled}
      focused={focused}
      invalid={invalid}
    >
      <Checkbox checked={checked} invalid={invalid} />
      {typeof children === "string" ? (
        <Text className="text-foreground text-base">{children}</Text>
      ) : (
        children
      )}
    </InputGroup>
  );
};
