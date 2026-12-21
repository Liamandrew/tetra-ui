import { useState } from "react";
import {
  Choicebox,
  ChoiceboxItem,
  ChoiceboxItemDescription,
  ChoiceboxItemTitle,
} from "@/components/ui/choicebox";
import { Label } from "@/components/ui/label";
import { Stack } from "@/components/ui/stack";

export function ChoiceboxPreview() {
  const [plan, setPlan] = useState<string>("pro");
  const [addons, setAddons] = useState<string[]>(["analytics"]);

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Label>Single select (Radio)</Label>
        <Choicebox
          onValueChange={(next) => {
            if (typeof next === "string") {
              setPlan(next);
            }
          }}
          type="single"
          value={plan}
        >
          <ChoiceboxItem value="starter">
            <ChoiceboxItemTitle>Starter</ChoiceboxItemTitle>
            <ChoiceboxItemDescription>
              Free for personal apps and prototypes.
            </ChoiceboxItemDescription>
          </ChoiceboxItem>
          <ChoiceboxItem value="pro">
            <ChoiceboxItemTitle>Pro</ChoiceboxItemTitle>
            <ChoiceboxItemDescription>
              Unlimited builds, priority support, and team seats.
            </ChoiceboxItemDescription>
          </ChoiceboxItem>
        </Choicebox>
      </Stack>

      <Stack gap="sm">
        <Label>Multiple select (Checkbox)</Label>
        <Choicebox
          onValueChange={(next) => {
            if (Array.isArray(next)) {
              setAddons(next);
            }
          }}
          type="multiple"
          value={addons}
        >
          <ChoiceboxItem value="analytics">
            <ChoiceboxItemTitle>Analytics</ChoiceboxItemTitle>
            <ChoiceboxItemDescription>
              Real-time performance and crash insights.
            </ChoiceboxItemDescription>
          </ChoiceboxItem>
          <ChoiceboxItem value="ota">
            <ChoiceboxItemTitle>OTA Updates</ChoiceboxItemTitle>
            <ChoiceboxItemDescription>
              Ship Hermes bytecode updates instantly.
            </ChoiceboxItemDescription>
          </ChoiceboxItem>
        </Choicebox>
      </Stack>
    </Stack>
  );
}
