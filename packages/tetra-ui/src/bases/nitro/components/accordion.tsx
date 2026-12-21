import {
  AnimationCurve,
  GestureRecognizerState,
  LongPressGestureRecognizer,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import {
  Children,
  createContext,
  isValidElement,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/registry/lib/utils";
import { ChevronDownIcon } from "@/registry/ui/icons";
import { Text } from "@/registry/ui/text";

// Types
type AccordionType = "single" | "multiple";

type AccordionItemLayout =
  | "open"
  | "closed-only"
  | "closed-start"
  | "closed-middle"
  | "closed-end";

const ACCORDION_ITEM_LAYOUT_CLASSNAME: Record<AccordionItemLayout, string> = {
  "closed-end": "my-0 rounded-b-2xl",
  "closed-middle": "my-0 rounded-none",
  "closed-only": "my-0 rounded-2xl",
  "closed-start": "my-0 rounded-t-2xl",
  open: "my-2 rounded-2xl",
};

type AccordionRootContextValue = {
  type: AccordionType;
  collapsible: boolean;
  itemLayouts: Record<string, AccordionItemLayout>;
  isOpen: (value: string) => boolean;
  toggle: (value: string) => void;
};

type AccordionItemContextValue = {
  value: string;
  isOpen: boolean;
};

export type AccordionProps = {
  type?: AccordionType;
  collapsible?: boolean;
  value?: string | string[];
  defaultValue?: string | string[];
  onValueChange?: (value: string | string[] | undefined) => void;
  className?: string;
  children: React.ReactNode;
};

export type AccordionItemProps = ViewProps & {
  value: string;
};

export type AccordionTriggerProps = Omit<ViewProps, "children"> & {
  children: React.ReactNode;
};

export type AccordionContentProps = ViewProps;

// Context
const AccordionRootContext = createContext<AccordionRootContextValue | null>(
  null
);
const AccordionItemContext = createContext<AccordionItemContextValue | null>(
  null
);

const useAccordionRoot = () => {
  const ctx = useContext(AccordionRootContext);
  if (!ctx) {
    throw new Error("Accordion components must be used within Accordion");
  }
  return ctx;
};

const useAccordionItem = () => {
  const ctx = useContext(AccordionItemContext);
  if (!ctx) {
    throw new Error(
      "AccordionTrigger, AccordionContent, and AccordionIndicator must be used within AccordionItem"
    );
  }
  return ctx;
};

const getAccordionItemValues = (children: React.ReactNode): string[] => {
  const values: string[] = [];
  Children.forEach(children, (child) => {
    if (
      isValidElement<{ value?: string }>(child) &&
      typeof child.props.value === "string"
    ) {
      values.push(child.props.value);
    }
  });
  return values;
};

const getClosedItemLayout = (
  index: number,
  itemValues: string[],
  isItemOpen: (value: string) => boolean
): AccordionItemLayout => {
  const prevOpen = index === 0 || isItemOpen(itemValues[index - 1] ?? "");
  const nextOpen =
    index === itemValues.length - 1 || isItemOpen(itemValues[index + 1] ?? "");

  if (prevOpen && nextOpen) {
    return "closed-only";
  }
  if (prevOpen) {
    return "closed-start";
  }
  if (nextOpen) {
    return "closed-end";
  }
  return "closed-middle";
};

// Components
export const Accordion = ({
  type = "single",
  collapsible = true,
  value: valueProp,
  defaultValue,
  onValueChange,
  className,
  children,
}: AccordionProps) => {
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

  const isOpen = useCallback(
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
      if (type === "multiple") {
        const next = new Set(multipleValues);
        if (next.has(itemValue)) {
          next.delete(itemValue);
        } else {
          next.add(itemValue);
        }
        const nextArr = [...next];
        if (!isControlled) {
          setInternalMultiple(nextArr);
        }
        onValueChange?.(nextArr);
        return;
      }

      const nextValue =
        singleValue === itemValue
          ? collapsible
            ? undefined
            : itemValue
          : itemValue;
      if (!isControlled) {
        setInternalSingle(nextValue);
      }
      onValueChange?.(nextValue);
    },
    [
      collapsible,
      isControlled,
      multipleValues,
      onValueChange,
      singleValue,
      type,
    ]
  );

  const itemValues = useMemo(
    () => getAccordionItemValues(children),
    [children]
  );

  const itemLayouts = useMemo(() => {
    const layouts: Record<string, AccordionItemLayout> = {};
    for (const [index, itemValue] of itemValues.entries()) {
      layouts[itemValue] = isOpen(itemValue)
        ? "open"
        : getClosedItemLayout(index, itemValues, isOpen);
    }
    return layouts;
  }, [isOpen, itemValues]);

  const ctx = useMemo(
    () => ({
      collapsible,
      isOpen,
      itemLayouts,
      toggle,
      type,
    }),
    [collapsible, isOpen, itemLayouts, toggle, type]
  );

  return (
    <AccordionRootContext.Provider value={ctx}>
      <View className={cn("flex w-full flex-col", className)}>{children}</View>
    </AccordionRootContext.Provider>
  );
};

export const AccordionItem = ({
  value,
  className,
  children,
  ...props
}: AccordionItemProps) => {
  const root = useAccordionRoot();
  const open = root.isOpen(value);
  const layout = root.itemLayouts[value] ?? "closed-only";
  const showBottomDivider =
    layout === "closed-start" || layout === "closed-middle";

  const itemCtx = useMemo(() => ({ isOpen: open, value }), [open, value]);

  return (
    <AccordionItemContext.Provider value={itemCtx}>
      <View
        className={cn(
          "bg-card overflow-hidden",
          ACCORDION_ITEM_LAYOUT_CLASSNAME[layout],
          className
        )}
        {...props}
      >
        {children}
        {showBottomDivider ? <View className="bg-border mx-4 h-px" /> : null}
      </View>
    </AccordionItemContext.Provider>
  );
};

export const AccordionTrigger = ({
  children,
  className,
  gestureRecognizers,
  ...props
}: AccordionTriggerProps) => {
  const root = useAccordionRoot();
  const item = useAccordionItem();
  const toggleRef = useRef(root.toggle);
  const valueRef = useRef(item.value);

  toggleRef.current = root.toggle;
  valueRef.current = item.value;

  const pressGesture = useMemo(() => {
    const recognizer = new LongPressGestureRecognizer();
    recognizer.minimumPressDuration = 0;
    recognizer.allowableMovement = 14;
    recognizer.onLongPress = ({ state }, view) => {
      if (state === GestureRecognizerState.Began) {
        const down = view.animate(0.06, AnimationCurve.EaseOut, () => {
          view.opacity = 0.65;
        });
        down.startAnimation();
      } else if (
        state === GestureRecognizerState.Ended ||
        state === GestureRecognizerState.Cancelled ||
        state === GestureRecognizerState.Failed
      ) {
        const up = view.animate(0.14, AnimationCurve.EaseOut, () => {
          view.opacity = 1;
        });
        up.startAnimation();
        if (state === GestureRecognizerState.Ended) {
          toggleRef.current(valueRef.current);
        }
      }
    };
    return recognizer;
  }, []);

  useEffect(() => {
    return () => {
      pressGesture.dispose();
    };
  }, [pressGesture]);

  const combinedGestures = useMemo(
    () => [pressGesture, ...(gestureRecognizers ?? [])],
    [gestureRecognizers, pressGesture]
  );

  return (
    <View
      className={cn(
        "flex flex-row items-center justify-between gap-3 px-4 py-3.5",
        className
      )}
      gestureRecognizers={combinedGestures}
      {...props}
    >
      <View className="min-w-0 flex-1">
        {typeof children === "string" ? (
          <Text className="text-foreground text-base font-medium">
            {children}
          </Text>
        ) : (
          children
        )}
      </View>
      <AccordionIndicator />
    </View>
  );
};

export const AccordionIndicator = ({ className }: { className?: string }) => {
  const { isOpen } = useAccordionItem();
  const iconRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const view = iconRef.current;
    if (!view) {
      return;
    }

    const angle = isOpen ? 180 : 0;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      view.setRotation(angle);
      return;
    }

    const spring = view.animateSpring(0.28, 0.8, () => {
      view.setRotation(angle);
    });
    spring.startAnimation();
  }, [isOpen]);

  return (
    <View
      className={cn("shrink-0 items-center justify-center", className)}
      isUserInteractionEnabled={false}
      ref={iconRef}
    >
      <ChevronDownIcon className="text-muted-foreground size-5" />
    </View>
  );
};

export const AccordionContent = ({
  children,
  className,
  ...props
}: AccordionContentProps) => {
  const { isOpen } = useAccordionItem();
  const contentRef = useRef<ViewRef | null>(null);

  useEffect(() => {
    const view = contentRef.current;
    if (!(isOpen && view)) {
      return;
    }

    view.opacity = 0;
    view.setTranslation(0, -8, 0);

    const spring = view.animateSpring(0.28, 0.82, () => {
      view.opacity = 1;
      view.setTranslation(0, 0, 0);
    });
    spring.startAnimation();
  }, [isOpen]);

  if (!isOpen) {
    return null;
  }

  return (
    <View className={cn("px-4 pb-4", className)} ref={contentRef} {...props}>
      {typeof children === "string" ? (
        <Text className="text-muted-foreground text-sm leading-relaxed">
          {children}
        </Text>
      ) : (
        children
      )}
    </View>
  );
};
