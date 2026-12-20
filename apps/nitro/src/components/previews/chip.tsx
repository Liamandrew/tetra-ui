import { useState } from "react";
import { Chip, ChipIcon, ChipText } from "@/components/ui/chip";
import { CheckIcon, PlusIcon } from "@/components/ui/icons";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";

const FILTERS = ["All", "Unread", "Pinned", "Archived"] as const;

export function ChipPreview() {
  const [selected, setSelected] = useState<string>("All");

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Label>Interactive filter chips</Label>
        <Stack className="flex-wrap" direction="row" gap="sm">
          {FILTERS.map((filter) => {
            const isSelected = selected === filter;
            return (
              <Chip
                key={filter}
                onPress={() => setSelected(filter)}
                variant={isSelected ? "default" : "outline"}
              >
                {isSelected ? (
                  <ChipIcon>
                    <CheckIcon />
                  </ChipIcon>
                ) : null}
                <ChipText>{filter}</ChipText>
              </Chip>
            );
          })}
        </Stack>
      </Stack>

      <Stack gap="sm">
        <Label>Variants</Label>
        <Stack className="flex-wrap" direction="row" gap="sm">
          <Chip onPress={() => undefined}>Default</Chip>
          <Chip onPress={() => undefined} variant="secondary">
            <ChipIcon>
              <PlusIcon />
            </ChipIcon>
            <ChipText>Secondary</ChipText>
          </Chip>
          <Chip onPress={() => undefined} variant="destructive">
            Destructive
          </Chip>
          <Chip disabled onPress={() => undefined} variant="outline">
            Disabled
          </Chip>
        </Stack>
      </Stack>
    </Stack>
  );
}
