import { NativeSegmentedControl } from "@tetra-ui/nitro-primitives";
import { Children, isValidElement, useMemo, useState } from "react";

// Types
export type SegmentedControlProps = {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
};

export type SegmentedControlItemProps = {
  value: string;
  children?: React.ReactNode;
};

export type SegmentedControlItemLabelProps = {
  children: string;
};

type ExtractedItem = {
  value: string;
  label: string;
};

// Helpers
const extractLabel = (children: React.ReactNode, fallback: string): string => {
  let label = fallback;
  Children.forEach(children, (child) => {
    if (typeof child === "string") {
      label = child;
      return;
    }
    if (
      isValidElement<{ children?: React.ReactNode }>(child) &&
      child.type === SegmentedControlItemLabel &&
      typeof child.props.children === "string"
    ) {
      label = child.props.children;
    }
  });
  return label;
};

const extractItems = (children: React.ReactNode): ExtractedItem[] => {
  const items: ExtractedItem[] = [];
  Children.forEach(children, (child) => {
    if (
      isValidElement<SegmentedControlItemProps>(child) &&
      child.type === SegmentedControlItem
    ) {
      items.push({
        label: extractLabel(child.props.children, child.props.value),
        value: child.props.value,
      });
    }
  });
  return items;
};

// Components
export const SegmentedControlItemLabel = (
  _: SegmentedControlItemLabelProps
) => {
  return null;
};

export const SegmentedControlItem = (_: SegmentedControlItemProps) => {
  return null;
};

export const SegmentedControl = ({
  value: valueProp,
  defaultValue,
  onValueChange,
  disabled = false,
  className,
  children,
}: SegmentedControlProps) => {
  const items = useMemo(() => extractItems(children), [children]);
  const [internalValue, setInternalValue] = useState(
    defaultValue ?? items[0]?.value ?? ""
  );

  const isControlled = valueProp !== undefined;
  const value = isControlled ? valueProp : internalValue;
  const selectedIndex = Math.max(
    0,
    items.findIndex((item) => item.value === value)
  );
  const labels = useMemo(() => items.map((item) => item.label), [items]);

  const handleChange = (index: number) => {
    const next = items[index];
    if (!next) {
      return;
    }
    if (!isControlled) {
      setInternalValue(next.value);
    }
    onValueChange?.(next.value);
  };

  return (
    <NativeSegmentedControl
      className={className}
      disabled={disabled}
      layout={{ height: 32, width: "100%" }}
      onChange={handleChange}
      selectedIndex={selectedIndex}
      values={labels}
    />
  );
};
