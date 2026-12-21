import { View } from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  useContext,
  useMemo,
} from "react";
import type { FieldError, FieldErrors, FieldPath } from "react-hook-form";
import { get } from "react-hook-form";
import { cn } from "@/registry/lib/utils";
import { Label, type LabelProps } from "@/registry/ui/label";
import { Text, type TextProps } from "@/registry/ui/text";

// Types
type FieldStateProps = {
  invalid?: boolean;
  disabled?: boolean;
};

type InternalFieldContextType = FieldStateProps & {
  errorMessage?: string;
};

export type FieldProps = InternalFieldContextType & {
  className?: string;
  children: React.ReactNode;
};

type FieldControlProps = {
  children: React.ReactElement<FieldStateProps>;
};

// Context
const FieldContext = createContext<InternalFieldContextType | null>(null);

const useFieldContext = () => {
  const context = useContext(FieldContext);
  if (!context) {
    throw new Error("useFieldContext must be used within a Field component");
  }
  return context;
};

// Components
export const Field = ({
  errorMessage,
  invalid,
  disabled,
  children,
  className,
}: FieldProps) => {
  const ctx = useMemo(
    () => ({ disabled, errorMessage, invalid }),
    [errorMessage, disabled, invalid]
  );

  return (
    <FieldContext.Provider value={ctx}>
      <View className={cn("flex flex-col gap-2", className)}>{children}</View>
    </FieldContext.Provider>
  );
};

export const FieldLabel = ({ className, ...props }: LabelProps) => {
  const { disabled, invalid } = useFieldContext();

  return (
    <Label
      {...props}
      className={cn(
        {
          "text-destructive": invalid,
          "text-muted-foreground": disabled,
        },
        className
      )}
    />
  );
};

export const FieldControl = ({ children }: FieldControlProps) => {
  const { disabled, invalid } = useFieldContext();
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error(
        "FieldControl expects a single React element as children"
      );
    }

    return null;
  }

  const nextDisabled =
    disabled === undefined && child.props.disabled === undefined
      ? undefined
      : Boolean(disabled || child.props.disabled);
  const nextInvalid =
    invalid === undefined && child.props.invalid === undefined
      ? undefined
      : Boolean(invalid || child.props.invalid);

  const nextProps: FieldStateProps = {};
  if (nextDisabled !== undefined) {
    nextProps.disabled = nextDisabled;
  }
  if (nextInvalid !== undefined) {
    nextProps.invalid = nextInvalid;
  }

  return cloneElement(child, nextProps);
};

export const FieldDescription = ({ className, ...props }: TextProps) => {
  const { errorMessage } = useFieldContext();

  if (errorMessage) {
    return null;
  }

  return (
    <Text
      {...props}
      className={cn("text-muted-foreground text-sm", className)}
    />
  );
};

export const FieldErrorMessage = ({ className }: { className?: string }) => {
  const { errorMessage } = useFieldContext();

  if (!errorMessage) {
    return null;
  }

  return (
    <Text className={cn("text-destructive text-sm font-medium", className)}>
      {errorMessage}
    </Text>
  );
};

// Utils
type FieldValuesFromFieldErrors<TFieldErrors> =
  TFieldErrors extends FieldErrors<infer TFieldValues> ? TFieldValues : never;

// biome-ignore lint/suspicious/noExplicitAny: ignore any
export function validateField<TFieldErrors extends FieldErrors<any>>(
  errors: TFieldErrors,
  fieldPath: FieldPath<FieldValuesFromFieldErrors<TFieldErrors>>
) {
  const error = get<TFieldErrors, FieldError | undefined>(errors, fieldPath);

  return {
    errorMessage: error?.message,
    invalid: Boolean(error),
  };
}
