import { ScrollView } from "react-native";
import { cn } from "@/lib/utils";

export const ScreenScrollView = ({
  contentContainerClassName,
  ...props
}: React.ComponentPropsWithRef<typeof ScrollView>) => {
  return (
    <ScrollView
      className="bg-background-muted pb-4"
      contentContainerClassName={cn("flex gap-4", contentContainerClassName)}
      contentInsetAdjustmentBehavior="automatic"
      {...props}
    />
  );
};
