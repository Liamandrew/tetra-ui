import { cva, type VariantProps } from "class-variance-authority";
import {
  AnimationCurve,
  GestureRecognizerState,
  LongPressGestureRecognizer,
  View,
  type ViewProps,
} from "nitro-ui-renderer";
import {
  Children,
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useEffect,
  useMemo,
  useRef,
} from "react";
import { cn } from "@/registry/lib/utils";
import { Text, type TextProps } from "@/registry/ui/text";

// Types
export type InlineListProps = ViewProps & {
  title?: string;
  children: React.ReactNode;
};

type InlineListItemVariant = "default" | "destructive";

export type InlineListItemProps = Omit<ViewProps, "children"> & {
  children: React.ReactNode;
  showSeparator?: boolean;
  variant?: InlineListItemVariant;
  disabled?: boolean;
  onPress?: () => void;
};

export type InlineListItemTitleProps = TextProps;
export type InlineListItemDescriptionProps = TextProps;

export type InlineListItemAddonProps = ViewProps &
  VariantProps<typeof inlineListItemAddonVariants> & {
    children: React.ReactNode;
  };

type InlineListItemAddonIconProps = {
  children: React.ReactNode;
  className?: string;
};

export type InlineListItemAddonChild =
  | React.ReactElement<InlineListItemAddonProps>
  | null
  | false;

export type InlineListItemAddonChildren =
  | InlineListItemAddonChild
  | InlineListItemAddonChild[];

type InlineListItemAddonAlign = NonNullable<
  VariantProps<typeof inlineListItemAddonVariants>["align"]
>;

// Context
type InlineListSeparatorContextValue = {
  showSeparator: boolean;
};

const InlineListSeparatorContext =
  createContext<InlineListSeparatorContextValue | null>(null);

const InlineListItemContext = createContext<InlineListItemVariant>("default");

const useInlineListItemContext = () => useContext(InlineListItemContext);

const InlineListItemAddonContext =
  createContext<InlineListItemAddonAlign>("inline-start");

const useInlineListItemAddonContext = () =>
  useContext(InlineListItemAddonContext);

// Hooks
export const useInlineListItemAddons = (children?: React.ReactNode) => {
  const startAddons: InlineListItemAddonChild[] = [];
  const endAddons: InlineListItemAddonChild[] = [];

  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === InlineListItemAddon) {
      const typedChild = child as InlineListItemAddonChild;

      if (typedChild) {
        if (
          typeof typedChild.props.align === "undefined" ||
          typedChild.props.align === "inline-start"
        ) {
          startAddons.push(typedChild);
        } else {
          endAddons.push(typedChild);
        }
      }
    }
  });

  return {
    endAddons,
    startAddons,
  };
};

const renderItemsWithSeparators = (children: React.ReactNode) => {
  const childArray = Children.toArray(children);
  const lastIndex = childArray.length - 1;

  return childArray.map((child, index) => {
    const key = isValidElement(child) && child.key !== null ? child.key : index;

    return (
      <InlineListSeparatorContext.Provider
        key={key}
        value={{ showSeparator: index !== lastIndex }}
      >
        {child}
      </InlineListSeparatorContext.Provider>
    );
  });
};

const parseInlineListItemContent = (children: React.ReactNode) => {
  const content: React.ReactNode[] = [];
  let contentIndex = 0;

  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.type === InlineListItemAddon) {
      return;
    }

    if (typeof child === "string") {
      content.push(
        <InlineListItemTitle key={`inline-list-item-title-${contentIndex}`}>
          {child}
        </InlineListItemTitle>
      );
      contentIndex += 1;
      return;
    }

    if (isValidElement(child)) {
      if (child.key === null) {
        content.push(
          cloneElement(child, {
            key: `inline-list-item-content-${contentIndex}`,
          })
        );
        contentIndex += 1;
        return;
      }

      content.push(child);
    }
  });

  return content;
};

// Components
export const InlineList = ({
  title,
  children,
  className,
  ...props
}: InlineListProps) => {
  const items = useMemo(() => renderItemsWithSeparators(children), [children]);

  return (
    <View className={cn("flex w-full flex-col gap-1", className)} {...props}>
      {title ? (
        <Text className="text-muted-foreground px-4 text-xs tracking-wide">
          {title.toUpperCase()}
        </Text>
      ) : null}
      <View className="bg-card w-full overflow-hidden rounded-2xl">
        {items}
      </View>
    </View>
  );
};

export const InlineListItem = ({
  children,
  className,
  showSeparator: showSeparatorProp,
  onPress,
  disabled,
  variant = "default",
  gestureRecognizers,
  isUserInteractionEnabled,
  ...props
}: InlineListItemProps) => {
  const separatorContext = useContext(InlineListSeparatorContext);
  const showSeparator =
    showSeparatorProp ?? separatorContext?.showSeparator ?? false;
  const { startAddons, endAddons } = useInlineListItemAddons(children);
  const content = useMemo(
    () => parseInlineListItemContent(children),
    [children]
  );

  const onPressRef = useRef(onPress);
  const disabledRef = useRef(Boolean(disabled));

  onPressRef.current = onPress;
  disabledRef.current = Boolean(disabled);

  const pressGesture = useMemo(() => {
    const animatePress = (
      view: Parameters<
        NonNullable<LongPressGestureRecognizer["onLongPress"]>
      >[1],
      pressed: boolean
    ) => {
      const animator = view.animate(
        pressed ? 0.06 : 0.14,
        AnimationCurve.EaseOut,
        () => {
          view.opacity = pressed ? 0.6 : 1;
        }
      );
      animator.startAnimation();
    };

    const recognizer = new LongPressGestureRecognizer();
    recognizer.minimumPressDuration = 0;
    recognizer.allowableMovement = 12;
    recognizer.onLongPress = ({ state }, view) => {
      if (disabledRef.current) {
        return;
      }
      if (state === GestureRecognizerState.Began) {
        animatePress(view, true);
      } else if (
        state === GestureRecognizerState.Ended ||
        state === GestureRecognizerState.Cancelled ||
        state === GestureRecognizerState.Failed
      ) {
        animatePress(view, false);
        if (state === GestureRecognizerState.Ended) {
          onPressRef.current?.();
        }
      }
    };
    return recognizer;
  }, []);

  useEffect(() => {
    pressGesture.isEnabled = !disabled && Boolean(onPress);
  }, [disabled, onPress, pressGesture]);

  useEffect(() => {
    return () => {
      pressGesture.dispose();
    };
  }, [pressGesture]);

  const combinedGestures = useMemo(() => {
    const list = [
      ...(onPress ? [pressGesture] : []),
      ...(gestureRecognizers ?? []),
    ];
    return list.length > 0 ? list : undefined;
  }, [gestureRecognizers, onPress, pressGesture]);

  return (
    <InlineListItemContext.Provider value={variant}>
      <View className="w-full">
        <View
          className={cn(
            "min-h-12 w-full flex-row items-center gap-3 px-4 py-2",
            disabled && "opacity-50",
            className
          )}
          gestureRecognizers={combinedGestures}
          isUserInteractionEnabled={disabled ? false : isUserInteractionEnabled}
          {...props}
        >
          {startAddons}
          <View className="min-w-0 flex-1 flex-col justify-center gap-1">
            {content}
          </View>
          {endAddons}
        </View>

        {showSeparator ? <View className="bg-border mx-4 h-px" /> : null}
      </View>
    </InlineListItemContext.Provider>
  );
};

export const InlineListItemTitle = ({
  className,
  ...props
}: InlineListItemTitleProps) => {
  const variant = useInlineListItemContext();
  return (
    <Text
      className={cn(
        "text-foreground text-base font-medium",
        variant === "destructive" && "text-destructive font-normal",
        className
      )}
      {...props}
    />
  );
};

export const InlineListItemDescription = ({
  className,
  ...props
}: InlineListItemDescriptionProps) => {
  return (
    <Text
      className={cn("text-muted-foreground text-xs leading-none", className)}
      {...props}
    />
  );
};

export const InlineListItemAddon = ({
  align,
  className,
  children,
  ...props
}: InlineListItemAddonProps) => {
  const resolvedAlign = align ?? "inline-start";

  return (
    <InlineListItemAddonContext.Provider value={resolvedAlign}>
      <View
        className={cn(inlineListItemAddonVariants({ align }), className)}
        {...props}
      >
        {children}
      </View>
    </InlineListItemAddonContext.Provider>
  );
};

export const InlineListItemAddonIcon = ({
  children,
  className,
  ...props
}: InlineListItemAddonIconProps): React.ReactElement | null => {
  const variant = useInlineListItemContext();
  const align = useInlineListItemAddonContext();
  const child = Children.only(children);

  if (!child) {
    if (__DEV__) {
      throw new Error(
        "InlineListItemAddonIcon expects a single React element as children"
      );
    }
    return null;
  }

  return cloneElement(child as React.ReactElement<{ className?: string }>, {
    ...props,
    className: cn(
      "size-5",
      align === "inline-start"
        ? variant === "destructive"
          ? "text-destructive"
          : "text-foreground"
        : "text-muted-foreground",
      className
    ),
  });
};

// Styles
const inlineListItemAddonVariants = cva(
  "shrink-0 items-center justify-center",
  {
    defaultVariants: {
      align: "inline-start",
    },
    variants: {
      align: {
        "inline-end": "",
        "inline-start": "",
      },
    },
  }
);
