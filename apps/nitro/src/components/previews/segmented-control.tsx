import { useState } from "react";
import { Label } from "@/components/ui/label";
import {
  SegmentedControl,
  SegmentedControlItem,
  SegmentedControlItemLabel,
} from "@/components/ui/segmented-control";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

export function SegmentedControlPreview() {
  const [period, setPeriod] = useState("week");

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Label>Native UISegmentedControl</Label>
        <SegmentedControl onValueChange={setPeriod} value={period}>
          <SegmentedControlItem value="day">
            <SegmentedControlItemLabel>Day</SegmentedControlItemLabel>
          </SegmentedControlItem>
          <SegmentedControlItem value="week">
            <SegmentedControlItemLabel>Week</SegmentedControlItemLabel>
          </SegmentedControlItem>
          <SegmentedControlItem value="month">
            <SegmentedControlItemLabel>Month</SegmentedControlItemLabel>
          </SegmentedControlItem>
        </SegmentedControl>
        <Text className="text-muted-foreground text-sm">
          Selected: {period}
        </Text>
      </Stack>

      <Stack gap="sm">
        <Label>Disabled</Label>
        <SegmentedControl defaultValue="one" disabled>
          <SegmentedControlItem value="one">
            <SegmentedControlItemLabel>First</SegmentedControlItemLabel>
          </SegmentedControlItem>
          <SegmentedControlItem value="two">
            <SegmentedControlItemLabel>Second</SegmentedControlItemLabel>
          </SegmentedControlItem>
        </SegmentedControl>
      </Stack>
    </Stack>
  );
}
