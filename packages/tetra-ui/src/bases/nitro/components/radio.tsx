import {
  AnimationCurve,
  View,
  type ViewProps,
  type ViewRef,
} from "nitro-ui-renderer";
import { useEffect, useRef } from "react";
import { cn } from "@/registry/lib/utils";

// Types
export type RadioProps = Omit<ViewProps, "children"> & {
  checked?: boolean;
  invalid?: boolean;
};

// Components
export const Radio = ({
  className,
  checked = false,
  invalid,
  ...props
}: RadioProps) => {
  const fillRef = useRef<ViewRef | null>(null);
  const dotRef = useRef<ViewRef | null>(null);
  const hasMountedRef = useRef<boolean>(false);

  useEffect(() => {
    const fill = fillRef.current;
    const dot = dotRef.current;
    if (!(fill && dot)) {
      return;
    }

    const targetOpacity = checked ? 1 : 0;
    const targetScale = checked ? 1 : 0.2;

    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      fill.opacity = targetOpacity;
      dot.opacity = targetOpacity;
      dot.setScale(targetScale, targetScale, 1);
      return;
    }

    const fillAnim = fill.animate(0.16, AnimationCurve.EaseOut, () => {
      fill.opacity = targetOpacity;
    });
    fillAnim.startAnimation();

    const dotAnim = dot.animateSpring(0.24, 0.72, () => {
      dot.opacity = targetOpacity;
      dot.setScale(targetScale, targetScale, 1);
    });
    dotAnim.startAnimation();
  }, [checked]);

  return (
    <View
      {...props}
      className={cn(
        "border-input dark:bg-input/30 relative size-6 shrink-0 items-center justify-center overflow-hidden rounded-full border",
        checked && "border-primary",
        invalid && "border-destructive",
        className
      )}
    >
      <View
        className="bg-primary absolute inset-0 items-center justify-center rounded-full"
        isUserInteractionEnabled={false}
        ref={fillRef}
      >
        <View
          className="bg-primary-foreground size-2 rounded-full"
          isUserInteractionEnabled={false}
          ref={dotRef}
        />
      </View>
    </View>
  );
};
