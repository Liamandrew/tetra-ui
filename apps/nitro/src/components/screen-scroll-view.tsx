import {
  ScrollView,
  ScrollViewContent,
  type ScrollViewProps,
} from "nitro-ui-renderer";
import { cn } from "@/lib/utils";

type ScreenScrollViewProps = ScrollViewProps & {
  contentContainerClassName?: string;
};

export const ScreenScrollView = ({
  children,
  className,
  contentContainerClassName,
  ...props
}: ScreenScrollViewProps) => {
  return (
    <ScrollView
      className={cn("bg-muted flex-1 dark:bg-black", className)}
      {...props}
    >
      <ScrollViewContent
        className={cn(
          "pb-safe flex flex-col gap-4 p-4",
          contentContainerClassName
        )}
      >
        {children}
      </ScrollViewContent>
    </ScrollView>
  );
};
