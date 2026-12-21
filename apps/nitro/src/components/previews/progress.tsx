import { useState } from "react";
import { Button, ButtonText } from "@/components/ui/button";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { Stack } from "@/components/ui/stack";

export function ProgressPreview() {
  const [value, setValue] = useState(65);
  const [step, setStep] = useState(2);

  return (
    <Stack gap="lg">
      <Stack gap="sm">
        <Progress max={100} value={value}>
          <Stack className="justify-between" direction="row">
            <ProgressLabel>Uploading assets</ProgressLabel>
            <ProgressValue />
          </Stack>
        </Progress>
        <Stack direction="row" gap="sm">
          <Button
            className="flex-1"
            onPress={() => setValue((v) => Math.max(0, v - 15))}
            size="sm"
            variant="outline"
          >
            <ButtonText>-15%</ButtonText>
          </Button>
          <Button
            className="flex-1"
            onPress={() => setValue((v) => Math.min(100, v + 15))}
            size="sm"
            variant="outline"
          >
            <ButtonText>+15%</ButtonText>
          </Button>
        </Stack>
      </Stack>

      <Stack gap="sm">
        <Progress max={4} value={step} variant="steps">
          <Stack className="justify-between" direction="row">
            <ProgressLabel>Onboarding steps</ProgressLabel>
            <ProgressValue />
          </Stack>
        </Progress>
        <Stack direction="row" gap="sm">
          <Button
            className="flex-1"
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            size="sm"
            variant="outline"
          >
            <ButtonText>Previous</ButtonText>
          </Button>
          <Button
            className="flex-1"
            onPress={() => setStep((s) => Math.min(4, s + 1))}
            size="sm"
            variant="outline"
          >
            <ButtonText>Next</ButtonText>
          </Button>
        </Stack>
      </Stack>
    </Stack>
  );
}
